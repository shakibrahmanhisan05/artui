// Phase 3 / ENHANCE-ARTUI §9: machine-readable docs. `pnpm --filter @tarunno/artui build` (or `docs:json`) writes dist/docs;
// these checks fail when an alias has no target, a manifest item has no docs, or the shape drifts from what the site, CLI and MCP read.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'dist/docs');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'registry/manifest.json'), 'utf8')) as { items: { name: string; kind: string; of?: string }[] };
const have = fs.existsSync(path.join(docsDir, 'index.json'));
const read = <T = any>(f: string): T => JSON.parse(fs.readFileSync(path.join(docsDir, f), 'utf8'));

const catalogue = manifest.items.filter((i) => i.kind === 'component' || i.kind === 'preset');
const aliasItems = manifest.items.filter((i) => i.kind === 'alias');

describe('dist/docs', () => {
  it('exists (run `pnpm --filter @tarunno/artui build` or `docs:json` first)', () => {
    expect(have, `${docsDir} is missing`).toBe(true);
  });
  if (!have) return;

  it('has a docs file for every component and preset in the manifest', () => {
    const missing = catalogue.filter((i) => !fs.existsSync(path.join(docsDir, `${i.name}.json`))).map((i) => i.name);
    expect(missing).toEqual([]);
    const files = fs.readdirSync(docsDir).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThanOrEqual(catalogue.length + 2); // + aliases.json + index.json
    expect(catalogue.length).toBe(665); // 652 + the six Bangladesh components of Phase 6 + the seven v1.1 additions of Phase 9 (ScenePlaceholder + six motion components)
  });

  it('aliases.json maps every alias in the manifest to a target that has docs', () => {
    const aliases = read<Record<string, string>>('aliases.json');
    expect(Object.keys(aliases).length).toBe(aliasItems.length);
    expect(aliasItems.length).toBe(274);
    const noTarget = aliasItems.filter((i) => !aliases[i.name]).map((i) => i.name);
    expect(noTarget, 'aliases without a target').toEqual([]);
    const noDocs = Object.entries(aliases).filter(([, t]) => !fs.existsSync(path.join(docsDir, `${t}.json`))).map(([a, t]) => `${a} -> ${t}`);
    expect(noDocs, 'alias targets without a docs file').toEqual([]);
    for (const [a, t] of Object.entries(aliases)) expect(t, `${a} points at itself`).not.toBe(a);
    // required entries from the phase prompt
    expect(aliases.ImageGallery).toBe('MasonryGallery');
    expect(aliases.CheckoutStepper).toBe('Stepper');
    expect(aliases.FAQAccordion).toBe('Accordion');
  });

  it('index.json counts match the manifest and list every item', () => {
    const idx = read('index.json');
    expect(idx.package).toBe('@tarunno/artui');
    expect(idx.counts).toMatchObject({ components: 518, presets: 147, aliases: 274, docs: 665 });
    expect(idx.items.map((i: { name: string }) => i.name)).toEqual(catalogue.map((i) => i.name));
    for (const i of idx.items) expect(fs.existsSync(path.join(docsDir, i.file)), i.file).toBe(true);
    expect(idx.implementations.length).toBe(idx.counts.implementations);
  });

  it('every docs file has the documented shape and at least one example', () => {
    const bad: string[] = [];
    for (const f of fs.readdirSync(docsDir)) {
      if (f === 'aliases.json' || f === 'index.json') continue;
      const d = read(f);
      const name = f.replace(/\.json$/, '');
      const ok =
        d.schema === 1 && d.name === name && typeof d.slug === 'string' && Array.isArray(d.props) && Array.isArray(d.examples) && d.examples.length > 0 &&
        d.props.every((p: any) => typeof p.name === 'string' && typeof p.type === 'string' && typeof p.required === 'boolean') &&
        d.examples.every((e: any) => e.title && e.code.includes(`from '@tarunno/artui'`)) &&
        typeof d.description === 'string' && d.description.length > 0 &&
        Array.isArray(d.install.styles) && d.install.styles.includes('@tarunno/artui/styles/base.css') &&
        d.sound?.defaultOff === true && Array.isArray(d.dependencies.modules) && d.dependencies.modules.length > 0;
      if (!ok) bad.push(name);
    }
    expect(bad).toEqual([]);
  });

  it('extracts props, types, defaults and allowed values from the TypeScript source', () => {
    const b = read('Button.json');
    const variant = b.props.find((p: any) => p.name === 'variant');
    expect(variant).toMatchObject({ type: 'ButtonVariant', default: "'solid'", required: false });
    expect(variant.values).toEqual(expect.arrayContaining(['solid', 'ghost', 'link']));
    expect(b.props.find((p: any) => p.name === 'size').default).toBe("'md'");
    expect(b.acceptsRef).toBe(true);

    const select = read('Select.json');
    expect(select.props.find((p: any) => p.name === 'label').required).toBe(true);
    expect(select.props.find((p: any) => p.name === 'options').required).toBe(true);
    expect(select.props.find((p: any) => p.name === 'placeholder').default).toBe("'Select…'");

    const dialog = read('Dialog.json');
    expect(dialog.props.find((p: any) => p.name === 'defaultOpen').default).toBe('false');
    expect(dialog.props.find((p: any) => p.name === 'title').required).toBe(true);
    expect(dialog.sound.cues).toEqual(expect.arrayContaining(['open', 'close']));
  });

  it('presets record what they fix and the component they wrap', () => {
    const p = read('PillTabs.json');
    expect(p).toMatchObject({ kind: 'preset', presetOf: 'Tabs', fixedProps: { variant: "'pill'" } });
    expect(p.props.find((x: any) => x.name === 'variant')).toMatchObject({ default: "'pill'", fixedByPreset: true });
  });

  it('documents compound components by part', () => {
    const tabs = read('Tabs.json');
    expect(tabs.parts.map((x: any) => x.name)).toEqual(['Tabs.List', 'Tabs.Trigger', 'Tabs.Panel']);
    expect(tabs.examples[0].code).toContain('<Tabs.Trigger');
  });

  it('is deterministic: no timestamps or machine paths', () => {
    for (const f of ['Button.json', 'index.json', 'aliases.json']) {
      const text = fs.readFileSync(path.join(docsDir, f), 'utf8');
      expect(text, f).not.toMatch(/"(generated|builtAt|timestamp)"/);
      expect(text, f).not.toMatch(/[A-Za-z]:\\|\/Users\/|\/home\//);
    }
  });
});
