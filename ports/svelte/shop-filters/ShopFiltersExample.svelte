<script lang="ts">
  import { type Filters } from "./shop-filters";
  import { bind } from "./rich";
  import ShopFilters from "./ShopFilters.svelte";
  import "./shop-filters.css";

  /* From here on it is a sample: an invented shop, with drawn clothes and made-up prices. */
  type Garment = {
    id: number;
    name: string;
    kind: "T-shirts" | "Shirts" | "Knitwear" | "Trousers";
    price: number;
    colours: string[];
    sizes: string[];
    stock: boolean;
  };
  const COLOURS: Record<string, string> = {
    Ecru: "#e6dfcd",
    Camel: "#b4874f",
    Rust: "#a24f2c",
    Oxblood: "#5e2026",
    Forest: "#2f4b3b",
    Olive: "#6d6c42",
    Chambray: "#8ba1b5",
    Indigo: "#2a3b5e",
    Charcoal: "#37393d",
  };
  const TOPS = ["S", "M", "L", "XL"],
    WAISTS = ["30", "32", "34", "36"];
  const piece = (id: number, name: string, kind: Garment["kind"], price: number, colours: string, sizes: string[], stock = true): Garment => ({
    id,
    name,
    kind,
    price,
    colours: colours.split(" "),
    sizes,
    stock,
  });
  const CLOTHES = [
    piece(1, "Heavy oxford shirt", "Shirts", 88, "Ecru Chambray Forest", TOPS),
    piece(2, "Lambswool crew", "Knitwear", 124, "Oxblood Camel Forest", TOPS),
    piece(3, "Pocket tee", "T-shirts", 38, "Ecru Charcoal Rust", TOPS),
    piece(4, "Pleated cord trouser", "Trousers", 135, "Olive Camel", WAISTS),
    piece(5, "Brushed work shirt", "Shirts", 96, "Rust Indigo", ["M", "L"]),
    piece(6, "Fisherman jumper", "Knitwear", 188, "Ecru Indigo", ["S", "M", "L"]),
    piece(7, "Boxy tee", "T-shirts", 34, "Forest Ecru", ["S", "M"]),
    piece(8, "Straight chino", "Trousers", 92, "Camel Charcoal Olive", WAISTS),
    piece(9, "Band collar shirt", "Shirts", 84, "Chambray", ["S", "XL"], false),
    piece(10, "Merino fine knit", "Knitwear", 98, "Charcoal Oxblood", TOPS),
    piece(11, "Loopback tee", "T-shirts", 55, "Indigo Chambray", ["L", "XL"]),
    piece(12, "Selvedge jean", "Trousers", 165, "Indigo", ["32", "34"], false),
  ];
  const CUTS: Record<Garment["kind"], string> = {
    "T-shirts": "M84 74 104 62Q120 74 136 62L156 74 196 112 172 138 158 126V244H82V126L68 138 44 112Z",
    Shirts:
      "M86 62 104 50 120 64 136 50 154 62Q170 66 176 84L204 196 178 204 158 130V244Q120 258 82 244V130L62 204 36 196 64 84Q70 66 86 62ZM120 64V250",
    Knitwear: "M84 66 104 52Q120 66 136 52L156 66Q174 72 180 94L206 202 182 210 160 134V238H80V134L58 210 34 202 60 94Q66 72 84 66ZM80 226H160",
    Trousers: "M88 44H152L168 256H130L120 108 110 256H72ZM87 58H153",
  };

  let filters = $state.raw<Filters>({ picked: { kind: ["Shirts", "Knitwear"] }, price: [60, 160] });

  const renderItem = (g: Garment, { picked }: Filters) => {
    const shown = g.colours.find((c: string) => picked.colour?.includes(c)) ?? g.colours[0]; /* the colour you filtered by, if it comes in it */
    return bind(renderItem2, { g, shown });
  };
</script>

{#snippet renderItem2({ g, shown }: { g: Garment; shown: string })}<article>
    <svg
      viewBox="0 0 240 300"
      role="img"
      aria-label={`${g.name} in ${shown}`}
      style="display: block; width: 100%; background: #e8e4da"
      style:opacity={g.stock ? 1 : 0.6}
    >
      <path d={CUTS[g.kind]} fill={COLOURS[shown]} stroke="#1d1b1866" stroke-linejoin="round" />
    </svg>
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; padding-top: 8px">
      <h3 style="font-size: 13.5px; font-weight: 500">{g.name}</h3>
      <span>£{g.price}</span>
    </div>
    <p style="color: #625e55; font-size: 12.5px">{g.stock ? shown : "Sold out"}</p>
  </article>{/snippet}

<ShopFilters
  title="Autumn wardrobe"
  items={CLOTHES}
  value={filters}
  onChange={(next) => (filters = next)}
  price={{ of: (g) => g.price, min: 20, max: 200, unit: "£" }}
  facets={[
    { key: "kind", label: "Category", of: (g) => g.kind, values: Object.keys(CUTS) },
    { key: "size", label: "Size", look: "tiles", of: (g) => g.sizes, values: [...TOPS, ...WAISTS] },
    { key: "colour", label: "Colour", look: "swatches", of: (g) => g.colours, values: Object.keys(COLOURS), colour: (c) => COLOURS[c] },
    { key: "stock", label: "In stock only", look: "switch", of: (g) => g.stock },
  ]}
  sorts={[
    { label: "Featured" },
    { label: "Price, low to high", compare: (a, b) => a.price - b.price },
    { label: "Price, high to low", compare: (a, b) => b.price - a.price },
  ]}
  {renderItem}
/>
