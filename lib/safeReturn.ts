// "Back to the page you came from" after an admin edit started on the public
// site. Only same-site paths are accepted ("/products/x", "/en/projects#slug"),
// never "//host", "/\host" or a full URL — so it can't become an open redirect.
export function safeReturn(v: unknown): string | null {
  const s = typeof v === 'string' ? v : ''
  return s.length < 200 && /^\/(?![\/\\])[\w\-/.#?=&%]*$/.test(s) ? s : null
}
