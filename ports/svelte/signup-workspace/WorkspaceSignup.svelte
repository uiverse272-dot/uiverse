<script lang="ts">
  /**
   * Sign-up with a live preview. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <WorkspaceSignup host="ledgerly.app" onCreate={async (values) => (await create(values)) || "That address is taken."} />
   *
   * People see their own workspace before they've made it: the name, address and colour they choose
   * appear in the preview as they type. `onCreate` returns true, or the message to show.
   */
  import { untrack } from "svelte";
  import { toAddress, type Workspace } from "./signup-workspace";
  import { hold } from "./hold";
  import "./signup-workspace.css";

  let {
    title,
    intro,
    host,
    colors,
    onCreate,
  }: {
    title: string;
    intro: string;
    host: string;
    colors: { name: string; value: string }[];
    onCreate: (w: Workspace) => true | string | Promise<true | string>;
  } = $props();

  const id = $props.id();
  let name = $state("");
  /* follows the name until it's edited by hand */
  let own = $state<string | null>(null);
  let color = $state(untrack(() => colors[0].value));
  let said = $state.raw<[text: string, bad?: boolean]>([""]);
  const address = $derived(own ?? toAddress(name));
  const title_ = $derived(name.trim() || "Your workspace");
  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!name.trim() || !address) {
      said = ["Give your workspace a name first.", true];
      return;
    }
    const asked = address;
    const answer = await onCreate({ name: name.trim(), address: asked, color });
    said = answer === true ? [`${asked}.${host} is yours.`] : [answer, true];
  }
</script>

<section class="uv-sgws" style:--uv-accent={color}>
  <div class="uv-sgws-in">
    <form onsubmit={submit}>
      <h2>{title}</h2>
      <p>{intro}</p>
      <div class="uv-sgws-f">
        <label for={`${id}-n`}>Name</label>
        <div class="uv-sgws-box">
          <input
            id={`${id}-n`}
            name="name"
            autocomplete="organization"
            maxlength={40}
            placeholder="Moss & Fern"
            value={name}
            oninput={(e) => {
              name = e.currentTarget.value;
              said = [""];
            }}
          />
        </div>
      </div>
      <div class="uv-sgws-f">
        <label for={`${id}-a`}>Address</label>
        <div class="uv-sgws-box" dir="ltr">
          <input
            id={`${id}-a`}
            name="address"
            autocapitalize="none"
            spellcheck={false}
            placeholder="moss-fern"
            {@attach hold(() => address)}
            value={address}
            oninput={(e) => {
              own = e.currentTarget.value
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, "")
                .slice(0, 30);
              said = [""];
            }}
            onfocusout={() => own === "" && (own = null)}
          /><span>.{host}</span>
        </div>
      </div>
      <fieldset class="uv-sgws-f">
        <legend>Colour</legend>
        <div class="uv-sgws-dots">
          {#each colors as c (c.value)}<label title={c.name} style:--_c={c.value}>
              <input type="radio" name="color" aria-label={c.name} value={c.value} checked={c.value === color} onchange={() => (color = c.value)} />
            </label>{/each}
        </div>
      </fieldset>
      <button class="uv-sgws-go">Create it</button>
      <p class="uv-sgws-say" role="status" data-bad={said[1] ? "" : undefined}>{said[0]}</p>
    </form>
    <div class="uv-sgws-see" aria-hidden="true">
      <div class="uv-sgws-win">
        <div class="uv-sgws-bar"><i></i><i></i><i></i><b>{address || "your-address"}.{host}</b></div>
        <div class="uv-sgws-app">
          <aside>
            <div class="uv-sgws-mark">{title_[0].toUpperCase()}</div>
            <b>{title_}</b><span></span><span style="width: 72%"></span><span style="width: 86%"></span><span style="width: 60%"></span>
          </aside>
          <main>
            <h3>Good morning, {title_}</h3>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </main>
        </div>
      </div>
    </div>
  </div>
</section>
