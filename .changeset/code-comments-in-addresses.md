---
'@tarunno/artui': patch
---

CodeBlock's highlighter no longer greys out the `//` in an address (`https://…`) or the `#` in a link as a comment: a comment must start a line or follow a space, and `highlight(code, language)` reads `#` comments only for shell-like languages and `//` comments everywhere else.
