# Bangladeshi COD storefront

A shop painted like a rickshaw panel, in English or in Bangla with locale="bn": scalloped trim, products in painted arches with their taka prices as stamps, delivery inside and outside Dhaka as two tickets you press, a four-step cash-on-delivery order on one tall slip with Bangladeshi phone and address fields, an optional mobile-wallet advance and questions behind painted doors.

Built from the ArtUI `bd-cod-storefront` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Trust, Products, Delivery, Checkout, FAQ, Footer).
- Theme: `artui.theme.json` (palette `dhaka-rickshaw-art`, style pack `press-it`). Recommended palettes: `dhaka-rickshaw-art`, `monsoon-teal-marigold`, `jamdani-ivory-indigo`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/bd-cod-storefront

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
