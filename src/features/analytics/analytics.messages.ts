export const ANALYTICS_MESSAGES = {
  eyebrow: "Analytics",
  titleStart: "your ",
  titleAccent: "spending",
  loading: "Loading your statements…",
  loadFailed: "We couldn't load your statements. Check your connection and try again.",
  retry: "Try again",
  unreadable: (count: number) =>
    `${count} ${count === 1 ? "statement" : "statements"} couldn't be opened and ${count === 1 ? "isn't" : "aren't"} counted.`,
  emptyTitle: "Start with a statement",
  emptyBody: "Import a credit card PDF to see where your money goes.",
  choosePdf: "Choose PDF",
  importStatement: "Import a statement",
  chooseMonth: "Choose month",
  allCards: "All cards",
  vsMonth: (percent: number, month: string) =>
    `${percent > 0 ? "Up" : percent < 0 ? "Down" : "No change"}${percent === 0 ? "" : ` ${Math.abs(percent)}%`} vs ${month}`,
  partialMonth: "Partial month: not every statement for this month is imported yet.",
  trendLabel: (month: string, amount: string) => `${month}: ${amount}`,
  trendMissing: (month: string) => `${month}: no statement`,
  byCard: "By card",
  topCategories: "Top categories",
  viewAll: "View all",
  noSpending: "No spending in this period.",
  cardSpend: "Card spend",
  sharedSpend: "Shared spend",
  yourShare: "Your share",
  shareHint: (amount: string) => `Out of ${amount} charged to your cards.`,
  sharedPurchases: "Shared purchases",
  charged: (amount: string) => `${amount} charged`,
  noShared: "You haven’t split a card purchase from this month.",
} as const;

export const CARD_ANALYTICS_MESSAGES = {
  titleStart: "card ",
  titleAccent: "spending",
  choosePeriod: "Choose period",
  transactionCount: (count: number) => `${count} ${count === 1 ? "transaction" : "transactions"}`,
  byCategory: "By category",
  recentTransactions: "Recent transactions",
  viewAll: "View all",
  notFoundTitle: "No statements for this card",
  notFound: "Import a statement for this card to see its spending.",
  back: "Back to analytics",
} as const;

export const BREAKDOWN_MESSAGES = {
  titleStart: "spending ",
  titleAccent: "breakdown",
  chooseCard: "Choose card",
  categories: "Categories",
  merchants: "Merchants",
  netSpend: "Net spend",
  sharesUnavailable: "Refunds outweigh spending here, so amounts are shown without shares.",
  share: (percent: number) => `${percent}%`,
  merchantCount: (count: number) => `${count} ${count === 1 ? "payment" : "payments"}`,
} as const;

export const ANALYTICS_TRANSACTIONS_MESSAGES = {
  titleStart: "all ",
  titleAccent: "transactions",
  search: "Search merchants",
  allCategories: "All categories",
  chooseCategory: "Choose category",
  empty: "No transactions match these filters.",
} as const;
