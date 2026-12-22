# Coaching centre

Site for a Bangladeshi coaching centre, in English or in Bangla with locale="bn": batches with monthly fees in taka, a course learning path and lesson list, a practice question, a sample certificate, an admission form with a Bangladeshi phone field and FAQ.

Built from the ArtUI `coaching-centre` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Features, Batches, Course, Practice, Certificate, Admission, FAQ, Footer).
- Theme: `artui.theme.json` (palette `jamdani-ivory-indigo`, style pack `academic-institutional`). Recommended palettes: `jamdani-ivory-indigo`, `education-cobalt-sunshine`, `jamdani-neelambari-night`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/coaching-centre

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
