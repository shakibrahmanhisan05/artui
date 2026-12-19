// OWNER: Hisan. Agents must not edit values in this file. CODEOWNERS requires Hisan's review.
export const support = {
  gumroad: { url: "" },                       // e.g. https://<name>.gumroad.com/l/<product>
  binance: { payId: "" },                     // Binance Pay ID
  crypto: [] as Array<{ coin: string; network: string; address: string; memo?: string }>,
  bkash: { number: "", qrImage: "" },         // qrImage: path under /public/support/ if Hisan adds one
} as const;
