<script lang="ts">
  import PostcardPile from "./PostcardPile.svelte";
  import Stamp from "./Stamp.svelte";
  import "./testimonials-postcards.css";

  const cards = [
    {
      text: "The night boat was the best part. You were right about the top deck, and about the blankets.",
      name: "Sample guest",
      place: "Two weeks round the islands",
      art: art,
    },
    {
      text: "Our train was late and somebody had already moved the hotel. I didn't have to do a thing.",
      name: "Another sample",
      place: "Nine days, four countries",
      art: art2,
    },
    {
      text: "I asked for somewhere quiet. You sent me to a lighthouse. I have never slept like that.",
      name: "A third sample",
      place: "Five days on the coast",
      art: art3,
    },
    {
      text: "We came home with a cheese, a hat and three new friends. Same again next spring, please.",
      name: "One more sample",
      place: "A week in the hills",
      art: art4,
    },
  ];
</script>

{#snippet art()}<Stamp sky="#f7b538">
    <circle cx="58" cy="30" r="14" fill="#fff3d0" /><path d="M0 66h84v34H0z" fill="#1c6e8c" /><path
      d="M16 66h50l-8 14H26zM40 28v36H22zM44 36v28h16z"
      fill="#fff"
    />
  </Stamp>{/snippet}

{#snippet art2()}<Stamp sky="#8ecae6">
    <path d="M0 60l24-30 18 22 14-16 28 32v32H0z" fill="#2a6f4e" /><path d="M10 72h64v14H10z" fill="#d1495b" /><path
      d="M16 75h9v6h-9zM30 75h9v6h-9zM44 75h9v6h-9zM58 75h9v6h-9z"
      fill="#fff6e3"
    /><path d="M0 88h84v4H0z" fill="#26313f" />
  </Stamp>{/snippet}

{#snippet art3()}<Stamp sky="#2b2d64">
    <path d="M34 34h16l5 48H29z" fill="#fff" /><path d="M32 50h20l1 11H31z" fill="#e4572e" /><path d="M35 24h14v10H35z" fill="#ffd166" /><path
      d="M35 27L0 14v22zM49 27l35-13v22z"
      fill="#ffd166"
      opacity=".55"
    /><path d="M0 82c28-8 56-8 84 0v18H0z" fill="#17627a" />
  </Stamp>{/snippet}

{#snippet art4()}<Stamp sky="#ffd7ba">
    <circle cx="24" cy="26" r="10" fill="#e4572e" /><path d="M0 58c20-22 44-22 84-4v46H0z" fill="#7cae5d" /><path
      d="M0 76c30-14 60-10 84 0v24H0z"
      fill="#4c7f3b"
    /><path d="M50 52h20v16H50zM46 53l14-12 14 12z" fill="#fff" />
  </Stamp>{/snippet}

<PostcardPile title="Mail from the road" intro="We plan slow trips by train and boat. Travellers write back." {cards} />
