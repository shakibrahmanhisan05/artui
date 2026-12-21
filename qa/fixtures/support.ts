// Test values for the /support page (AC-S20-3). NOT real: these strings are not addresses, numbers or IDs that exist.
// Used only by the dev server Playwright starts with SUPPORT_FIXTURE set; astro.config.mjs refuses it in a build.
export const support = {
  gumroad: { url: 'https://example.com/test-product' },
  binance: { payId: 'TEST-PAY-ID-NOT-REAL' },
  crypto: [
    { coin: 'TESTCOIN', network: 'Test network one', address: 'test-address-one-not-real-do-not-send' },
    { coin: 'TESTCOIN', network: 'Test network two', address: 'test-address-two-not-real-do-not-send', memo: 'TEST-MEMO' },
  ],
  bkash: { number: '01XXX-TEST', qrImage: '' },
} as const;
