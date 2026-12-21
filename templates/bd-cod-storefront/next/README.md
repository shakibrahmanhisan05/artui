# Bangladeshi COD storefront

Bangla-first online shop for Bangladesh: prices in taka with Bangla digits, delivery charges by zone, a cash-on-delivery checkout with Bangladeshi phone and address fields, optional mobile-wallet advance payment and FAQ.

Built from the ArtUI `bd-cod-storefront` template (Next.js). The copy is in Bangla. All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Trust, Products, Delivery, Checkout, FAQ, Footer).
- Theme: `artui.theme.json` (palette `dhaka-rickshaw-art`, style pack `commerce-conversion`). Recommended palettes: `dhaka-rickshaw-art`, `monsoon-teal-marigold`, `jamdani-ivory-indigo`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/bd-cod-storefront

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
