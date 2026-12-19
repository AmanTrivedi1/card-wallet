import type { AppCategory } from "@/features/statements/statements.types";

/**
 * Wording that points to a category. Supporting a new merchant or bank label
 * means adding a word here, not code. Patterns match upper-case text.
 */
export type CategoryRule = readonly [pattern: RegExp, category: AppCategory];

/** Well-known merchants and words in a transaction description. Checked first. */
export const MERCHANT_KEYWORD_RULES: readonly CategoryRule[] = [
  [
    /\b(SWIGGY|ZOMATO|DOMINOS?|PIZZA|KFC|MCDONALD|STARBUCKS|RESTAURANT|CAFE|CHAI|BHAVAN|BAKERY|DHABA)\b/,
    "dining",
  ],
  [
    /\b(UBER|OLA|RAPIDO|IRCTC|MAKEMYTRIP|GOIBIBO|INDIGO|VISTARA|AIR INDIA|REDBUS|AIRLINES?)\b/,
    "travel",
  ],
  [/\b(PETROL|DIESEL|FUEL|HPCL|BPCL|IOCL|INDIAN OIL|SHELL)\b/, "fuel"],
  [
    /\b(AIRTEL|JIO|VODAFONE|BSNL|ELECTRICITY|BESCOM|BROADBAND|RECHARGE|INSURANCE|GAS BILL|WATER BILL)\b/,
    "bills",
  ],
  [
    /\b(NETFLIX|SPOTIFY|HOTSTAR|PRIME VIDEO|BOOKMYSHOW|PVR|INOX|CINEMA|CINEPOLIS)\b/,
    "entertainment",
  ],
  [
    /\b(AMAZON|FLIPKART|MYNTRA|AJIO|NYKAA|DECATHLON|BIGBASKET|BLINKIT|ZEPTO|DMART|RELIANCE (?:RETAIL|DIGITAL|TRENDS))\b/,
    "shopping",
  ],
];

/** The bank's printed merchant category. Used when no keyword matches. */
export const BANK_CATEGORY_RULES: readonly CategoryRule[] = [
  [/RESTAURANT|EATING|FOOD|DINING|BAKER|CAFE|FAST FOOD/, "dining"],
  [/HOTEL|LODGING|AIRLINE|AIR CARRIER|TRAVEL|RAILWAY|TAXI|TRANSPORT|CAR RENTAL/, "travel"],
  [/SERVICE STATION|FUEL|PETROL|GAS STATION/, "fuel"],
  [/UTILIT|TELECOM|TELEPHONE|CABLE|INSURANCE|ELECTRIC|GOVERNMENT|EDUCATION/, "bills"],
  [/ENTERTAIN|RECREATION|MOVIE|CINEMA|THEATRE|THEATER|AMUSEMENT/, "entertainment"],
  [
    /RETAIL|STORE|SHOP|APPAREL|CLOTHING|DEPARTMENT|GROCER|SUPERMARKET|ELECTRONIC|MARKET/,
    "shopping",
  ],
];
