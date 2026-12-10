export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  if (!origin && !referer) return true;
  if (!host) return false;

  try {
    const source = new URL(origin || referer || "");
    return source.host === host;
  } catch {
    return false;
  }
}
