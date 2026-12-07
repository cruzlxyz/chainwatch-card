import { ChainwatchCard } from "./chainwatch-card";

export { ChainwatchCard };

declare global {
  interface Window {
    customCards?: {
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      documentationURL?: string;
    }[];
  }
}

const CARD_TYPE = "chainwatch-card";

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === CARD_TYPE)) {
  window.customCards.push({
    type: CARD_TYPE,
    name: "Chainwatch",
    description: "Crypto and DeFi metrics: tiles, ranked lists and a 24h heatmap — TVL, fees, prices.",
    preview: true,
    documentationURL: "https://github.com/cruzlxyz/chainwatch-card",
  });
}

console.info(
  `%c CHAINWATCH %c https://github.com/cruzlxyz/chainwatch-card `,
  "color:#0a0a0a;background:#e8e8e8;padding:2px 4px;border-radius:4px 0 0 4px;font-weight:700",
  "color:#e8e8e8;background:#0a0a0a;padding:2px 4px;border-radius:0 4px 4px 0",
);

if (!customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, ChainwatchCard);
}
