# Chainwatch

Crypto prices on your Home Assistant dashboard — a full-page **heatmap**, a **ranked list**, or a single-coin **tile**.

One data source, one request: [CoinGecko](https://www.coingecko.com). No API key, no account, no backend.

![Chainwatch heatmap](assets/screenshot.png)

## Install

### HACS (recommended)

1. Open **HACS → Frontend**
2. Search for **Chainwatch**
3. Install, then reload your browser
4. Add the card to a dashboard

### Manual

1. Download `chainwatch-card.js` from the [latest release](../../releases/latest)
2. Copy it to `config/www/chainwatch-card.js`
3. Add the resource:

   ```yaml
   url: /local/chainwatch-card.js
   type: module
   ```

## Layouts

| `layout` | Looks like | Notes |
| --- | --- | --- |
| `heatmap` (default) | treemap of the top 100 coins: area = market cap, colour = 24 h change | best full-width / panel view |
| `list` | ranked rows: rank, logo, name, ticker, price, 24 h % | compact sidebar card |
| `tile` | one coin: big price, 24 h pill, 7-day sparkline | needs `id` |

### Heatmap (full page)

```yaml
type: custom:chainwatch-card
layout: heatmap
limit: 50
height: calc(100vh - 120px)
```

Green tiles gained, red tiles lost, grey tiles are flat (< 0.25 %). Tile area uses **√market cap**, so BTC stays the biggest tile at ~14 % instead of swallowing half the map — all 100 coins remain readable. Tiles carry a logo and ticker; bigger ones add price and the 24 h change.

### Ranked list

```yaml
type: custom:chainwatch-card
layout: list
limit: 100      # how many coins to fetch and render
height: 320px   # box height — anything past this scrolls
title: Top 100 coins
```

`limit` and `height` are independent: `limit` decides how many rows exist, `height` decides how many are visible before the list starts scrolling.

### Single coin

```yaml
type: custom:chainwatch-card
layout: tile
id: btc
```

`id` accepts a ticker (`btc`, `eth`, `sol`, `bnb`, `xrp`, `ada`, `doge`, `avax`, `link`, `dot`, `ton`, `trx`, `ltc`, `bch`, `near`, `atom`, `uni`, `aave`, `sui`, `apt`, `arb`, `op`, `inj`, `sei`, `pepe`, `shib`) or any [CoinGecko id](https://api.coingecko.com/api/v3/coins/list).

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `layout` | `heatmap` | `heatmap`, `list` or `tile` |
| `limit` | `50` / `10` | Tiles (heatmap) or rows (list) |
| `id` | — | Coin ticker / CoinGecko id (required for `tile`) |
| `title` | auto | Header text |
| `height` | aspect ratio | Heatmap height, or max row height for the list (scrolling kicks in), e.g. `520px` or `calc(100vh - 120px)` |
| `scale` | `0.5` | Area exponent. `0.5` = √market cap (BTC ≈ 14 %, every coin readable); `1` = true market cap (BTC ≈ 54 %, small coins become slivers) |
| `minShare` | `0` | Smallest tile share shown (0.002 = 0.2 % of the map). Use it to drop the smallest coins entirely |
| `refresh` | `15` | Minutes between refreshes |

## Performance and rate limits

- **One request** fills the whole card.
- Sources: **CoinGecko** (price, 24 h change, market cap, logo), with **CoinPaprika** as an automatic fallback when CoinGecko rate-limits. Paprika fills the same fields, including logos (`static.coinpaprika.com`), so the heatmap keeps working.
- DefiLlama is not used: `coins.llama.fi` returns a price only (no market cap, no 24 h change), and its chart endpoint returns a single point for `span=1d` — not enough to size or colour tiles.
- Results are cached 60 s in memory and **5 min in localStorage**, so reloading the dashboard does not spend another request.
- The 7-day sparkline in the `tile` layout comes from CoinGecko only; when the fallback serves the data the price and 24 h change still render, the chart is simply omitted.
- Bundle is ~43 kB (13 kB gzipped), no chart library.

## Development

```bash
npm install
npm run dev        # http://localhost:5173/demo/  and  /demo/dashboard.html
npm run build      # -> chainwatch-card.js
```

`demo/dashboard.html` is the full-page heatmap; `demo/index.html` shows all three layouts; `demo/built.html` smoke-tests the built bundle.

## License

MIT
