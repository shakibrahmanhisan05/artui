# Coaching centre

Site for a Bangladeshi coaching centre, laid out as an exercise book with a red margin and the teacher’s red pen, in English or in Bangla with locale="bn": the week as six subject labels and a batch timetable with monthly fees in taka, the course’s contents page, a practice question that gets marked in red, a certificate with a seal, an admission form on the ruled lines with a Bangladeshi phone field, and FAQ.

Built from the ArtUI `coaching-centre` template (Next.js). All names, prices and images are demo content: replace them before you publish.

```bash
npm install
npm run dev
```

- Page: `src/Page.tsx` (sections: Header, Hero, Batches, Features, Course, Practice, Certificate, Admission, FAQ, Footer).
- Theme: `artui.theme.json` (palette `jamdani-ivory-indigo`, style pack `press-it`). Recommended palettes: `jamdani-ivory-indigo`, `education-cobalt-sunshine`, `jamdani-neelambari-night`.
- Change the palette: `npx @tarunno/artui-cli theme --palette <slug>`.
- Docs: https://artui.tarunno.tech/templates/coaching-centre

Code: MIT. Fonts: SIL Open Font License (via @fontsource).
