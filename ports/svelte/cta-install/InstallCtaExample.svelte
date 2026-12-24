<script lang="ts">
  import InstallCta from "./InstallCta.svelte";
  import "./cta-install.css";
</script>

<InstallCta
  title="One command, then lunch."
  commands={{ npm: "npm install tidewatch", pnpm: "pnpm add tidewatch", yarn: "yarn add tidewatch", bun: "bun add tidewatch" }}
  note="Free for one project."
  link={{ label: "Read the five-minute guide", href: "#top" }}
/>
