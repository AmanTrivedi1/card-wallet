import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BIN_PATTERN = /^[0-9]{6,8}$/;
const CARD_NETWORKS = [
  "visa",
  "mastercard",
  "rupay",
  "amex",
  "diners",
  "discover",
  "jcb",
  "maestro",
  "unionpay",
  "other",
] as const;

type CardNetwork = (typeof CARD_NETWORKS)[number];
type CardType = "credit" | "debit";
type BinInfo = {
  issuerName: string | null;
  cardType: CardType | null;
  cardLevel: string | null;
  network: CardNetwork | null;
  country: string | null;
};
type FoundResponse = { found: true } & BinInfo;
type BinCacheRow = {
  issuer_name: string | null;
  card_type: string | null;
  card_level: string | null;
  network: string | null;
  country: string | null;
};
type ProviderResult = { status: number | null; data: unknown };

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing required Supabase Edge Function configuration.");
}

const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const LOOKUP_WINDOW_MS = 60 * 60 * 1000;
const MAX_LOOKUPS_PER_WINDOW = 30;

// Kept in memory, so each running instance counts on its own.
const recentLookups = new Map<string, number[]>();

function takeLookup(userId: string): boolean {
  const since = Date.now() - LOOKUP_WINDOW_MS;
  for (const [id, times] of recentLookups) {
    if (times[times.length - 1] <= since) recentLookups.delete(id);
  }
  const recent = (recentLookups.get(userId) ?? []).filter((time) => time > since);
  if (recent.length >= MAX_LOOKUPS_PER_WINDOW) return false;
  recentLookups.set(userId, [...recent, Date.now()]);
  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function nullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isCardType(value: string | null): value is CardType {
  return value === "credit" || value === "debit";
}

function isCardNetwork(value: string): value is CardNetwork {
  return CARD_NETWORKS.some((network) => network === value);
}

function normalizeNetwork(value: unknown): CardNetwork | null {
  const scheme = nullableString(value)?.toLowerCase();

  if (!scheme) {
    return null;
  }

  const normalized = scheme === "american express" ? "amex" : scheme;
  return isCardNetwork(normalized) ? normalized : null;
}

function hasLookupData(info: BinInfo): boolean {
  return Object.values(info).some((value) => value !== null);
}

function toFoundResponse(info: BinInfo): FoundResponse {
  return { found: true, ...info };
}

function mapCacheRow(row: BinCacheRow): FoundResponse | null {
  const cardType = nullableString(row.card_type);
  const network = nullableString(row.network);
  const info: BinInfo = {
    issuerName: nullableString(row.issuer_name),
    cardType: isCardType(cardType) ? cardType : null,
    cardLevel: nullableString(row.card_level),
    network: network ? normalizeNetwork(network) : null,
    country: nullableString(row.country),
  };

  return hasLookupData(info) ? toFoundResponse(info) : null;
}

function mapBinlistResponse(data: unknown): BinInfo | null {
  if (!isRecord(data)) {
    return null;
  }

  const bank = isRecord(data.bank) ? data.bank : null;
  const country = isRecord(data.country) ? data.country : null;
  const providerType = nullableString(data.type)?.toLowerCase() ?? null;
  const info: BinInfo = {
    issuerName: nullableString(bank?.name),
    cardType: isCardType(providerType) ? providerType : null,
    cardLevel: nullableString(data.brand),
    network: normalizeNetwork(data.scheme),
    country: nullableString(country?.alpha2)?.toUpperCase() ?? null,
  };

  return hasLookupData(info) ? info : null;
}

async function fetchFromBinlist(bin: string): Promise<ProviderResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);

  try {
    const response = await fetch(`https://lookup.binlist.net/${bin}`, {
      headers: { "Accept-Version": "3" },
      signal: controller.signal,
    });

    if (!response.ok) {
      return { status: response.status, data: null };
    }

    try {
      return { status: response.status, data: await response.json() };
    } catch {
      return { status: response.status, data: null };
    }
  } catch {
    return { status: null, data: null };
  } finally {
    clearTimeout(timeout);
  }
}

async function getCachedBin(bin: string): Promise<FoundResponse | null> {
  try {
    const { data, error } = await serviceClient
      .from("bin_cache")
      .select("issuer_name, card_type, card_level, network, country")
      .eq("bin", bin)
      .maybeSingle();

    if (error) {
      console.error(error.code);
      return null;
    }

    if (!data) {
      return null;
    }

    return mapCacheRow(data as BinCacheRow);
  } catch {
    console.error("bin_cache_read_failed");
    return null;
  }
}

async function cacheBin(bin: string, info: BinInfo): Promise<void> {
  try {
    const { error } = await serviceClient.from("bin_cache").upsert(
      {
        bin,
        issuer_name: info.issuerName,
        card_type: info.cardType,
        card_level: info.cardLevel,
        network: info.network,
        country: info.country,
      },
      { onConflict: "bin" },
    );
    if (error) {
      console.error(error.code);
    }
  } catch {
    console.error("bin_cache_write_failed");
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return jsonResponse({}, 200);
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, 405);
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_bin" }, 400);
  }

  if (
    !isRecord(requestBody) ||
    Object.keys(requestBody).length !== 1 ||
    typeof requestBody.bin !== "string" ||
    !BIN_PATTERN.test(requestBody.bin)
  ) {
    return jsonResponse({ error: "invalid_bin" }, 400);
  }

  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return jsonResponse({ error: "unauthorized" }, 401);
  }

  let userId: string;
  try {
    const { data, error } = await serviceClient.auth.getUser(token);
    if (error || !data.user) {
      return jsonResponse({ error: "unauthorized" }, 401);
    }
    userId = data.user.id;
  } catch {
    return jsonResponse({ error: "unauthorized" }, 401);
  }

  const bin = requestBody.bin;
  const cached = await getCachedBin(bin);
  if (cached) {
    return jsonResponse(cached);
  }

  if (!takeLookup(userId)) {
    return jsonResponse({ found: false });
  }

  const providerResult = await fetchFromBinlist(bin);
  if (providerResult.status === 404) {
    return jsonResponse({ found: false });
  }

  if (
    providerResult.status === null ||
    providerResult.status < 200 ||
    providerResult.status >= 300
  ) {
    if (providerResult.status !== null) {
      console.error(providerResult.status);
    }
    return jsonResponse({ found: false });
  }

  const info = mapBinlistResponse(providerResult.data);
  if (!info) {
    return jsonResponse({ found: false });
  }

  await cacheBin(bin, info);
  return jsonResponse(toFoundResponse(info));
});
