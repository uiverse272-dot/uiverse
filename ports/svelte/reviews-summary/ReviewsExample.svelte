<script lang="ts">
  import { type Review } from "./reviews-summary";
  import Reviews from "./Reviews.svelte";
  import "./reviews-summary.css";

  const SAMPLES: Review[] = [
    {
      stars: 5,
      title: "Pours exactly where you point it",
      text: "No dribble down the spout. The handle stays cool, which my old one never managed.",
      name: "Sample buyer A",
      date: "2026-11-28",
    },
    {
      stars: 3,
      title: "Lovely, but slow",
      text: "It takes about a minute longer than my last kettle. I've made peace with it.",
      name: "Sample buyer B",
      date: "2026-11-19",
      reply: "That's fair. The thicker base keeps the water hot for longer, and heating it is the price.",
    },
    {
      stars: 5,
      title: "Quiet",
      text: "I can hear the radio while it boils. That was the whole reason I bought it.",
      name: "Sample buyer C",
      date: "2026-10-30",
    },
    {
      stars: 4,
      title: "Good size for two",
      text: "Three mugs, not four. The lid is stiff for the first week and then it isn't.",
      name: "Sample buyer D",
      date: "2026-10-12",
    },
    {
      stars: 1,
      title: "Arrived with a dent",
      text: "Looked like it had been dropped on the way here.",
      name: "Sample buyer E",
      date: "2026-09-21",
      reply: "We're sorry. A new one went out the next morning and the dented one is yours to keep.",
    },
  ];
</script>

<Reviews title="Reviews of the Alder kettle" reviews={SAMPLES} shop="Alder" />
