/**
 * Browsers send `Origin` on cross-site POSTs. Reject writes whose origin does
 * not match the host that served the page, so another site cannot post to the
 * local preview API. Requests without an Origin header (curl, scripts) pass.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host = request.headers.get("host");
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
