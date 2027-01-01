export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Keep /paytroniq (and its assets) 100% public
    if (url.pathname === "/paytroniq" || url.pathname.startsWith("/paytroniq/")) {
      return env.ASSETS.fetch(request);
    }

    // Lock the root dashboard ("/") with HTTP Basic Auth
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const auth = request.headers.get("Authorization") || "";
      const expected = "Basic " + btoa(`admin:${env.HUB_PASS || ""}`);

      if (!env.HUB_PASS || auth !== expected) {
        return new Response("Authentication required", {
          status: 401,
          headers: {
            "WWW-Authenticate": 'Basic realm="Adalim Hub Dashboard", charset="UTF-8"',
            "Cache-Control": "no-store",
          },
        });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
