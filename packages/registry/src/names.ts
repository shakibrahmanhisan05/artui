// PX-059 URL rule, shared by the registry build, the site, the MCP tools and the CLI:
// PascalCase registry name → kebab-case slug (`DatePicker` → `date-picker`, `CODNotice` → `cod-notice`).
export const kebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
