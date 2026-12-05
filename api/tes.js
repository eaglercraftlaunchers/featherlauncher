// Vercel serverless function: /api/tes?page=N
// Fetches one page of the TopEaglerServers rankings and hands back its HTML with a CORS header,
// so the Servers page (on Vercel or GitHub Pages) can read live data. It only ever fetches
// topeaglerservers.com, and Vercel's edge cache keeps each page for 5 minutes.
module.exports = async (req, res) => {
  const page = Math.floor(Number((req.query && req.query.page) || 1));
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (!Number.isFinite(page) || page < 1 || page > 500){ res.statusCode = 400; return res.end("bad page"); }
  try {
    const r = await fetch(page > 1 ? `https://topeaglerservers.com/page/${page}` : "https://topeaglerservers.com/", {
      headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
                 "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" }
    });
    const html = await r.text();
    res.statusCode = r.ok ? 200 : 502;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    res.end(html);
  } catch (e) {
    res.statusCode = 502; res.end("couldn't reach topeaglerservers.com");
  }
};
