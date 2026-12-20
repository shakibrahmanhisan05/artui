/**
 * Usage examples for the docs JSON. They are synthesised from each component's real prop types (required props,
 * a few optional literal/boolean props, a controlled value/onChange pair) and then type-checked against src/ by
 * `verifyExamples`, so a published example is never invalid TSX. Nothing here is hand-typed except the
 * placeholder words and the small override table at the bottom for compound components.
 */
import path from 'node:path';
import ts from 'typescript5';
import { Analyzer, ComponentFacts, createProgram, root, type ManifestItem } from './analysis';
import { words } from './names';

export interface Example { title: string; code: string }
interface Ctx { im: Set<string>; pre: string[]; react: Set<string>; types: Set<string> }
const newCtx = (): Ctx => ({ im: new Set(), pre: [], react: new Set(), types: new Set() });
const F = ts.TypeFlags;

const STR: Record<string, string> = { href: '#', url: 'https://example.com', src: '/images/example.jpg', alt: 'Description of the image', id: 'example', email: 'name@example.com', placeholder: 'Placeholder', name: 'example', htmlFor: 'example', lang: 'en', locale: 'en-US', currency: 'USD', code: 'const answer = 42;', language: 'tsx', query: 'Search' };
const NUM: Record<string, number> = { min: 0, max: 100, value: 50, step: 1, size: 24, total: 10, count: 3, page: 1, pageSize: 10, length: 4, duration: 3, progress: 50, width: 320, height: 240, rating: 4 };

const isNullish = (t: ts.Type) => !!(t.flags & (F.Undefined | F.Null | F.Void));

export class ExampleBuilder {
  constructor(private a: Analyzer) {}
  private get c() { return this.a.checker; }

  /** React nodes are a big union in the checker: recognise it by shape (string + ReactElement). */
  private isReactNodeLike(u: ts.UnionType) {
    return u.types.some((x) => x.flags & F.String) && u.types.some((x) => ['ReactElement', 'ReactPortal', 'Element'].includes(x.symbol?.name ?? ''));
  }

  valueFor(t: ts.Type, name: string, depth: number, cx: Ctx): string | undefined {
    const c = this.c;
    if (t.aliasSymbol?.name === 'ReactNode') return JSON.stringify(words(name));
    if (t.aliasSymbol?.name === 'IconSource') { cx.im.add('Bell'); return 'Bell'; }
    const nn = c.getNonNullableType(t);
    if (nn.flags & (F.Any | F.Unknown | F.Never)) return undefined;
    if (nn.aliasSymbol?.name === 'IconSource') { cx.im.add('Bell'); return 'Bell'; }
    if (nn.isUnion()) {
      if (this.isReactNodeLike(nn)) return JSON.stringify(words(name));
      const ms = nn.types.filter((x) => !isNullish(x));
      const lit = ms.find((x) => x.isStringLiteral()); if (lit) return JSON.stringify((lit as ts.StringLiteralType).value);
      const nlit = ms.find((x) => x.isNumberLiteral()); if (nlit) return String((nlit as ts.NumberLiteralType).value);
      if (ms.every((x) => x.flags & F.BooleanLiteral)) return 'true';
      const rank = (x: ts.Type) => (x.flags & F.String ? 0 : x.flags & F.Number ? 1 : x.flags & F.Boolean ? 2 : x.getCallSignatures().length ? 9 : 5);
      for (const m of [...ms].sort((x, y) => rank(x) - rank(y))) { const v = this.valueFor(m, name, depth, cx); if (v !== undefined) return v; }
      return undefined;
    }
    if (nn.flags & F.StringLiteral) return JSON.stringify((nn as ts.StringLiteralType).value);
    if (nn.flags & F.NumberLiteral) return String((nn as ts.NumberLiteralType).value);
    if (nn.flags & F.BooleanLiteral) return (nn as unknown as { intrinsicName: string }).intrinsicName;
    if (nn.flags & F.Boolean) return 'true';
    if (nn.flags & F.String) return JSON.stringify(STR[name] ?? words(name));
    if (nn.flags & F.Number) return String(NUM[name] ?? 1);
    if (nn.flags & F.EnumLike) return c.typeToString(nn);
    if (nn.flags & F.TemplateLiteral) return undefined;
    if (!(nn.flags & F.Object) && !nn.isIntersection()) return undefined;
    const sym = nn.symbol?.name ?? nn.aliasSymbol?.name ?? '';
    if (c.isArrayType(nn)) {
      if (depth >= 5) return '[]';
      const el = c.getTypeArguments(nn as ts.TypeReference)[0];
      const one = el ? this.valueFor(el, name.replace(/s$/, ''), depth + 1, cx) : undefined;
      return one === undefined ? '[]' : `[${one}]`;
    }
    if (c.isTupleType(nn)) { const parts = c.getTypeArguments(nn as ts.TypeReference).map((x) => this.valueFor(x, name, depth + 1, cx)); return parts.every((p) => p !== undefined) ? `[${parts.join(', ')}]` : undefined; }
    if (sym === 'Date') return 'new Date()';
    if (sym === 'ArrayBuffer') return 'new ArrayBuffer(0)';
    if (sym === 'Blob') return "new Blob([''])";
    if (sym === 'File') return "new File([''], 'example.txt')";
    if (sym === 'RefObject' || sym === 'MutableRefObject') {
      const arg = c.getTypeArguments(nn as ts.TypeReference)[0]; const v = /Ref$/.test(name) ? name : name + 'Ref';
      if (!cx.pre.some((p) => p.startsWith('const ' + v + ' '))) cx.pre.push(`const ${v} = useRef<${arg ? c.typeToString(arg, undefined, ts.TypeFormatFlags.NoTruncation) : 'HTMLElement'}>(null);`);
      cx.react.add('useRef'); return v;
    }
    if (['ReactElement', 'Element'].includes(sym)) return '<span>Content</span>';
    if (sym === 'Promise') { const arg = c.getTypeArguments(nn as ts.TypeReference)[0]; const v = arg && !(arg.flags & F.Void) ? this.valueFor(arg, name, depth + 1, cx) : undefined; return `Promise.resolve(${v ?? ''})`; }
    const sig = nn.getCallSignatures()[0];
    if (sig) {
      const rt = sig.getReturnType();
      if (rt.flags & (F.Void | F.Undefined | F.Any | F.Unknown | F.Never)) return '() => {}';
      const rsym = rt.symbol?.name;
      if (rsym === 'Promise') { const arg = c.getTypeArguments(rt as ts.TypeReference)[0]; const v = arg && !(arg.flags & F.Void) ? this.valueFor(arg, name, depth + 1, cx) : undefined; return v === undefined ? 'async () => {}' : `async () => ${v.startsWith('{') ? `(${v})` : v}`; }
      const v = this.valueFor(rt, name, depth + 1, cx);
      return v === undefined ? undefined : `() => ${v.startsWith('{') ? `(${v})` : v}`;
    }
    if (sym === 'Record' || nn.getStringIndexType()) return '{}';
    if (depth >= 6) return undefined;
    const fields: string[] = [];
    for (const p of c.getPropertiesOfType(nn)) {
      if (p.flags & ts.SymbolFlags.Optional) continue;
      const v = this.valueFor(c.getTypeOfSymbolAtLocation(p, p.valueDeclaration ?? p.declarations![0]), p.name, depth + 1, cx);
      if (v === undefined) return undefined;
      fields.push(`${/^[A-Za-z_$][\w$]*$/.test(p.name) ? p.name : JSON.stringify(p.name)}: ${v}`);
    }
    return fields.length ? `{ ${fields.join(', ')} }` : '{}';
  }

  private typeOf(f: ComponentFacts, p: ts.Symbol) { return this.c.getTypeOfSymbolAtLocation(p, p.valueDeclaration ?? p.declarations?.[0] ?? f.node); }

  // ── rendering ──
  private attr(name: string, expr: string) {
    if (expr === 'true') return name;
    if (/^"[^"\\\n]*"$/.test(expr)) return `${name}=${expr}`;
    return `${name}={${expr}}`;
  }
  private jsx(tag: string, attrs: [string, string][], children?: string, indent = 4) {
    const a = attrs.map(([n, v]) => this.attr(n, v));
    const text = children !== undefined && /^"[^"\\\n<>{}]*"$/.test(children) ? JSON.parse(children) : undefined;
    const kid = children === undefined ? undefined : text !== undefined ? text : children.startsWith('<') ? children : `{${children}}`;
    const open = (sp: string) => `<${tag}${a.length ? sp + a.join(sp) : ''}`;
    const one = kid === undefined ? `${open(' ')} />` : `${open(' ')}>${kid}</${tag}>`;
    if (one.length + indent <= 84 && !one.includes('\n')) return one;
    const pad = ' '.repeat(indent);
    const head = open(`\n${pad}  `);
    return kid === undefined ? `${head}\n${pad}/>` : `${head}\n${pad}>\n${pad}  ${kid}\n${pad}</${tag}>`;
  }
  private file(name: string, cx: Ctx, jsx: string, pre: string[] = [], react: string[] = []) {
    const lines: string[] = []; const im = cx.im; pre = [...cx.pre, ...pre]; react = [...new Set([...react, ...cx.react])].sort();
    if (react.length) lines.push(`import { ${react.join(', ')} } from 'react';`);
    lines.push(`import { ${[name, ...[...cx.types].sort().map((t) => `type ${t}`)].join(', ')} } from '@tarunno/artui';`);
    if (im.has('Bell')) lines.push(`import { Bell } from '@tarunno/articon/react';`);
    const multi = jsx.includes('\n');
    const body = multi ? `  return (\n    ${jsx}\n  );` : `  return ${jsx};`;
    return `${lines.join('\n')}\n\nexport function Example() {\n${pre.map((p) => `  ${p}`).join('\n')}${pre.length ? '\n' : ''}${body}\n}\n`;
  }

  // ── the three example kinds ──
  private requiredAttrs(f: ComponentFacts, cx: Ctx): { attrs: [string, string][]; children?: string } | undefined {
    const attrs: [string, string][] = []; let children: string | undefined;
    for (const [pname, p] of f.symbols) {
      if (pname === 'ref' || pname === 'key') continue;
      const required = !(p.flags & ts.SymbolFlags.Optional);
      const t = this.typeOf(f, p);
      if (pname === 'children') {
        // own children, or required children: always show them; inherited optional children only when the type is plain text-capable and the component is not void
        if (!required && !f.usesChildren) continue;
        const v = this.valueFor(t, f.name, 0, cx); if (v !== undefined) children = v === JSON.stringify(words('children')) ? JSON.stringify(words(f.name)) : v; else if (required) return undefined;
        continue;
      }
      if (!required) continue;
      const v = this.valueFor(t, pname, 0, cx); if (v === undefined) return undefined;
      attrs.push([pname, v]);
    }
    return { attrs, children };
  }

  basic(f: ComponentFacts): Example | undefined {
    const cx = newCtx();
    const r = this.requiredAttrs(f, cx); if (!r) return undefined;
    return { title: 'Basic', code: this.file(f.name, cx, this.jsx(f.name, r.attrs, r.children)) };
  }

  options(f: ComponentFacts): Example | undefined {
    const cx = newCtx();
    const r = this.requiredAttrs(f, cx); if (!r) return undefined;
    const have = new Set(r.attrs.map(([n]) => n)); const extra: [string, string][] = [];
    const skip = /^(on[A-Z]|class|style|id$|as$|ref$|key$|aria-|data-|children|default[A-Z]|value$|open$|checked$|name$|href$|persistKey|storageKey)/;
    for (const [pname, p] of f.symbols) {
      if (extra.length >= 3) break;
      if (!f.ownNames.has(pname) || have.has(pname) || skip.test(pname) || !(p.flags & ts.SymbolFlags.Optional)) continue;
      const doc = f.props.find((x) => x.name === pname);
      const t = this.c.getNonNullableType(this.typeOf(f, p));
      const dflt = doc?.default?.replace(/^['"]|['"]$/g, '');
      if (doc?.values && doc.values.every((v) => typeof v === 'string')) {
        const pick = (doc.values as string[]).find((v) => v !== dflt && v !== (f.fixed[pname] ?? '').replace(/^['"]|['"]$/g, ''));
        if (pick) extra.push([pname, JSON.stringify(pick)]);
      } else if (t.flags & F.Boolean || (t.isUnion() && t.types.every((x) => x.flags & F.BooleanLiteral))) {
        if (doc?.default !== 'true') extra.push([pname, 'true']);
      }
    }
    if (!extra.length) return undefined;
    return { title: 'With options', code: this.file(f.name, cx, this.jsx(f.name, [...r.attrs, ...extra], r.children)) };
  }

  controlled(f: ComponentFacts): Example | undefined {
    const pairs: [string, string][] = [['value', 'onValueChange'], ['open', 'onOpenChange'], ['checked', 'onCheckedChange'], ['pressed', 'onPressedChange'], ['current', 'onCurrentChange']];
    const pair = pairs.find(([v, h]) => f.ownNames.has(v) && f.ownNames.has(h)); if (!pair) return undefined;
    const [vn, hn] = pair; const cx = newCtx();
    const r = this.requiredAttrs(f, cx); if (!r) return undefined;
    const vt = this.c.getNonNullableType(this.typeOf(f, f.symbols.get(vn)!));
    const orig = this.typeOf(f, f.symbols.get(vn)!);
    const allowsNull = orig.isUnion() && orig.types.some((x) => x.flags & F.Null);
    const typeText = this.c.typeToString(vt, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
    let init: string | undefined;
    if (allowsNull) init = 'null';
    else if (vt.flags & F.String) init = "''"; else if (vt.flags & F.Number) init = '0'; else if (vt.flags & F.Boolean || (vt.isUnion() && vt.types.every((x) => x.flags & F.BooleanLiteral))) init = 'false';
    else if (this.c.isArrayType(vt)) init = '[]'; else init = this.valueFor(vt, vn, 0, cx);
    if (init === undefined) return undefined;
    const stateType = allowsNull ? `${typeText} | null` : typeText;
    const setter = `set${vn[0].toUpperCase()}${vn.slice(1)}`;
    const attrs = r.attrs.filter(([n]) => n !== vn && n !== hn);
    const jsx = this.jsx(f.name, [...attrs, [vn, vn], [hn, setter]], r.children);
    for (const m of stateType.matchAll(/\b[A-Z][A-Za-z0-9]*\b/g)) if (this.a.exportsByName.has(m[0]) && !['Date', 'Array', 'Record', 'Promise'].includes(m[0])) cx.types.add(m[0]);
    const generic = /^[A-Za-z]+$/.test(stateType) && ['string', 'number', 'boolean'].includes(stateType) && !allowsNull ? '' : `<${stateType}>`;
    return { title: 'Controlled', code: this.file(f.name, cx, jsx, [`const [${vn}, ${setter}] = useState${generic}(${init});`], ['useState']) };
  }

  all(f: ComponentFacts): Example[] {
    return [this.basic(f), this.options(f), this.controlled(f)].filter((x): x is Example => !!x);
  }
}

// ── hand-written examples for compound components (verified by the same type check) ──
const tabs = (tag: string, imports: string, extra = '') => `import { ${imports} } from '@tarunno/artui';

export function Example() {
  return (
    <${tag} defaultValue="overview"${extra}>
      <Tabs.List label="Project sections">
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">Overview content</Tabs.Panel>
      <Tabs.Panel value="activity">Activity content</Tabs.Panel>
    </${tag}>
  );
}
`;
export const OVERRIDES: Record<string, Example[]> = {
  BDPhoneField: [
    { title: 'Basic', code: `import { BDPhoneField } from '@tarunno/artui';

export function Example() {
  return <BDPhoneField locale="bn" required name="phone" />;
}
` },
    { title: 'Read the normalised number', code: `import { useState } from 'react';
import { BDPhoneField } from '@tarunno/artui';

export function Example() {
  const [phone, setPhone] = useState('');
  return (
    <BDPhoneField
      value={phone}
      onValueChange={(typed, { normalized, valid }) => {
        setPhone(typed); // "+880 1700-000000" or "০১৭০০-০০০০০০"
        console.log(normalized, valid); // "01700000000", true
      }}
    />
  );
}
` },
  ],
  BDAddressFields: [
    { title: 'Basic', code: `import { useState } from 'react';
import { BDAddressFields, EMPTY_BD_ADDRESS, validateBDAddress } from '@tarunno/artui';

export function Example() {
  const [address, setAddress] = useState(EMPTY_BD_ADDRESS);
  const [errors, setErrors] = useState({});
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setErrors(validateBDAddress(address, { locale: 'bn' })); }}>
      <BDAddressFields locale="bn" name="shipping" value={address} onValueChange={setAddress} errors={errors} />
      <button type="submit">জমা দিন</button>
    </form>
  );
}
` },
  ],
  DeliveryZonePicker: [
    { title: 'Basic', code: `import { DeliveryZonePicker } from '@tarunno/artui';

export function Example() {
  return (
    <DeliveryZonePicker
      locale="bn"
      zones={[
        { id: 'in', label: 'ঢাকার ভেতরে', fee: 60, eta: { min: 1, max: 2 } },
        { id: 'out', label: 'ঢাকার বাইরে', fee: 120, eta: { min: 3, max: 5 } },
      ]}
      onValueChange={(id, zone) => console.log(id, zone.fee)}
    />
  );
}
` },
  ],
  MobileWalletPicker: [
    { title: 'Basic', code: `import { MobileWalletPicker } from '@tarunno/artui';

// Names, numbers and logos come from your app: ArtUI ships none.
export function Example() {
  return (
    <MobileWalletPicker
      locale="bn"
      amount={2120}
      wallets={[
        { id: 'a', name: 'Wallet A', number: '01XXXXXXXXX' },
        { id: 'b', name: 'Wallet B', number: '01YYYYYYYYY' },
      ]}
      onValueChange={(id, wallet) => console.log(id, wallet.name)}
      onTrxIdChange={(trxId) => console.log(trxId)}
    />
  );
}
` },
  ],
  CODNotice: [
    { title: 'Basic', code: `import { CODNotice } from '@tarunno/artui';

export function Example() {
  return <CODNotice locale="bn" amount={2120} />;
}
` },
  ],
  CashOnDeliveryCheckout: [
    { title: 'Basic', code: `import { CashOnDeliveryCheckout } from '@tarunno/artui';

export function Example() {
  return (
    <CashOnDeliveryCheckout
      locale="bn"
      items={[
        { id: 'p1', name: 'সুতির পাঞ্জাবি', variant: 'M', qty: 2, price: 850 },
        { id: 'p2', name: 'গামছা', qty: 1, price: 300 },
      ]}
      zones={[
        { id: 'in', label: 'ঢাকার ভেতরে', fee: 60, eta: { min: 1, max: 2 } },
        { id: 'out', label: 'ঢাকার বাইরে', fee: 120, eta: { min: 3, max: 5 } },
      ]}
      onPlaceOrder={async (order) => {
        await fetch('/api/orders', { method: 'POST', body: JSON.stringify(order) });
      }}
    />
  );
}
` },
  ],
  Tabs: [{ title: 'Basic', code: tabs('Tabs', 'Tabs') }, { title: 'With options', code: tabs('Tabs', 'Tabs', ' variant="pill"') }],
  PillTabs: [{ title: 'Basic', code: tabs('PillTabs', 'PillTabs, Tabs') }],
  UnderlineTabs: [{ title: 'Basic', code: tabs('UnderlineTabs', 'UnderlineTabs, Tabs') }],
  Card: [{ title: 'Basic', code: `import { Card } from '@tarunno/artui';

export function Example() {
  return (
    <Card>
      <Card.Header title="Quarterly report" subtitle="Updated today" />
      <Card.Body>Revenue is up on last quarter.</Card.Body>
      <Card.Footer align="end">
        <Card.Link href="#">Read more</Card.Link>
      </Card.Footer>
    </Card>
  );
}
` }],
};

// ── verification ───────────────────────────────────────────────────────────
const STUB = "declare module '@tarunno/articon/react' { import type { ComponentType } from 'react'; export const Bell: ComponentType<any>; }\n";
export interface Failure { name: string; title: string; message: string }

/** Type-check every example as its own file inside a program that maps '@tarunno/artui' to src/index.ts. */
export function verifyExamples(all: Map<string, Example[]>): { ok: Map<string, Example[]>; failures: Failure[] } {
  const virtual = new Map<string, string>([[path.join(root, '__examples__/articon-stub.d.ts'), STUB]]);
  const key = (name: string, i: number) => path.join(root, `__examples__/${name}-${i}.tsx`);
  for (const [name, list] of all) list.forEach((e, i) => virtual.set(key(name, i), e.code));
  const program = createProgram(virtual);
  const failures: Failure[] = []; const ok = new Map<string, Example[]>();
  for (const [name, list] of all) {
    const good: Example[] = [];
    list.forEach((e, i) => {
      const sf = program.getSourceFile(key(name, i))!;
      const d = [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)];
      if (d.length) failures.push({ name, title: e.title, message: ts.flattenDiagnosticMessageText(d[0].messageText, '\n').split('\n')[0].slice(0, 220) });
      else good.push(e);
    });
    ok.set(name, good);
  }
  return { ok, failures };
}
export type { ManifestItem };
