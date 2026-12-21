---
"@tarunno/artui": patch
---

`Pagination`: a disabled Previous or Next keeps its role. Without `hrefFor` it is a disabled button; with `hrefFor` it is a link marked `aria-disabled` with no `href`. Before, it was a `<span>` with an `aria-label`, which ARIA does not allow, and axe reported it as serious.
