<script lang="ts">
  import TimezoneOverlap from "./TimezoneOverlap.svelte";
  import "./timezone-overlap.css";
</script>

<div
  style="display: grid; place-items: center; min-height: 540px; padding: 22px 14px; border-radius: 16px; background: #11171a; font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"
>
  <div style="width: min(590px, 100%)">
    <TimezoneOverlap
      date="2027-03-16"
      places={[
        { name: "Lisbon", zone: "Europe/Lisbon" },
        { name: "Cairo", zone: "Africa/Cairo" },
        { name: "Dubai", zone: "Asia/Dubai" },
      ]}
    />
  </div>
</div>
