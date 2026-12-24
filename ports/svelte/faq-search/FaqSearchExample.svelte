<script lang="ts">
  import { type FaqItem } from "./faq-search";
  import FaqSearch from "./FaqSearch.svelte";
  import "./faq-search.css";

  const ITEMS: FaqItem[] = [
    {
      topic: "Booking",
      question: "Do I need to book ahead?",
      answer: "On weekdays, no. From Friday to Sunday we usually run out of small frames by eleven, so book those the day before.",
    },
    { topic: "Booking", question: "Can I cancel?", answer: "Yes, for free, until eight in the evening the day before. After that we keep half." },
    {
      topic: "Booking",
      question: "What if it rains?",
      answer:
        "Ride anyway: every bike has mudguards and we lend you a cape. If there's a weather warning we move your booking to another day at no charge.",
    },
    {
      topic: "The bikes",
      question: "How tall do I have to be?",
      answer: "Our smallest adult frame fits from 1.48 m. Children's bikes start at four years old.",
    },
    { topic: "The bikes", question: "Are helmets included?", answer: "Helmets, a lock and a pump come with every bike. Child seats are 6 a day." },
    {
      topic: "On the road",
      question: "I have a puncture. What now?",
      answer:
        "There's a tube and levers under the saddle. If you'd rather not, call us and we'll drive out with another bike, anywhere inside the ring road.",
    },
    {
      topic: "On the road",
      question: "Can I take the bike on a train?",
      answer: "Yes, outside rush hour. Buy the bike a ticket at the machine and use the last carriage.",
    },
  ];
</script>

<FaqSearch title="Before you ride off" items={ITEMS} contact={{ label: "Ask us and we'll reply today", href: "#top" }} />
