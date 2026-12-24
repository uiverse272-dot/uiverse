<script lang="ts">
  /**
   * Install call to action. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <InstallCta title="One command, then lunch." commands={{ npm: "npm i tidewatch", bun: "bun add tidewatch" }} />
   *
   * Tabs for each package manager, and one button that copies the command on show. The tabs are radio
   * buttons, so arrow keys work.
   */
  import { untrack } from "svelte";
  import "./cta-install.css";

  let {
    title,
    commands,
    note,
    link,
  }: {
    title: string;
    /** by the name of its tab */
    commands: Record<string, string>;
    note: string;
    link: { label: string; href: string };
  } = $props();

  const id = $props.id();
  const names = $derived(Object.keys(commands));
  let pick = $state(untrack(() => names[0]));
  let said = $state("Copy");
  async function copy() {
    /* the clipboard is refused on an insecure page: the command stays selectable */
    said = await navigator.clipboard.writeText(commands[pick]).then(
      () => "Copied",
      () => "Select it",
    );
    setTimeout(() => (said = "Copy"), 1800);
  }
</script>

<section class="uv-cins">
  <div class="uv-cins-in">
    <h2>{title}</h2>
    <div class="uv-cins-box" dir="ltr">
      <fieldset>
        <legend>Package manager</legend>{#each names as n (n)}<label>
            <input type="radio" name={id} value={commands[n]} checked={n === pick} onchange={() => (pick = n)} />{n}
          </label>{/each}
      </fieldset>
      <div class="uv-cins-line">
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <code tabindex={0}>{commands[pick]}</code><button type="button" onclick={copy}><span aria-live="polite">{said}</span></button>
      </div>
    </div>
    <p class="uv-cins-more"><span>{note}</span><a href={link.href}>{link.label}</a></p>
  </div>
</section>
