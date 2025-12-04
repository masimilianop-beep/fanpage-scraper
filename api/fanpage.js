import fetch from "node-fetch";
import cheerio from "cheerio";

export default async function handler(req, res) {
  try {

    const { city = "milano" } = req.query;

    const urls = {
      milano: "https://www.fanpage.it/milano/trasporti/",
      roma:   "https://www.fanpage.it/roma/trasporti/",
      napoli: "https://www.fanpage.it/napoli/trasporti/"
    };

    const url = urls[city] || urls.milano;

    const response = await fetch(url);
    const html = await response.text();

    const $ = cheerio.load(html);

    const items = [];

    $("article.fpcard").each((i, el) => {
      if (items.length >= 10) return;

      const title = $(el).find("h2.fpcard__title").text().trim();
      const link = $(el).find("a.fpcard__link").attr("href");

      if (title && link) {
        items.push({ title, link });
      }
    });

    res.status(200).json({
      city,
      count: items.length,
      items
    });

  } catch (error) {
    res.status(500).json({ error: error.toString() });
  }
}
