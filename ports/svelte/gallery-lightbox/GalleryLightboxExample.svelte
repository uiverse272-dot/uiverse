<script lang="ts">
  import { type Photo } from "./gallery-lightbox";
  import PhotoGallery from "./PhotoGallery.svelte";
  import "./gallery-lightbox.css";

  /* Sample photos: drawn here, with invented titles and details. Yours are ordinary image files. */
  function draw(w: number, h: number, sky: string[], shapes: [fill: string, d: string][]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="s" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient><path fill="url(#s)" d="M0 0h${w}v${h}H0z"/>${shapes.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("")}</svg>`;
    return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, width: w, height: h };
  }
  const shot = (lens: string, aperture: string, shutter: string, taken: string): Photo["details"] => [
    ["Lens", lens],
    ["Aperture", aperture],
    ["Shutter", shutter],
    ["Taken", taken],
  ];
  const SAMPLE: Photo[] = [
    {
      ...draw(
        1200,
        600,
        ["#6f9ba3", "#f0c79a", "#e8b48c"],
        [
          ["#d9ab87", "M0 230Q300 170 600 220T1200 190V600H0z"],
          ["#a98c74", "M0 320Q280 250 620 330T1200 280V600H0z"],
          ["#5f665d", "M0 420Q340 330 700 410T1200 390V600H0z"],
          ["#1f3b42", "M0 540Q300 480 640 530T1200 500V600H0z"],
        ],
      ),
      title: "Five ridges before breakfast",
      place: "Northern pass",
      series: "High ground",
      alt: "Pale ridges fading into morning haze",
      note: "The haze burned off about four minutes after this.",
      details: shot("200 mm", "f/8", "1/250 s", "4 Oct 2025"),
    },
    {
      ...draw(
        800,
        1000,
        ["#1b57a6", "#3f86cf"],
        [
          ["#d8437f", "M80 160h460v680H0V300h80z"],
          ["#e5a528", "M540 340h260v500H540z"],
          ["#0d1626", "M370 220h100v230H370z"],
          ["#e6d8c4", "M40 840v-60h60v-60h60v-60h60v-60h60v-60h60v-60h60v-60h70v420z"],
          ["#b98a55", "M0 840h800v160H0z"],
        ],
      ),
      title: "Pink stair, noon",
      place: "Old harbour",
      series: "Concrete",
      alt: "A pale stair climbing a pink wall under a deep blue sky",
      details: shot("35 mm", "f/11", "1/500 s", "18 Jun 2024"),
    },
    {
      ...draw(
        1200,
        800,
        ["#2d7fc4", "#7db9dd"],
        [
          ["#d99a5e", "M0 420Q600 330 1200 300V800H0z"],
          ["#ee9a3f", "M0 560 570 230Q600 560 700 720H0z"],
          ["#5a2620", "M570 230Q760 500 1200 470V700H700Q600 560 570 230z"],
          ["#c9702a", "M0 740Q500 660 1200 690V800H0z"],
        ],
      ),
      title: "Walker's crest",
      place: "Southern dunes",
      series: "Dry country",
      alt: "A sharp dune, one side orange and the other in deep shade",
      note: "We waited two hours for the shadow to reach the bottom.",
      details: shot("200 mm", "f/9", "1/500 s", "27 Nov 2025"),
    },
    {
      ...draw(
        700,
        1050,
        ["#16264d", "#b2476f", "#f2a65a"],
        [
          ["#17141c", "M250 900 280 260l40-50 60 30 30 660z"],
          ["#2a2440", "M540 860l20-240 30-10 20 250z"],
          ["#e8dbe4", "M0 830Q350 780 700 830V920Q350 880 0 930z"],
          ["#0c1018", "M0 960Q350 900 700 970V1050H0z"],
        ],
      ),
      title: "Two stacks, long exposure",
      place: "West cliffs",
      series: "Tidelines",
      alt: "Two dark sea stacks in pale mist under a red evening sky",
      details: shot("50 mm", "f/11", "30 s", "2 Mar 2026"),
    },
    {
      ...draw(
        1200,
        800,
        ["#22406b", "#d98a80", "#f7c67d", "#3f7183", "#173f55"],
        [
          ["#152a3a", "M0 400V290l70-20 90 80 130 50z"],
          ["#203a4c", "M1200 390 960 400l240-40z"],
          ["#ffe6b0", "M600 392a16 16 0 1 1 32 0zM600 440h40v4h-40zM580 480h70v5h-70zM610 530h50v5h-50z"],
          ["#0e1b26", "M0 740Q300 680 560 800H0z"],
        ],
      ),
      title: "Last light, flat water",
      place: "Inner bay",
      series: "Tidelines",
      alt: "A low sun over still water between dark headlands",
      details: shot("85 mm", "f/5.6", "1/60 s", "11 Aug 2025"),
    },
    {
      ...draw(
        1000,
        800,
        ["#5b93c7", "#e9cfc0"],
        [
          ["#2c4c86", "M120 560 520 90 640 200 900 560z"],
          ["#c8566a", "M120 560 520 90l20 210-90 60 40 200z"],
          ["#f4c8b8", "M520 90 420 220l60 20-40 70 90-40z"],
          ["#16322f", "M0 540h1000v36H0z"],
          ["#7f9cc0", "M0 576h1000v224H0z"],
          ["#5d76a4", "M200 576h640L560 780z"],
        ],
      ),
      title: "First sun on the east face",
      place: "Glass lake",
      series: "High ground",
      alt: "A steep peak, lit red on one side, above a lake",
      details: shot("110 mm", "f/11", "1/15 s", "30 Sep 2024"),
    },
    {
      ...draw(
        900,
        900,
        ["#24355a", "#1a2542"],
        [
          [
            "#e6b35c",
            "M60 90h60v70H60zM300 90h130v70H300zM660 230h60v70h-60zM180 370h60v70h-60zM540 370h130v70H540zM60 510h130v70H60zM420 650h60v70h-60zM780 650h60v70h-60z",
          ],
          ["#7cc3d6", "M540 90h60v70h-60zM60 230h60v70H60zM780 370h60v70h-60zM300 650h60v70h-60z"],
          ["#0f1730", "M0 180h900v20H0zM0 320h900v20H0zM0 460h900v20H0zM0 600h900v20H0zM0 740h900v20H0z"],
        ],
      ),
      title: "Tower block, ten at night",
      place: "Ring road",
      series: "Concrete",
      alt: "Lit windows scattered over a dark tower block",
      details: shot("135 mm", "f/4", "1/30 s", "9 Jan 2026"),
    },
    {
      ...draw(
        1400,
        700,
        ["#4b8fc4", "#efd0c4"],
        [
          ["#7b7fa8", "M0 330Q400 290 900 320T1400 310V360H0z"],
          ["#efdcd4", "M0 355h1400v345H0z"],
          ["#dcc3bd", "M0 440h1400v4H0zM0 540h1400v5H0zM700 355 200 700h8L704 355zM700 355l500 345h8L704 355z"],
        ],
      ),
      title: "Salt pan after rain",
      place: "High plain",
      series: "Dry country",
      alt: "A white salt flat running to pale mountains",
      details: shot("35 mm", "f/16", "1/30 s", "23 Mar 2025"),
    },
  ];
</script>

<PhotoGallery photos={SAMPLE} title="Tidewater" linkFor={(p) => `https://example.com/photos/${p.title.toLowerCase().replace(/\W+/g, "-")}`} />
