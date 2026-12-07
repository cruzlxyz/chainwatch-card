/**
 * Price layer for Chainwatch.
 *
 * Primary source : CoinGecko  — price, 24 h change, market cap, logo
 * Fallback       : CoinPaprika — same fields, generous free tier, no key
 *
 * Both need market cap (treemap area) and 24 h change (colour), which is why
 * DefiLlama is not used here: `coins.llama.fi` returns price only, and its
 * chart endpoint returns a single point for `span=1d`.
 *
 * Every successful response is cached twice: in memory (60 s) and in
 * localStorage (5 min) so a page reload or a second dashboard card does not
 * spend another request against the free tiers.
 */

export interface CoinRow {
  key: string;
  symbol: string;
  name: string;
  price: number;
  change: number | null;
  marketCap: number;
  logo?: string;
}

export interface CoinList {
  source: "CoinGecko" | "CoinPaprika";
  rows: CoinRow[];
  fetchedAt: number;
}

const MEM_TTL_MS = 60_000;
const STORE_TTL_MS = 5 * 60_000;
const STORE_KEY = "chainwatch:prices:v1";

const memory = new Map<string, { at: number; value: CoinList }>();

/* ------------------------------ storage ------------------------------ */

function readStore(key: string): { at: number; value: CoinList } | null {
  try {
    const raw = localStorage.getItem(`${STORE_KEY}:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; value: CoinList };
    if (!parsed?.at || Date.now() - parsed.at > STORE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStore(key: string, value: CoinList): void {
  try {
    localStorage.setItem(`${STORE_KEY}:${key}`, JSON.stringify({ at: Date.now(), value }));
  } catch {
    /* private mode or quota — cache is optional */
  }
}

/* ------------------------------ fetchers ----------------------------- */

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

interface GeckoMarket {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  price_change_percentage_24h?: number;
  image?: string;
}

async function fromCoinGecko(limit: number): Promise<CoinList> {
  const rows = await getJson<GeckoMarket[]>(
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc" +
      `&per_page=${limit}&page=1&price_change_percentage=24h&sparkline=false`,
  );
  return {
    source: "CoinGecko",
    fetchedAt: Date.now(),
    rows: rows.map((r) => ({
      key: r.id,
      symbol: r.symbol.toUpperCase(),
      name: r.name,
      price: r.current_price,
      change: typeof r.price_change_percentage_24h === "number" ? r.price_change_percentage_24h : null,
      marketCap: r.market_cap,
      logo: r.image,
    })),
  };
}

interface PaprikaTicker {
  id: string;
  name: string;
  symbol: string;
  rank: number;
  quotes: { USD?: { price?: number; market_cap?: number; percent_change_24h?: number } };
}

function paprikaRow(t: PaprikaTicker): CoinRow | null {
  const usd = t.quotes?.USD;
  if (!usd || typeof usd.price !== "number") return null;
  return {
    key: t.id,
    symbol: t.symbol.toUpperCase(),
    name: t.name,
    price: usd.price,
    change: typeof usd.percent_change_24h === "number" ? usd.percent_change_24h : null,
    marketCap: typeof usd.market_cap === "number" ? usd.market_cap : 0,
    logo: `https://static.coinpaprika.com/coin/${t.id}/logo.png`,
  };
}

async function fromCoinPaprika(limit: number): Promise<CoinList> {
  const raw = await getJson<PaprikaTicker[]>(`https://api.coinpaprika.com/v1/tickers?limit=${Math.min(limit, 250)}`);
  const rows = raw.map(paprikaRow).filter((r): r is CoinRow => r !== null);
  return { source: "CoinPaprika", fetchedAt: Date.now(), rows };
}

/* -------------------------------- API -------------------------------- */

/**
 * Top `limit` coins by market cap.
 * CoinGecko first; if it rate-limits or is unreachable, CoinPaprika takes over.
 */
export async function loadCoins(limit = 100): Promise<CoinList> {
  const requested = Number(limit);
  const capped = Math.min(Math.max(Number.isFinite(requested) ? Math.round(requested) : 50, 4), 250);
  const key = String(capped);

  const hot = memory.get(key);
  if (hot && Date.now() - hot.at < MEM_TTL_MS) return hot.value;

  const stored = readStore(key);
  if (stored) {
    memory.set(key, stored);
    return stored.value;
  }

  let value: CoinList;
  try {
    value = await fromCoinGecko(capped);
  } catch {
    value = await fromCoinPaprika(capped);
  }

  memory.set(key, { at: Date.now(), value });
  writeStore(key, value);
  return value;
}

/** Map a user-friendly ticker to a CoinGecko id. */
const COIN_IDS: Record<string, string> = {
  btc: "bitcoin",
  eth: "ethereum",
  sol: "solana",
  bnb: "binancecoin",
  xrp: "ripple",
  ada: "cardano",
  doge: "dogecoin",
  avax: "avalanche-2",
  link: "chainlink",
  dot: "polkadot",
  matic: "matic-network",
  ton: "the-open-network",
  trx: "tron",
  ltc: "litecoin",
  bch: "bitcoin-cash",
  near: "near",
  atom: "cosmos",
  uni: "uniswap",
  aave: "aave",
  sui: "sui",
  apt: "aptos",
  arb: "arbitrum",
  op: "optimism",
  inj: "injective-protocol",
  sei: "sei-network",
  pepe: "pepe",
  shib: "shiba-inu",
};

export function coinId(input: string): string {
  return COIN_IDS[input.toLowerCase()] ?? input.toLowerCase();
}

export interface CoinDetail {
  row: CoinRow;
  series: number[];
  source: string;
}

interface GeckoDetail extends GeckoMarket {
  sparkline_in_7d?: { price: number[] };
}

const detailMemory = new Map<string, { at: number; value: CoinDetail }>();

/** One coin plus a 7-day sparkline (sparkline only comes from CoinGecko). */
export async function loadCoin(input: string): Promise<CoinDetail> {
  const id = coinId(input);
  const hit = detailMemory.get(id);
  if (hit && Date.now() - hit.at < MEM_TTL_MS) return hit.value;

  try {
    const rows = await getJson<GeckoDetail[]>(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd" +
        `&ids=${encodeURIComponent(id)}&price_change_percentage=24h&sparkline=true`,
    );
    const r = rows?.[0];
    if (!r) throw new Error("not found");
    const value: CoinDetail = {
      source: "CoinGecko",
      series: r.sparkline_in_7d?.price ?? [],
      row: {
        key: r.id,
        symbol: r.symbol.toUpperCase(),
        name: r.name,
        price: r.current_price,
        change: typeof r.price_change_percentage_24h === "number" ? r.price_change_percentage_24h : null,
        marketCap: r.market_cap,
        logo: r.image,
      },
    };
    detailMemory.set(id, { at: Date.now(), value });
    return value;
  } catch {
    // Fallback: find the coin in the Paprika top list (no sparkline).
    const list = await fromCoinPaprika(250);
    const ticker = input.toUpperCase();
    const row =
      list.rows.find((r) => r.symbol === ticker) ??
      list.rows.find((r) => r.key === id || r.name.toLowerCase() === input.toLowerCase());
    if (!row) throw new Error(`No price for "${input}" from CoinGecko or CoinPaprika`);
    const value: CoinDetail = { row, series: [], source: "CoinPaprika" };
    detailMemory.set(id, { at: Date.now(), value });
    return value;
  }
}
