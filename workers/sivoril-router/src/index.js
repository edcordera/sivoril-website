const UPSTREAM_ORIGIN = "https://asios-tech.pages.dev";
const PRODUCTS = new Map([
  ["become", "https://asios-become.pages.dev"],
  ["faro", "https://asios-faro.pages.dev"],
]);
const HTML_PATHS = new Set([
  "/support.html",
  "/feedback.html",
]);

function upstreamPath(pathname) {
  if (HTML_PATHS.has(pathname)) return pathname.slice(0, -5);
  return pathname;
}

export default {
  async fetch(request) {
    const incomingUrl = new URL(request.url);

    const oldProduct = incomingUrl.hostname.split(".")[0];
    if (PRODUCTS.has(oldProduct) && incomingUrl.hostname === oldProduct + ".sivoril.com") {
      const target = new URL("https://sivoril.com");
      target.pathname = "/apps/" + oldProduct + (incomingUrl.pathname === "/" ? "" : incomingUrl.pathname);
      target.search = incomingUrl.search;
      return Response.redirect(target, 301);
    }

    if (incomingUrl.hostname === "www.sivoril.com" || incomingUrl.pathname === "/index.html") {
      const canonicalUrl = new URL("https://sivoril.com");
      canonicalUrl.pathname = incomingUrl.pathname === "/index.html" ? "/" : incomingUrl.pathname;
      canonicalUrl.search = incomingUrl.search;
      return Response.redirect(canonicalUrl, 308);
    }

    if (incomingUrl.pathname === "/privacy.html" || incomingUrl.pathname === "/terms.html") {
      const legalUrl = new URL("https://sivoril.com");
      legalUrl.pathname = "/apps/become" + incomingUrl.pathname.slice(0, -5);
      legalUrl.search = incomingUrl.search;
      return Response.redirect(legalUrl, 302);
    }

    if (incomingUrl.pathname === "/apps" || incomingUrl.pathname === "/apps/") {
      incomingUrl.pathname = "/";
      incomingUrl.hash = "products";
      return Response.redirect(incomingUrl, 302);
    }

    const [, section, slug] = incomingUrl.pathname.split("/");
    const isProduct = section === "apps";
    const origin = isProduct ? PRODUCTS.get(slug) : UPSTREAM_ORIGIN;
    if (!origin) return new Response("App not found", { status: 404 });

    const prefix = isProduct ? `/apps/${slug}` : "";
    if (isProduct && incomingUrl.pathname === prefix + "/") {
      incomingUrl.pathname = prefix;
      return Response.redirect(incomingUrl, 308);
    }
    const upstreamUrl = new URL(origin);
    upstreamUrl.pathname = isProduct
      ? incomingUrl.pathname.slice(prefix.length) || "/"
      : upstreamPath(incomingUrl.pathname);
    upstreamUrl.search = incomingUrl.search;

    const upstreamRequest = new Request(upstreamUrl, request);
    const upstreamResponse = await fetch(upstreamRequest, { redirect: "manual" });
    const headers = new Headers(upstreamResponse.headers);
    const location = headers.get("location");
    if (location) {
      const target = new URL(location, upstreamUrl);
      if (target.origin === origin) {
        incomingUrl.pathname = prefix + (target.pathname === "/" && isProduct ? "" : target.pathname);
        incomingUrl.search = target.search;
        incomingUrl.hash = target.hash;
        headers.set("location", incomingUrl.href);
      }
    }

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers,
    });
  },
};
