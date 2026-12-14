import { parseExpiry } from "@/features/cards/utils/card-expiry";
import { isValidCardNumber } from "@/features/cards/utils/card-number";

export type ScannedCard = {
  number: string;
  expiry?: string;
  nameOnCard?: string;
};

type Exchange = (command: number[]) => Promise<number[]>;

type Field = {
  tag: number;
  value: number[];
};

function hex(bytes: number[]) {
  return bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// The same variable-width tags appear in both response fields and terminal data requests.
function readTag(bytes: number[], offset: number) {
  const first = bytes[offset++];
  let tag = first;

  if ((first & 31) === 31) {
    do {
      if (offset >= bytes.length || tag > 0xffff) {
        throw new Error("Invalid tag");
      }

      tag = tag * 256 + bytes[offset++];
    } while (tag & 0x80);
  }

  return { tag, offset };
}

// Payment card responses are nested BER-TLV. Reject truncated lengths and excessive nesting.
function fields(bytes: number[], depth = 0): Field[] {
  if (depth > 8) {
    throw new Error("Invalid card response");
  }

  const result: Field[] = [];
  let offset = 0;

  while (offset < bytes.length) {
    const first = bytes[offset];

    if (first === 0 || first === 255) {
      offset++;
      continue;
    }

    const { tag, offset: next } = readTag(bytes, offset);
    offset = next;

    let length = bytes[offset++];

    if (length === 0x81) {
      length = bytes[offset++];
    } else if (length === 0x82) {
      length = bytes[offset++] * 256 + bytes[offset++];
    } else if (length >= 128) {
      throw new Error("Invalid length");
    }

    if (!Number.isInteger(length) || offset + length > bytes.length) {
      throw new Error("Incomplete field");
    }

    const value = bytes.slice(offset, offset + length);
    offset += length;

    if (first & 0x20) {
      result.push(...fields(value, depth + 1));
    } else {
      result.push({ tag, value });
    }
  }

  return result;
}

function find(data: Field[], tag: number) {
  return data.find((field) => field.tag === tag)?.value ?? [];
}

function details(data: Field[]): ScannedCard | undefined {
  const [trackNumber, trackExpiry] = hex(find(data, 0x57)).split("d");
  const number = hex(find(data, 0x5a)).replace(/f$/, "") || (trackExpiry ? trackNumber : "");

  if (!/^\d{12,19}$/.test(number) || !isValidCardNumber(number)) {
    return;
  }

  const date = hex(find(data, 0x5f24)) || trackExpiry || "";
  const expiry = date.slice(2, 4) + "/" + date.slice(0, 2);
  const name = String.fromCharCode(...find(data, 0x5f20))
    .replace(/\//g, " ")
    .trim();

  return {
    number,
    expiry: parseExpiry(expiry) ? expiry : undefined,
    nameOnCard: /^[ -~]{2,26}$/.test(name) ? name : undefined,
  };
}

// Supply only reader capabilities. Leave other requested terminal fields zero-filled.
function processingOptions(pdol: number[]) {
  const values: number[] = [];

  for (let i = 0; i < pdol.length;) {
    const { tag, offset } = readTag(pdol, i);
    const size = pdol[offset];
    i = offset + 1;

    if (size === undefined || values.length + size > 127) {
      throw new Error("Unsupported card");
    }

    const value = Array<number>(size).fill(0);

    if (tag === 0x9f66 && size === 4) {
      value[0] = 0x20;
    }

    values.push(...value);
  }

  return [0x80, 0xa8, 0, 0, values.length + 2, 0x83, values.length, ...values, 0];
}

export async function readCard(exchange: Exchange): Promise<ScannedCard> {
  async function request(command: number[]) {
    const response = await exchange(command);

    return response.at(-2) === 0x90 && response.at(-1) === 0 ? fields(response.slice(0, -2)) : [];
  }

  const select = (id: number[]) => request([0, 0xa4, 4, 0, id.length, ...id, 0]);
  const directory = await select(Array.from("2PAY.SYS.DDF01", (c) => c.charCodeAt(0)));
  const applications = directory.filter(
    ({ tag, value }) => tag === 0x4f && value.length >= 5 && value.length <= 16,
  );

  for (const { value } of applications.slice(0, 4)) {
    const application = await select(value);

    if (!application.length) {
      continue;
    }

    const options = await request(processingOptions(find(application, 0x9f38)));
    const data = [...application, ...options];

    // The locator follows the two-byte application profile in response format 1.
    const locator = find(options, 0x80).slice(2);
    const records = locator.length ? locator : find(options, 0x94);
    let remaining = 16;

    for (let i = 0; i + 3 < records.length && remaining > 0; i += 4) {
      const [file, start, end] = records.slice(i, i + 3);

      if (!start || file < 8 || file > 240 || file % 8) {
        continue;
      }

      for (let record = start; record <= end && remaining > 0; record++) {
        const card = details(data);

        if (card?.expiry) {
          return card;
        }

        remaining--;
        data.push(...(await request([0, 0xb2, record, file | 4, 0])));
      }
    }

    const card = details(data);

    if (card) {
      return card;
    }
  }

  throw new Error("No supported card details");
}
