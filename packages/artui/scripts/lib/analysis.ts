/**
 * Static analysis of src/ with the TypeScript compiler API (TypeScript 5.9 via the `typescript5` alias:
 * TypeScript 7 has no JavaScript API). Everything the docs JSON says about props, defaults, descriptions,
 * dependencies, CSS and sound cues is read from the source here, never typed by hand.
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript5';
import { slugOf } from './names';

export const root = path.resolve(import.meta.dirname, '../..');
export const srcDir = path.join(root, 'src');
const norm = (f: string) => f.replace(/\\/g, '/');
const srcPrefix = norm(srcDir) + '/';
export const isSrcFile = (f: string) => norm(f).startsWith(srcPrefix);
export const relSrc = (f: string) => norm(f).slice(srcPrefix.length);

export interface ManifestItem { name: string; category: string; subcategory?: string; kind: 'component' | 'preset' | 'alias' | 'feature' | 'planned'; status: string; of?: string; file?: string; family: string; checks?: Record<string, string>; pattern?: string; keyboard?: string; motion?: string; reduced?: string; sound?: string; anatomy?: string[]; states?: string[] }
export const readManifest = (): { summary: Record<string, unknown>; items: ManifestItem[] } => JSON.parse(fs.readFileSync(path.join(root, 'registry/manifest.json'), 'utf8'));

// ── program ────────────────────────────────────────────────────────────────
/** Program over src/ (plus optional virtual files, used to type-check generated examples). */
export function createProgram(virtual: Map<string, string> = new Map(), oldProgram?: ts.Program) {
  const cfg = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
  const options: ts.CompilerOptions = {
    ...parsed.options, noEmit: true, declaration: false, emitDeclarationOnly: false, skipLibCheck: true, types: [],
    rootDir: undefined, outDir: undefined, baseUrl: root, paths: { '@tarunno/artui': ['src/index.ts'] },
  };
  const host = ts.createCompilerHost(options, true);
  const v = new Map([...virtual].map(([f, text]) => [norm(f), text]));
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (f, lang, onError, should) => (v.has(norm(f)) ? ts.createSourceFile(f, v.get(norm(f))!, lang, true) : getSourceFile(f, lang, onError, should));
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (f) => v.has(norm(f)) || fileExists(f);
  const readFile = host.readFile.bind(host);
  host.readFile = (f) => (v.has(norm(f)) ? v.get(norm(f)) : readFile(f));
  return ts.createProgram({ rootNames: [...parsed.fileNames, ...v.keys()], options, host, oldProgram });
}

// ── CSS class index ────────────────────────────────────────────────────────
export const CSS_FILES = ['base', 'controls', 'pickers', 'nav', 'surfaces', 'feedback', 'overlays', 'data', 'charts', 'content', 'media', 'domain', 'more', 'marketing', 'press'] as const;
/**
 * Which CSS files style a class. A file counts only when a selector in it starts with the class (`.aui-btn:hover`,
 * `.aui-btn__icon`), not when the class is just context inside another component's selector (`.aui-nav .aui-btn`):
 * that rule belongs to the nav file and Button does not need it.
 */
export function cssClassIndex() {
  const by = new Map<string, Set<string>>();
  for (const f of CSS_FILES) {
    const css = fs.readFileSync(path.join(srcDir, 'styles', `${f}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{/g)) {
      const prelude = m[1].trim(); if (!prelude || prelude.startsWith('@')) continue;
      let depth = 0, cur = ''; const sels: string[] = [];
      for (const ch of prelude) { if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--; if (ch === ',' && depth === 0) { sels.push(cur); cur = ''; } else cur += ch; }
      sels.push(cur);
      for (const sel of sels) {
        // first compound selector: up to the first combinator outside brackets
        let d = 0, first = ''; for (const ch of sel.trim()) { if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; if (d === 0 && /[\s>+~]/.test(ch)) break; first += ch; }
        for (const c of first.matchAll(/\.(aui-[a-zA-Z0-9_-]+)/g)) { if (!by.has(c[1])) by.set(c[1], new Set()); by.get(c[1])!.add(f); }
      }
    }
  }
  return by;
}
/** CSS files that define a class token. A token ending in - or _ is a prefix of a built class name (`aui-btn--${x}`). */
export function cssFilesFor(token: string, index: Map<string, Set<string>>): string[] {
  const out = new Set<string>();
  if (/[-_]$/.test(token)) { for (const [cls, files] of index) if (cls.startsWith(token)) files.forEach((f) => out.add(f)); }
  else index.get(token)?.forEach((f) => out.add(f));
  return [...out];
}

// ── model ──────────────────────────────────────────────────────────────────
export interface PropDoc { name: string; type: string; values?: (string | number)[]; required: boolean; default?: string; description?: string; fixedByPreset?: boolean }
export interface DeclFacts { classes: Set<string>; cues: Set<string>; refs: Set<ts.Node> }
export interface PartDoc { name: string; description?: string; props: PropDoc[] }
export interface ComponentFacts {
  name: string; file: string; description: string; props: PropDoc[]; propsTypeName?: string; inherits: string[]; acceptsRef: boolean;
  parts: PartDoc[]; fixed: Record<string, string>; presetBase?: string; node: ts.Node; line: number;
  /** Every prop symbol (own and inherited), by name, for example generation. */
  symbols: Map<string, ts.Symbol>; ownNames: Set<string>;
  /** The implementation reads `children` (declared on the props, or destructured from them). */
  usesChildren: boolean;
}

const CUES = (() => {
  const m = fs.readFileSync(path.join(srcDir, 'core/sound/bus.ts'), 'utf8').match(/export const CUES: Cue\[\] = \[([^\]]*)\]/);
  if (!m) throw new Error('CUES not found in src/core/sound/bus.ts');
  return [...m[1].matchAll(/'([a-z-]+)'/g)].map((x) => x[1]);
})();

export class Analyzer {
  program: ts.Program; checker: ts.TypeChecker;
  exportsByName = new Map<string, ts.Symbol>();
  private declCache = new Map<ts.Node, DeclFacts>();
  private fileGraph = new Map<string, { local: string[]; external: string[] }>();
  readonly cssIndex = cssClassIndex();

  constructor(program = createProgram()) {
    this.program = program; this.checker = program.getTypeChecker();
    const index = program.getSourceFile(path.join(srcDir, 'index.ts'));
    if (!index) throw new Error('src/index.ts not in program');
    const mod = this.checker.getSymbolAtLocation(index)!;
    for (const s of this.checker.getExportsOfModule(mod)) this.exportsByName.set(s.name, s);
  }

  /** The symbol a catalogue name resolves to, following export specifiers and re-exports. */
  resolveSymbol(name: string): ts.Symbol | undefined {
    let s = this.exportsByName.get(name);
    if (s && s.flags & ts.SymbolFlags.Alias) s = this.checker.getAliasedSymbol(s);
    return s;
  }

  /**
   * The symbol that actually implements a catalogue name: follows export specifiers / re-exports and
   * `export const Alias = Target;` until it reaches a real declaration. Identity of this symbol, not the spelling of a
   * name, decides which names are aliases of each other (a local `CardHeader` is not the exported `CardHeader`).
   */
  implSymbol(name: string): ts.Symbol | undefined {
    let s = this.resolveSymbol(name); const seen = new Set<ts.Symbol>();
    while (s && !seen.has(s)) {
      seen.add(s);
      const d = s.valueDeclaration;
      // `const Tabs = Object.assign(TabsRoot, { List, Panel })` is TabsRoot with statics attached
      const init = d && ts.isVariableDeclaration(d) ? d.initializer : undefined;
      const target = init && ts.isIdentifier(init) ? init
        : init && ts.isCallExpression(init) && init.expression.getText() === 'Object.assign' && init.arguments[0] && ts.isIdentifier(init.arguments[0]) ? init.arguments[0] : undefined;
      if (target) {
        let n = this.checker.getSymbolAtLocation(target);
        if (n && n.flags & ts.SymbolFlags.Alias) n = this.checker.getAliasedSymbol(n);
        if (!n) break;
        s = n; continue;
      }
      break;
    }
    return s;
  }

  /** A top-level declaration by its local name in a components file (for names that are not exported). */
  localSymbol(name: string, file: string): ts.Symbol | undefined {
    const sf = this.program.getSourceFile(path.join(srcDir, 'components', file)); if (!sf) return undefined;
    for (const st of sf.statements) {
      if (ts.isFunctionDeclaration(st) && st.name?.text === name) return this.checker.getSymbolAtLocation(st.name);
      if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === name) return this.checker.getSymbolAtLocation(d.name);
    }
    return undefined;
  }

  // Source facts of one top-level declaration: class tokens, sound cues, references to other top-level declarations.
  private isTopLevel(d: ts.Node): d is ts.FunctionDeclaration | ts.VariableDeclaration | ts.ClassDeclaration {
    if (ts.isFunctionDeclaration(d) || ts.isClassDeclaration(d)) return ts.isSourceFile(d.parent);
    if (ts.isVariableDeclaration(d)) return ts.isVariableDeclarationList(d.parent) && ts.isVariableStatement(d.parent.parent) && ts.isSourceFile(d.parent.parent.parent);
    return false;
  }
  declFacts(decl: ts.Node): DeclFacts {
    const hit = this.declCache.get(decl); if (hit) return hit;
    const facts: DeclFacts = { classes: new Set(), cues: new Set(), refs: new Set() };
    this.declCache.set(decl, facts);
    const checker = this.checker;
    const addClasses = (text: string) => { for (const m of text.matchAll(/aui-[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*[-_]?/g)) facts.classes.add(m[0]); };
    const visit = (n: ts.Node) => {
      if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n)) return;
      if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n) || ts.isJsxText(n)) addClasses(n.text);
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && ['cue', 'busCue', 'play'].includes(n.expression.text) && n.arguments[0]) {
        const grab = (x: ts.Node) => { if (ts.isStringLiteralLike(x) && CUES.includes(x.text)) facts.cues.add(x.text); ts.forEachChild(x, grab); };
        grab(n.arguments[0]);
      }
      if (ts.isIdentifier(n)) {
        let sym = checker.getSymbolAtLocation(n);
        if (sym && sym.flags & ts.SymbolFlags.Alias) { try { sym = checker.getAliasedSymbol(sym); } catch { sym = undefined; } }
        for (const d of sym?.declarations ?? []) if (d !== decl && isSrcFile(d.getSourceFile().fileName) && this.isTopLevel(d)) facts.refs.add(d);
      }
      ts.forEachChild(n, visit);
    };
    visit(decl);
    return facts;
  }
  /** Declaration-level closure from a root declaration: every top-level declaration it reaches. */
  closure(root0: ts.Node): ts.Node[] {
    const seen = new Set<ts.Node>(); const stack = [root0];
    while (stack.length) { const d = stack.pop()!; if (seen.has(d)) continue; seen.add(d); for (const r of this.declFacts(d).refs) stack.push(r); }
    return [...seen];
  }

  // ── module graph (file level) ──
  private resolveRelative(from: string, spec: string): string | undefined {
    const base = path.resolve(path.dirname(from), spec);
    for (const c of [base, base + '.ts', base + '.tsx', path.join(base, 'index.ts'), path.join(base, 'index.tsx')]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return norm(c);
    return undefined;
  }
  moduleEdges(file: string) {
    const f = norm(file); const hit = this.fileGraph.get(f); if (hit) return hit;
    const sf = this.program.getSourceFile(f)!; const local = new Set<string>(); const external = new Set<string>();
    const add = (spec: string) => {
      if (spec.startsWith('.')) { const r = this.resolveRelative(f, spec); if (r) local.add(r); else throw new Error(`${relSrc(f)}: cannot resolve ${spec}`); }
      else external.add(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
    };
    const visit = (n: ts.Node) => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) add(n.moduleSpecifier.text);
      else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) add(n.arguments[0].text);
      ts.forEachChild(n, visit);
    };
    visit(sf);
    const out = { local: [...local].sort(), external: [...external].sort() };
    this.fileGraph.set(f, out); return out;
  }
  /** Files (src-relative, sorted) a file needs, itself included, plus the npm packages those files import. */
  moduleClosure(file: string) {
    const files = new Set<string>(); const ext = new Set<string>(); const stack = [norm(file)];
    while (stack.length) { const f = stack.pop()!; if (files.has(f)) continue; files.add(f); const e = this.moduleEdges(f); e.local.forEach((l) => stack.push(l)); e.external.forEach((x) => ext.add(x)); }
    return { files: [...files].map(relSrc).sort(), external: [...ext].sort() };
  }

  // ── one component ──
  /** Implementation facts of a declaration: the function that renders it, its destructuring defaults, and preset fixed values. */
  private implOf(decl: ts.Node) {
    const sf = decl.getSourceFile();
    const fixed: Record<string, string> = {}; let presetBase: string | undefined;
    const findFn = (n: ts.Node | undefined): ts.FunctionLikeDeclaration | undefined => {
      if (!n) return undefined;
      if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n)) return n;
      if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n)) return findFn(n.expression);
      if (ts.isCallExpression(n)) {
        // preset('Name', { variant: 'solid' }) / typed('text', { ... }): the object literal holds the fixed values
        if (ts.isIdentifier(n.expression) && ['preset', 'typed'].includes(n.expression.text)) {
          const obj = n.arguments.find((a) => ts.isObjectLiteralExpression(a)) as ts.ObjectLiteralExpression | undefined;
          for (const p of obj?.properties ?? []) {
            if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteralLike(p.name))) fixed[p.name.text] = p.initializer.getText(sf);
            else if (ts.isShorthandPropertyAssignment(p)) fixed[p.name.text] = p.name.text;
          }
          return undefined;
        }
        for (const a of n.arguments) { const f = findFn(a); if (f) return f; }
      }
      return undefined;
    };
    const fn = findFn(ts.isVariableDeclaration(decl) ? decl.initializer : decl);
    if (fn) {
      // (p: Props) => <Base {...p} variant="x" /> (or the same as `function X(p) { return <Base … />; }`): the JSX attributes other than the spread are the preset's fixed values
      const only = ts.isBlock(fn.body ?? ({} as ts.Node)) && (fn.body as ts.Block).statements.length === 1 ? (fn.body as ts.Block).statements[0] : undefined;
      const raw = only && ts.isReturnStatement(only) ? only.expression : fn.body;
      const body = raw && ts.isParenthesizedExpression(raw) ? raw.expression : raw;
      if (body && (ts.isJsxSelfClosingElement(body) || ts.isJsxElement(body))) {
        const open = ts.isJsxElement(body) ? body.openingElement : body;
        if (open.attributes.properties.some((a) => ts.isJsxSpreadAttribute(a))) {
          presetBase = open.tagName.getText(sf);
          for (const a of open.attributes.properties) if (ts.isJsxAttribute(a) && !['ref', 'key'].includes(a.name.getText(sf))) {
            const v = a.initializer; fixed[a.name.getText(sf)] = !v ? 'true' : ts.isJsxExpression(v) ? (v.expression?.getText(sf) ?? '') : ts.isStringLiteral(v) ? `'${v.text.replace(/'/g, "\\'")}'` : v.getText(sf);
          }
        }
      }
    }
    // defaults: destructuring initialisers of the first parameter, or `const { a = 1 } = props` at the top of the body
    const defaults = new Map<string, string>(); const destructured = new Set<string>();
    const p0 = fn?.parameters[0];
    if (fn && p0) {
      const fromPattern = (pat: ts.ObjectBindingPattern) => { for (const el of pat.elements) if (!el.dotDotDotToken) { const k = el.propertyName ?? el.name; if (ts.isIdentifier(k)) destructured.add(k.text); } for (const el of pat.elements) if (el.initializer && !el.dotDotDotToken) { const key = el.propertyName ?? el.name; if (ts.isIdentifier(key) || ts.isStringLiteralLike(key)) defaults.set(key.text, el.initializer.getText(sf)); } };
      if (ts.isObjectBindingPattern(p0.name)) fromPattern(p0.name);
      else if (ts.isIdentifier(p0.name) && fn.body && ts.isBlock(fn.body)) {
        const pname = p0.name.text;
        for (const st of fn.body.statements) if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isObjectBindingPattern(d.name) && d.initializer && ts.isIdentifier(d.initializer) && d.initializer.text === pname) fromPattern(d.name);
      }
    }
    return { fixed, presetBase, defaults, destructured };
  }

  /** Props of a component type: the ones declared in src/ with type, default and JSDoc; HTML attributes it inherits are only named. */
  private propsOf(t: ts.Type, at: ts.Node, defaults: Map<string, string>) {
    const checker = this.checker;
    const sig = t.getCallSignatures()[0];
    const props: PropDoc[] = []; const inherits: string[] = []; let acceptsRef = false; let propsTypeName: string | undefined;
    const symbols = new Map<string, ts.Symbol>(); const ownNames = new Set<string>();
    const p0 = sig?.getParameters()[0];
    if (!p0) return { props, inherits, acceptsRef, propsTypeName, symbols, ownNames };
    const propsType = checker.getTypeOfSymbolAtLocation(p0, p0.valueDeclaration ?? at);
    const alias = propsType.aliasSymbol ?? (propsType.isIntersection() ? undefined : propsType.symbol);
    const ptn = alias?.name;
    if (ptn && !ptn.startsWith('__') && isSrcFile(alias!.declarations?.[0]?.getSourceFile().fileName ?? '')) propsTypeName = ptn;
    for (const prop of checker.getPropertiesOfType(propsType)) {
      const decls = prop.declarations ?? [];
      if (prop.name === 'ref') acceptsRef = true;
      symbols.set(prop.name, prop);
      if (!decls.some((d) => isSrcFile(d.getSourceFile().fileName))) {
        for (const d of decls) { const par = d.parent; if (par && ts.isInterfaceDeclaration(par) && /^(?!(Ref|Class)?Attributes$).*(Attributes|Events)$/.test(par.name.text) && !inherits.includes(par.name.text)) inherits.push(par.name.text); }
        continue;
      }
      ownNames.add(prop.name);
      const d0 = decls[0];
      const pt = checker.getTypeOfSymbolAtLocation(prop, d0);
      const declType = (ts.isPropertySignature(d0) || ts.isPropertyDeclaration(d0)) && d0.type ? d0.type.getText().replace(/\s+/g, ' ') : checker.typeToString(pt, d0, ts.TypeFormatFlags.NoTruncation);
      const doc = ts.displayPartsToString(prop.getDocumentationComment(checker)).trim();
      const nn = checker.getNonNullableType(pt);
      let values: (string | number)[] | undefined;
      if (nn.isUnion() && nn.types.every((x) => x.isStringLiteral() || x.isNumberLiteral())) values = nn.types.map((x) => (x as ts.LiteralType).value as string | number);
      else if (nn.isStringLiteral() || nn.isNumberLiteral()) values = [(nn as ts.LiteralType).value as string | number];
      // the checker orders union members by internal type id; the source order is what a reader expects
      if (values && values.length > 1 && (ts.isPropertySignature(d0) || ts.isPropertyDeclaration(d0)) && d0.type) {
        const ordered = this.literalValues(d0.type);
        if (ordered && ordered.length === values.length && ordered.every((v) => values!.includes(v))) values = ordered;
      }
      props.push({ name: prop.name, type: declType, ...(values ? { values } : {}), required: !(prop.flags & ts.SymbolFlags.Optional), ...(defaults.has(prop.name) ? { default: defaults.get(prop.name) } : {}), ...(doc ? { description: doc } : {}) });
    }
    return { props, inherits, acceptsRef, propsTypeName, symbols, ownNames };
  }

  /** String/number literals of a (possibly aliased) union type node, in source order; undefined if it is not a pure literal union. */
  private literalValues(node: ts.TypeNode, depth = 0): (string | number)[] | undefined {
    if (depth > 4) return undefined;
    if (ts.isParenthesizedTypeNode(node)) return this.literalValues(node.type, depth + 1);
    if (ts.isLiteralTypeNode(node)) {
      if (ts.isStringLiteral(node.literal) || ts.isNumericLiteral(node.literal)) return [ts.isNumericLiteral(node.literal) ? Number(node.literal.text) : node.literal.text];
      return [];
    }
    if (node.kind === ts.SyntaxKind.UndefinedKeyword || node.kind === ts.SyntaxKind.NullKeyword) return [];
    if (ts.isUnionTypeNode(node)) { const out: (string | number)[] = []; for (const t of node.types) { const v = this.literalValues(t, depth + 1); if (!v) return undefined; out.push(...v); } return out; }
    if (ts.isTypeReferenceNode(node)) {
      let sym = this.checker.getSymbolAtLocation(node.typeName); if (sym && sym.flags & ts.SymbolFlags.Alias) sym = this.checker.getAliasedSymbol(sym);
      const d = sym?.declarations?.find(ts.isTypeAliasDeclaration); return d ? this.literalValues(d.type, depth + 1) : undefined;
    }
    return undefined;
  }

  facts(name: string, symbol?: ts.Symbol): ComponentFacts | undefined {
    const sym = symbol ?? this.resolveSymbol(name); const decl = sym?.valueDeclaration ?? sym?.declarations?.[0]; if (!sym || !decl) return undefined;
    const checker = this.checker;
    const sf = decl.getSourceFile();
    const description = ts.displayPartsToString(sym.getDocumentationComment(checker)).trim();
    const line = sf.getLineAndCharacterOfPosition(decl.getStart(sf)).line + 1;
    const impl = this.implOf(decl);
    const t = checker.getTypeOfSymbolAtLocation(sym, decl);
    const own = this.propsOf(t, decl, impl.defaults);
    // compound components: Object.assign(fn, { List, Panel }) exposes Tabs.List, Tabs.Panel
    const parts: PartDoc[] = [];
    for (const m of checker.getPropertiesOfType(t)) {
      const md = m.declarations?.[0]; if (!md || !isSrcFile(md.getSourceFile().fileName)) continue;
      const mt = checker.getTypeOfSymbolAtLocation(m, md);
      if (!mt.getCallSignatures().length) continue;
      let implDecl: ts.Node | undefined;
      const init = ts.isPropertyAssignment(md) ? md.initializer : ts.isShorthandPropertyAssignment(md) ? md.name : undefined;
      if (init && ts.isIdentifier(init)) { let ms = checker.getSymbolAtLocation(init); if (ms && ms.flags & ts.SymbolFlags.Alias) ms = checker.getAliasedSymbol(ms); implDecl = ms?.valueDeclaration; }
      else if (init) implDecl = md;
      if (m.name === 'Root') continue; // Root is the component itself
      const pi = implDecl ? this.implOf(implDecl) : { defaults: new Map<string, string>() };
      const po = this.propsOf(mt, md, pi.defaults);
      const pdoc = ts.displayPartsToString(m.getDocumentationComment(checker)).trim() || (implDecl ? ts.displayPartsToString(implDecl.getSourceFile() && (checker.getSymbolAtLocation((implDecl as ts.NamedDeclaration).name ?? implDecl)?.getDocumentationComment(checker) ?? [])).trim() : '');
      parts.push({ name: `${name}.${m.name}`, ...(pdoc ? { description: pdoc } : {}), props: po.props });
    }
    return { name, file: relSrc(sf.fileName), description, ...own, parts, fixed: impl.fixed, presetBase: impl.presetBase, node: decl, line, usesChildren: own.ownNames.has('children') || impl.destructured.has('children') };
  }
}
export { slugOf };
