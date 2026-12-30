const cheerio = require("cheerio");
const { PAKISTAN_CITIES } = require("../utils/constants/cities");

const AMIS_BASE_URL = "http://www.amis.pk/ViewPrices.aspx";
const AMIS_SOURCE = "AMIS Punjab (amis.pk)";
const RATE_UNIT = "40kg";
const KG_TO_MAUND = 0.4;
const CACHE_TTL_MS = 30 * 60 * 1000;
const RETRY_BACKOFF_MS = 2 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15000;

const AMIS_COMMODITIES = {
  wheat: { id: 1, name: "Wheat" },
  cotton: { id: 49, name: "Seed Cotton (Phutti)" },
  basmatiRice: { id: 3, name: "Rice Basmati Super (New)" },
  riceIrri: { id: 4, name: "Rice (IRRI)" },
  maize: { id: 17, name: "Maize" },
  sugarcane: { id: 125, name: "Sugarcane" },
  potato: { id: 21, name: "Potato Fresh" },
  onion: { id: 23, name: "Onion" },
  tomato: { id: 26, name: "Tomato" },
  gram: { id: 8, name: "Gram White Bareek" },
  mustard: { id: 122, name: "Mustard Seed" },
  sunflower: { id: 116, name: "Sunflower" },
};

const ALLOWED_CROPS = Object.keys(AMIS_COMMODITIES);

const normalizeName = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const CITY_LOOKUP = new Map(
  PAKISTAN_CITIES.map((city, index) => [normalizeName(city), { city, index }])
);

const matchCity = (marketName) => CITY_LOOKUP.get(normalizeName(marketName)) || null;

let cache = null;
let pendingRequest = null;
let retryAfter = 0;

const parsePrice = (value) => {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/,/g, "").trim();
  if (!cleaned || cleaned === "-") return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
};

const toMaundPrice = (per100kg) => {
  if (per100kg === null || per100kg === undefined) return null;
  return Math.round(per100kg * KG_TO_MAUND);
};

const parseAmisDate = (html) => {
  const match = html.match(/Dated:\s*(\d{2})-(\d{2})-(\d{4})/);
  if (!match) return null;

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
};

const parseCommodityPage = (html, cropId) => {
  const $ = cheerio.load(html);
  const asOf = parseAmisDate(html);
  const markets = [];

  $("td a[href*='searchType=1']").each((index, anchor) => {
    const row = $(anchor).closest("tr");
    const cells = row
      .find("td")
      .map((cellIndex, cell) => $(cell).text().replace(/\s+/g, " ").trim())
      .get();

    if (cells.length < 6) return;

    markets.push({
      market: $(anchor).text().trim(),
      min: parsePrice(cells[2]),
      max: parsePrice(cells[3]),
      fqp: parsePrice(cells[4]),
      quantity: parsePrice(cells[5]),
    });
  });

  return { cropId, asOf, markets };
};

const summarizeCommodity = ({ cropId, asOf, markets }) => {
  const traded = markets.filter((market) => market.fqp !== null);

  if (!traded.length) return null;

  const averagePer100kg =
    traded.reduce((total, market) => total + market.fqp, 0) / traded.length;

  const cityTotals = new Map();

  traded.forEach((market) => {
    const match = matchCity(market.market);

    if (!match) return;

    const entry = cityTotals.get(match.city) || {
      city: match.city,
      index: match.index,
      priceTotal: 0,
      priceCount: 0,
      min: null,
      max: null,
      quantity: 0,
    };

    entry.priceTotal += market.fqp;
    entry.priceCount += 1;
    entry.quantity += market.quantity || 0;

    if (market.min !== null) {
      entry.min =
        entry.min === null ? market.min : Math.min(entry.min, market.min);
    }

    if (market.max !== null) {
      entry.max =
        entry.max === null ? market.max : Math.max(entry.max, market.max);
    }

    cityTotals.set(match.city, entry);
  });

  const cities = Array.from(cityTotals.values())
    .map((entry) => ({
      city: entry.city,
      price: toMaundPrice(entry.priceTotal / entry.priceCount),
      min: toMaundPrice(entry.min),
      max: toMaundPrice(entry.max),
      quantity: entry.quantity,
      index: entry.index,
    }))
    .filter((entry) => entry.price !== null)
    .sort((first, second) => first.index - second.index)
    .map(({ index, ...entry }) => entry);

  const minValues = traded
    .map((market) => market.min)
    .filter((value) => value !== null);
  const maxValues = traded
    .map((market) => market.max)
    .filter((value) => value !== null);

  return {
    id: cropId,
    name: AMIS_COMMODITIES[cropId].name,
    unit: RATE_UNIT,
    price: toMaundPrice(averagePer100kg),
    min: minValues.length ? toMaundPrice(Math.min(...minValues)) : null,
    max: maxValues.length ? toMaundPrice(Math.max(...maxValues)) : null,
    lastUpdated: asOf,
    cities,
    markets: traded.map((market) => ({
      name: market.market,
      min: toMaundPrice(market.min),
      max: toMaundPrice(market.max),
      price: toMaundPrice(market.fqp),
      quantity: market.quantity,
    })),
  };
};

const fetchCommodityRates = async (cropId) => {
  const commodity = AMIS_COMMODITIES[cropId];

  if (!commodity) {
    throw new Error(`Unsupported crop: ${cropId}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `${AMIS_BASE_URL}?searchType=0&commodityId=${commodity.id}`;
    const amisResponse = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!amisResponse.ok) {
      throw new Error(`AMIS responded with status ${amisResponse.status}`);
    }

    const html = await amisResponse.text();

    return parseCommodityPage(html, cropId);
  } finally {
    clearTimeout(timeout);
  }
};

const fetchAllRates = async () => {
  const results = await Promise.allSettled(
    ALLOWED_CROPS.map((cropId) => fetchCommodityRates(cropId))
  );

  const crops = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => summarizeCommodity(result.value))
    .filter(Boolean);

  if (!crops.length) {
    throw new Error("AMIS did not return any usable rates");
  }

  const asOf = crops.reduce(
    (latest, crop) => (!latest || crop.lastUpdated > latest ? crop.lastUpdated : latest),
    null
  );

  const availableCities = new Set(
    crops.flatMap((crop) => crop.cities.map((entry) => entry.city))
  );

  return {
    source: AMIS_SOURCE,
    unit: RATE_UNIT,
    asOf,
    cities: PAKISTAN_CITIES.filter((city) => availableCities.has(city)),
    crops,
  };
};

const getLiveMandiRates = async ({ force = false, allowStale = true } = {}) => {
  if (!force && retryAfter > Date.now()) {
    if (cache) return cache.data;
    throw new Error("AMIS is temporarily unavailable");
  }

  if (!force && cache && cache.expiresAt > Date.now()) {
    return cache.data;
  }

  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = (async () => {
    try {
      const data = await fetchAllRates();
      cache = { data, expiresAt: Date.now() + CACHE_TTL_MS };
      retryAfter = 0;
      return data;
    } catch (error) {
      retryAfter = Date.now() + RETRY_BACKOFF_MS;

      if (allowStale && cache) {
        return cache.data;
      }

      throw error;
    } finally {
      pendingRequest = null;
    }
  })();

  return pendingRequest;
};

module.exports = {
  AMIS_COMMODITIES,
  ALLOWED_CROPS,
  RATE_UNIT,
  getLiveMandiRates,
};
