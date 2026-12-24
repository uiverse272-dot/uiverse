<script lang="ts">
  import TicketCta from "./TicketCta.svelte";
  import "./cta-ticket.css";
</script>

<TicketCta
  title="Build a boat in a weekend"
  facts={[
    ["When", "9 and 10 May"],
    ["Where", "The old slipway"],
    ["Bring", "Gloves and lunch"],
  ]}
  offer="Twelve places"
  note="Pay on the day. No tools or experience needed."
  action="Save my place"
  done="Yours. See you there"
/>
