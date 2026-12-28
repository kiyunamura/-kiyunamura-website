// Canonical host redirect: kiyunamura.pages.dev / www.kiyunamura.com
//   -> https://kiyunamura.com (same path + query), 301.
//
// /api/* is never redirected: the Stripe webhook still posts to the
// pages.dev address until its endpoint is moved, and a 301 on a POST
// would break stock confirmation. Checkout/stock/release calls are
// same-origin relative fetches, so they keep working on either host.
//
// The redirect only fires once https://kiyunamura.com actually serves
// this site (checked with a cached HEAD request, fail-open). Until the
// custom domain is connected and active, pages.dev keeps serving the
// site normally instead of redirecting into a dead address.
const CANONICAL_HOST = "kiyunamura.com";
const REDIRECT_HOSTS = new Set(["kiyunamura.pages.dev", "www.kiyunamura.com"]);

let probe = { ok: false, until: 0 };

async function canonicalIsLive() {
  const now = Date.now();
  if (now < probe.until) return probe.ok;
  let ok = false;
  try {
    const res = await fetch(`https://${CANONICAL_HOST}/`, {
      method: "HEAD",
      redirect: "manual",
    });
    ok = res.status >= 200 && res.status < 400;
  } catch {
    ok = false;
  }
  probe = { ok, until: now + (ok ? 60_000 : 15_000) };
  return ok;
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (
    REDIRECT_HOSTS.has(url.hostname) &&
    !url.pathname.startsWith("/api/") &&
    (await canonicalIsLive())
  ) {
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
