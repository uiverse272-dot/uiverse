<script lang="ts">
  import { onMount } from "svelte";
  import type { ChatMessage } from "./types";
  import LostCard from "./LostCard.svelte";
  import SupportChat from "./SupportChat.svelte";
  import "./support-chat.css";

  const assistant = { name: "Harbor Assistant", note: "Usually answers in seconds" },
    nadia = { name: "Nadia Rahman", note: "Card team" };

  let messages = $state.raw<ChatMessage[]>([]);
  let typing = $state(false);
  let agent = $state.raw(assistant);
  let ended = $state(false);
  let next = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
  const add = (...list: Omit<ChatMessage, "id" | "time">[]) => {
    const made = list.map((m) => ({ ...m, id: String(++next), time: "14:32" }));
    messages = [...messages.map((m) => (made[0].from === "me" ? m : { ...m, read: true })), ...made];
  };
  function answer(text: string, file?: File) {
    clearTimeout(timer);
    typing = true;
    timer = setTimeout(() => {
      typing = false;
      const from = agent.name;
      if (/person/i.test(text) && agent !== nadia) {
        agent = nadia;
        add(
          { from: "note", text: "Nadia Rahman joined from the card team" },
          { from: nadia.name, text: "Hi, Nadia here. I've read through the chat. How can I help?" },
        );
      } else if (file) add({ from, text: "Got the file, thanks. I've added it to your case." });
      else if (/lost|card/i.test(text))
        add({
          from,
          text: "Sorry to hear that. I can freeze it now: nothing can be spent on it while it's frozen, and you can unfreeze it any time.",
          content: content,
        });
      else add({ from, text: "I can help with cards, payments and your details, or find you someone from the team." });
    }, 1400);
  }
  const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
</script>

{#snippet content()}<LostCard />{/snippet}

<div
  style="position: relative; contain: layout; height: 700px; border-radius: 16px; background: #f3f1ec; font-family: 'Avenir Next', 'Segoe UI', system-ui, sans-serif"
>
  <SupportChat
    title="Harbor Help"
    greeting="Good afternoon, Amaru."
    intro="Nadia, Tomás and Yuki are on today. People reply in about 3 minutes."
    starters={["I've lost my card", "New address", "I don't recognise a payment"]}
    {agent}
    {messages}
    {typing}
    {ended}
    day="Today"
    footnote="Never share your full card number or PIN in chat."
    replies={messages.length && agent !== nadia ? ["Talk to a person"] : []}
    onSend={async (text, file) => {
      await wait();
      if (text.includes("offline")) throw new Error("You are offline.");
      add({ from: "me", text, file });
      answer(text, file);
    }}
    onEnd={async () => {
      await wait();
      clearTimeout(timer);
      typing = false;
      ended = true;
    }}
    onRate={() => wait()}
    onRestart={() => {
      messages = [];
      ended = false;
      agent = assistant;
    }}
  />
</div>
