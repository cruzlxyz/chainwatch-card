import { LitElement, css, html, nothing, svg } from "lit";
import { loadCoin, loadCoins, type CoinList, type CoinRow } from "./api";
import { formatAgo, formatChange, formatUsd, formatUsdCompact } from "./format";
import { squarify, TREE_H, TREE_W } from "./treemap";

export type Layout = "heatmap" | "list" | "tile";

export interface ChainwatchConfig {
  type: string;
  /** heatmap (default) | list | tile */
  layout?: Layout;
  /** tile: coin ticker or CoinGecko id (btc, ethereum …) */
  id?: string;
  title?: string;
  /** Refresh interval in minutes (default 15). */
  refresh?: number;
  /** Heatmap tiles / list rows (default 50 / 10). */
  limit?: number;
  /** Optional height for the heatmap, e.g. "520px" or "70vh". */
  height?: string;
  /** Minimum tile share (fraction) to appear on the heatmap. Default 0 (show all). */
  minShare?: number;
  /**
   * Weight exponent for tile area. 1 = true market cap (BTC then takes ~54 %),
   * 0.5 = square root (BTC ~14 %, every coin stays readable). Default 0.5.
   */
  scale?: number;
}

const DEFAULT_REFRESH_MIN = 15;
const SPARK_W = 320;
const SPARK_H = 56;

/** Sparkline with a soft area fill. */
function sparkline(values: number[]) {
  const path = buildPath(values);
  if (!path) return nothing;
  const id = `cw-${Math.random().toString(36).slice(2, 8)}`;
  const stroke = "var(--cw-line)";
  return svg`
    <svg class="spark" viewBox="0 0 ${SPARK_W} ${SPARK_H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id=${`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color=${stroke} stop-opacity="0.16"></stop>
          <stop offset="100%" stop-color=${stroke} stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path d=${`${path} L ${SPARK_W} ${SPARK_H} L 0 ${SPARK_H} Z`} fill=${`url(#${id}-fill)`}></path>
      <path d=${path} fill="none" stroke=${stroke} stroke-width="1.8"
            stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>
    </svg>
  `;
}

function buildPath(values: number[]): string | null {
  const points = values.filter((n) => Number.isFinite(n));
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = 7;
  const h = SPARK_H - pad * 2;
  const step = SPARK_W / (points.length - 1);
  return points
    .map((v, i) => {
      const x = i * step;
      const y = pad + h - ((v - min) / span) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

/** Heat level 0…1 from a 24 h change. */
function heat(change: number | null): number {
  if (change === null || !Number.isFinite(change)) return 0;
  return Math.min(1, Math.abs(change) / 10);
}

export class ChainwatchCard extends LitElement {
  static properties = {
    _coins: { state: true },
    _detail: { state: true },
    _error: { state: true },
    _loading: { state: true },
  };

  declare _coins?: CoinList;
  declare _detail?: { row: CoinRow; series: number[]; source: string };
  declare _error?: string;
  declare _loading: boolean;

  private _config?: ChainwatchConfig;
  private _timer?: number;
  private _fetchedAt = 0;
  /** Coin keys whose logo failed to load — rendered as a letter badge instead. */
  private _brokenLogos = new Set<string>();

  constructor() {
    super();
    this._loading = true;
  }

  /** Home Assistant injects `hass`; this card only reads the public CoinGecko API. */
  set hass(_hass: unknown) {
    /* no-op */
  }

  setConfig(config: ChainwatchConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    const layout = (config.layout ?? "heatmap") as Layout;
    if (!["heatmap", "list", "tile"].includes(layout)) {
      throw new Error("`layout` must be one of: heatmap, list, tile");
    }
    if (layout === "tile" && !config.id) throw new Error("`layout: tile` requires an `id` (e.g. btc)");
    this._config = { ...config, layout };
    this._coins = undefined;
    this._detail = undefined;
    this._brokenLogos.clear();
    this._startTimer();
    void this._refresh();
  }

  getCardSize(): number {
    switch (this._config?.layout ?? "heatmap") {
      case "heatmap":
        return 8;
      case "list":
        return Math.max(3, Math.min(10, Math.ceil((this._config?.limit ?? 10) / 2)));
      default:
        return 2;
    }
  }

  static getStubConfig(): ChainwatchConfig {
    return { type: "custom:chainwatch-card", layout: "heatmap", limit: 50 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._startTimer();
  }

  disconnectedCallback(): void {
    this._stopTimer();
    super.disconnectedCallback();
  }

  private _startTimer(): void {
    this._stopTimer();
    if (!this._config) return;
    const minutes = Math.max(1, Number(this._config.refresh) || DEFAULT_REFRESH_MIN);
    this._timer = window.setInterval(() => void this._refresh(), minutes * 60_000);
  }

  private _stopTimer(): void {
    if (this._timer !== undefined) {
      window.clearInterval(this._timer);
      this._timer = undefined;
    }
  }

  private async _refresh(): Promise<void> {
    const config = this._config;
    if (!config) return;
    try {
      this._loading = true;
      this._error = undefined;
      if (config.layout === "tile") {
        this._detail = await loadCoin(config.id!);
      } else {
        this._coins = await loadCoins(config.limit ?? (config.layout === "list" ? 10 : 50));
      }
      this._fetchedAt = Date.now();
    } catch (err) {
      this._error = err instanceof Error ? err.message : String(err);
    } finally {
      this._loading = false;
    }
  }

  render() {
    if (!this._config) return nothing;
    const layout = this._config.layout ?? "heatmap";
    const body = this._error
      ? html`<div class="wrap error">
          <div class="value small">Cannot load prices</div>
          <p>${this._error}</p>
          <button @click=${() => this._refresh()}>Retry</button>
        </div>`
      : layout === "tile"
        ? this._renderTile()
        : layout === "list"
          ? this._renderList()
          : this._renderHeatmap();

    return html`<ha-card>${body}</ha-card>`;
  }

  /* ---------------------------- heatmap --------------------------- */

  private _renderHeatmap() {
    const coins = this._coins;
    const height = this._safeHeight(this._config?.height);
    const style = height ? `height:${height}` : "";
    const shown = coins ? this._heatmapRows(coins).length : 0;
    return html`
      <div class="wrap">
        <div class="topbar">
          <span class="title">${this._config?.title ?? "Crypto · 24 h"}</span>
          <span class="stamp"
            >${coins
              ? `${shown} of ${coins.rows.length} coins · ${coins.source} · ${formatAgo(this._fetchedAt)}`
              : ""}</span
          >
        </div>
        ${coins
          ? html`<div class="tiles" style=${style}>${this._renderTiles(coins)}</div>`
          : this._loading
            ? html`<div class="tiles skeleton-block" style=${style}></div>`
            : nothing}
        <div class="legend">
          <span class="neg">−10%</span>
          <span class="bar"></span>
          <span class="pos">+10%</span>
          <span class="note">area ∝ √market cap</span>
        </div>
      </div>
    `;
  }

  /** Only plain CSS lengths reach the style attribute (no `;` or `url(`). */
  private _safeHeight(value?: string): string | undefined {
    if (!value) return undefined;
    const trimmed = value.trim();
    return /^(calc\([-\w\s.%()/*+]+\)|[\d.]+(px|%|vh|vw|rem|em))$/.test(trimmed) ? trimmed : undefined;
  }

  /**
   * Coins that get a tile at all. Anything under `minShare` (default 0.2 %) is
   * dropped instead of being drawn as an anonymous colour block — a tile too
   * small to carry a logo or a ticker is just noise on the map.
   */
  private _heatmapRows(coins: CoinList) {
    // Area uses market cap **raised to `scale`** (default √). Raw market cap
    // lets BTC eat 54 % of the map and squeezes everything else into slivers;
    // the square root keeps the ranking but gives every coin a readable tile.
    const rawScale = Number(this._config?.scale ?? 0.5);
    const scale = Number.isFinite(rawScale) ? Math.min(Math.max(rawScale, 0.1), 1) : 0.5;
    const weights = coins.rows.map((r) => {
      const base = r.marketCap > 0 ? r.marketCap : r.price;
      return Number.isFinite(base) && base > 0 ? Math.pow(base, scale) : 0;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    const rawMin = Number(this._config?.minShare ?? 0);
    const minShare = Number.isFinite(rawMin) ? Math.max(rawMin, 0) : 0;
    const withShare = coins.rows
      .map((coin, i) => ({
        coin,
        rank: i + 1,
        weight: weights[i],
        share: total > 0 ? weights[i] / total : 1,
      }))
      .filter((row) => row.share >= minShare);
    if (withShare.length >= 4) return withShare;
    // Never render an empty map: fall back to the ten biggest coins.
    return coins.rows.slice(0, 10).map((coin, i) => ({
      coin,
      rank: i + 1,
      weight: coin.marketCap > 0 ? coin.marketCap : coin.price,
      share: 1 / Math.max(coins.rows.slice(0, 10).length, 1),
    }));
  }

  private _renderTiles(coins: CoinList) {
    const rows = this._heatmapRows(coins);
    const byKey = new Map(rows.map((r) => [r.coin.key, r]));
    const items = rows.map((r) => ({ key: r.coin.key, value: r.weight }));
    const rects = squarify(items, TREE_W, TREE_H);
    return rects.map((rect) => {
      const entry = byKey.get(rect.key);
      if (!entry) return nothing;
      const { coin } = entry;
      const up = (coin.change ?? 0) >= 0;
      const flat = coin.change === null || Math.abs(coin.change) < 0.25;
      // Every rendered tile cleared `minShare`, so it can carry a logo and a
      // ticker; price and the 24 h figure only go on the bigger ones.
      // With sqrt weights the smallest of the top 50 is still ~95×95 px, so
      // every tile gets logo + ticker + price + 24 h. Only the type scale
      // changes, in four steps, so nothing overflows.
      const share = rect.share;
      const tier = share > 0.05 ? "t-xl" : share > 0.02 ? "t-l" : share > 0.008 ? "t-m" : "t-s";
      const broken = this._brokenLogos.has(coin.key);
      const showLogo = !!coin.logo && !broken;
      const showLetter = !showLogo;
      return html`<div
        class="tile ${flat ? "flat" : up ? "pos" : "neg"}"
        style=${`left:${(rect.x / TREE_W) * 100}%;top:${(rect.y / TREE_H) * 100}%;width:${(rect.w / TREE_W) *
          100}%;height:${(rect.h / TREE_H) * 100}%;--heat:${heat(coin.change)}`}
        title=${`${coin.name} · ${formatUsd(coin.price)} · ${formatChange(coin.change)}`}
      >
        <div class="tile-in ${tier}">
          ${showLogo
            ? html`<img
                class="tlogo"
                src=${coin.logo}
                alt=""
                loading="lazy"
                @error=${() => {
                  this._brokenLogos.add(coin.key);
                  this.requestUpdate();
                }}
              />`
            : showLetter
              ? html`<span class="tletter">${coin.symbol.slice(0, 3)}</span>`
              : nothing}
          <span class="tsym">${coin.symbol}</span>
          <span class="tprice">${formatUsdCompact(coin.price)}</span>
          <span class="tchg">${formatChange(coin.change, 2)}</span>
        </div>
      </div>`;
    });
  }

  /* ----------------------------- list ----------------------------- */

  private _renderList() {
    const coins = this._coins;
    return html`
      <div class="wrap">
        <div class="topbar">
          <span class="title">${this._config?.title ?? "Top coins"}</span>
          <span class="stamp">${coins ? `${coins.source} · ${formatAgo(this._fetchedAt)}` : ""}</span>
        </div>
        ${coins
          ? html`<div class="rows" style=${this._safeHeight(this._config?.height) ? `max-height:${this._safeHeight(this._config?.height)}` : ""}>
              ${coins.rows.map((c, i) => this._renderRow(c, i + 1))}
            </div>`
          : this._loading
            ? html`<div class="value skeleton">— — —</div>`
            : nothing}
      </div>
    `;
  }

  private _renderRow(coin: CoinRow, rank: number) {
    const up = (coin.change ?? 0) >= 0;
    return html`
      <div class="r">
        <span class="rank">${rank}</span>
        ${coin.logo ? html`<img class="rlogo" src=${coin.logo} alt="" loading="lazy" />` : nothing}
        <span class="rname">
          <span class="rn">${coin.name}</span>
          <span class="rs">${coin.symbol}</span>
        </span>
        <span class="rval">${formatUsd(coin.price)}</span>
        <span class="rchg ${up ? "pos" : "neg"}">${formatChange(coin.change, 1)}</span>
      </div>
    `;
  }

  /* ----------------------------- tile ----------------------------- */

  private _renderTile() {
    const detail = this._detail;
    const row = detail?.row;
    const up = (row?.change ?? 0) >= 0;
    const series = detail?.series ?? [];
    return html`
      <div class="wrap">
        <div class="topbar">
          <span class="who">
            ${row?.logo ? html`<img class="logo" src=${row.logo} alt="" />` : nothing}
            <span class="title">${row?.name ?? this._config?.id}</span>
          </span>
          <span class="stamp">${row?.symbol ?? ""}</span>
        </div>
        <div class="value">${row ? formatUsd(row.price) : this._loading ? "— — —" : "—"}</div>
        ${row
          ? html`<div class="row">
              <span class="pill ${up ? "up" : "down"}">${up ? "▲" : "▼"} ${formatChange(row.change)}</span>
              <span class="sub">24 h · ${detail?.source ?? "CoinGecko"}</span>
            </div>`
          : nothing}
        ${series.length > 1 ? html`<div class="chart">${sparkline(series)}</div>` : nothing}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      --cw-up: var(--success-color, #34d399);
      --cw-down: var(--error-color, #f87171);
      --cw-line: var(--primary-color, var(--accent-color, #7aa2f7));
    }
    ha-card {
      box-sizing: border-box;
      overflow: hidden;
      padding: 0;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      color: var(--primary-text-color, #212121);
      border-radius: inherit;
    }
    .wrap {
      box-sizing: border-box;
      width: 100%;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }
    .who {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .stamp {
      font-size: 10px;
      letter-spacing: 0.02em;
      color: var(--secondary-text-color, #727272);
      white-space: nowrap;
      flex: 0 0 auto;
    }
    .logo {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      object-fit: contain;
    }
    /* heatmap */
    .tiles {
      position: relative;
      width: 100%;
      aspect-ratio: ${TREE_W} / ${TREE_H};
      min-height: 240px;
      border-radius: 8px;
      overflow: hidden;
    }
    .tile {
      position: absolute;
      padding: 1px;
      box-sizing: border-box;
    }
    .tile-in {
      width: 100%;
      height: 100%;
      border-radius: 3px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      overflow: hidden;
      color: #fff;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
      transition: filter 120ms ease;
    }
    .tile:hover .tile-in {
      filter: brightness(1.15);
    }
    .tile.pos .tile-in {
      background: #2f6b4f;
      background: color-mix(in srgb, var(--cw-up) calc(34% + var(--heat) * 58%), #171a21);
    }
    .tile.neg .tile-in {
      background: #6b3434;
      background: color-mix(in srgb, var(--cw-down) calc(34% + var(--heat) * 58%), #171a21);
    }
    .tile.flat .tile-in {
      background: #333944;
    }
    .tile-in {
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    }
    .tlogo {
      width: clamp(8px, 26%, 30px);
      height: auto;
      max-height: 38%;
      object-fit: contain;
      border-radius: 50%;
    }
    .tletter {
      font-size: clamp(7px, 0.75vw, 11px);
      font-weight: 800;
      letter-spacing: 0.02em;
      line-height: 1;
      opacity: 0.92;
      max-width: 96%;
      overflow: hidden;
      white-space: nowrap;
    }
    /* Four type scales — the tile size decides which one applies. */
    .tile-in.t-xl .tlogo {
      width: clamp(26px, 30%, 96px);
      max-height: 42%;
    }
    .tile-in.t-xl .tsym {
      font-size: clamp(16px, 1.9vw, 30px);
    }
    .tile-in.t-xl .tprice {
      font-size: clamp(14px, 1.6vw, 24px);
    }
    .tile-in.t-xl .tchg {
      font-size: clamp(13px, 1.4vw, 20px);
    }
    .tile-in.t-xl .tletter {
      font-size: clamp(16px, 1.8vw, 28px);
    }
    .tile-in.t-l .tlogo {
      width: clamp(18px, 26%, 56px);
      max-height: 40%;
    }
    .tile-in.t-l .tsym {
      font-size: clamp(12px, 1.2vw, 18px);
    }
    .tile-in.t-l .tprice {
      font-size: clamp(11px, 1.05vw, 16px);
    }
    .tile-in.t-l .tchg {
      font-size: clamp(10px, 0.95vw, 14px);
    }
    .tile-in.t-m .tlogo {
      width: clamp(14px, 24%, 34px);
      max-height: 36%;
    }
    .tile-in.t-m .tsym {
      font-size: clamp(10px, 0.85vw, 14px);
    }
    .tile-in.t-m .tprice {
      font-size: clamp(9px, 0.78vw, 13px);
    }
    .tile-in.t-m .tchg {
      font-size: clamp(8px, 0.72vw, 12px);
    }
    .tile-in.t-s .tlogo {
      width: clamp(12px, 24%, 26px);
      max-height: 34%;
    }
    .tile-in.t-s .tsym {
      font-size: clamp(9px, 0.72vw, 12px);
    }
    .tile-in.t-s .tprice {
      font-size: clamp(8px, 0.66vw, 11px);
    }
    .tile-in.t-s .tchg {
      font-size: clamp(8px, 0.6vw, 10px);
    }
    .tchg {
      font-size: clamp(8px, 0.9vw, 12px);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      opacity: 0.85;
      line-height: 1.1;
    }
    .tsym {
      font-size: clamp(8px, 0.92vw, 12px);
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.1;
      max-width: 96%;
      overflow: hidden;
      white-space: nowrap;
    }
    .tprice {
      font-size: clamp(8px, 0.9vw, 12px);
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      opacity: 0.92;
      line-height: 1.1;
    }
    .legend {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      color: var(--secondary-text-color, #727272);
    }
    .legend .bar {
      flex: 0 0 80px;
      height: 6px;
      border-radius: 3px;
      background: linear-gradient(90deg, #b91c1c, #4b5563 50%, #15803d);
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--cw-down) 80%, #232833),
        color-mix(in srgb, var(--cw-down) 25%, #232833) 45%,
        color-mix(in srgb, var(--cw-up) 25%, #232833) 55%,
        color-mix(in srgb, var(--cw-up) 80%, #232833)
      );
    }
    .legend .note {
      margin-left: auto;
      opacity: 0.75;
    }
    .skeleton-block {
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.05));
    }
    /* list */
    .rows {
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: var(--divider-color, rgba(0, 0, 0, 0.2)) transparent;
      overscroll-behavior: contain;
    }
    .rows::-webkit-scrollbar {
      width: 8px;
    }
    .rows::-webkit-scrollbar-thumb {
      border-radius: 4px;
      background: var(--divider-color, rgba(0, 0, 0, 0.2));
    }
    .r {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
      min-width: 0;
    }
    .r:last-child {
      border-bottom: 0;
    }
    .rank {
      flex: 0 0 14px;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color, #727272);
      opacity: 0.7;
    }
    .rlogo {
      width: 20px;
      height: 20px;
      flex: 0 0 auto;
      border-radius: 50%;
      object-fit: contain;
    }
    .rname {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }
    .rn {
      font-size: 13px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .rs {
      font-size: 10px;
      color: var(--secondary-text-color, #727272);
    }
    .rval {
      flex: 0 0 auto;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .rchg {
      flex: 0 0 52px;
      text-align: right;
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .pos {
      color: var(--cw-up);
    }
    .neg {
      color: var(--cw-down);
    }
    /* tile */
    .value {
      font-size: 36px;
      line-height: 1.05;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    .value.small {
      font-size: 16px;
    }
    .value.skeleton {
      color: var(--disabled-text-color, #bdbdbd);
      letter-spacing: 0.08em;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: -2px;
    }
    .pill {
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      padding: 3px 7px;
      border-radius: 6px;
    }
    .pill.up {
      color: var(--cw-up);
      background: color-mix(in srgb, var(--cw-up) 15%, transparent);
    }
    .pill.down {
      color: var(--cw-down);
      background: color-mix(in srgb, var(--cw-down) 15%, transparent);
    }
    .sub {
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
    }
    .chart {
      margin: 2px -14px -8px;
      height: 48px;
      line-height: 0;
    }
    .chart svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .error p {
      margin: 2px 0 8px;
      font-size: 12px;
      color: var(--secondary-text-color, #727272);
      word-break: break-word;
    }
    .error button {
      font: inherit;
      font-size: 12px;
      padding: 5px 11px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
  `;
}

if (!customElements.get("chainwatch-card")) {
  customElements.define("chainwatch-card", ChainwatchCard);
}
