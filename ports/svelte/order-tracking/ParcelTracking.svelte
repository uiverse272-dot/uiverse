<script lang="ts">
  /**
   * Parcel tracking. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <ParcelTracking carrier="Northpost" number="NP 4821 7730 52 GB" status="Out for delivery" {stages} stage={3}
   *     {scans} to={address} map={route} />      route is a snippet that draws <RouteMap path=… progress={0.6} label=… />
   *
   * Give it new props when a scan arrives: the stages fill, the van drives on and the scan drops into
   * the history. `path` is any SVG path in a 520 by 340 box, and the children of RouteMap are drawn under it.
   */
  import { untrack } from "svelte";
  import { type Delivery, type DeliveryOption, type Scan, type Stage, type Text, TEXT, TICK, timeLeft } from "./order-tracking";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import { toCss } from "./style";
  import ChangeDelivery from "./ChangeDelivery.svelte";
  import CopyNumber from "./CopyNumber.svelte";
  import Countdown from "./Countdown.svelte";
  import Icon from "./Icon.svelte";
  import "./order-tracking.css";

  let {
    carrier,
    logo,
    number,
    summary,
    status,
    detail,
    eta,
    stages,
    stage,
    scans,
    to,
    map,
    texts,
    onTextsChange,
    options,
    delivery,
    onDeliveryChange,
    formatLeft = timeLeft,
    text,
  }: {
    carrier: string;
    logo?: Rich;
    number: string;
    /** who sent it, and what is inside */
    summary?: Rich;
    status: string;
    detail?: Rich;
    /** `startsIn` counts down from that many seconds; `note` is shown when there is nothing to count */
    eta?: { label: string; value: string; startsIn?: number; note?: string };
    stages: Stage[];
    /** which stage it is in, from 0; the last one means delivered */
    stage: number;
    /** newest first */
    scans: Scan[];
    to: { label: string; address: string; /** how it will be handed over */ how?: Rich };
    map?: Rich;
    /** the switch for text messages, shown when there is an onTextsChange */
    texts?: boolean;
    onTextsChange?: (on: boolean) => void;
    options?: DeliveryOption[];
    delivery?: Delivery;
    /** adds the Change button; reject with an Error to show its message */
    onDeliveryChange?: (delivery: Delivery) => Promise<unknown> | void;
    formatLeft?: (seconds: number) => string;
    /** any of the words, to translate or reword */
    text?: Partial<Text>;
  } = $props();

  const t = $derived({ ...TEXT, ...text });
  const last = $derived(stages.length - 1);
  const id = $props.id();
  let open = $state(false);
  let all = $state(false);
  let first = $state(untrack(() => scans.length));
</script>

<article class="uv-trk" aria-labelledby={`${id}-status`}>
  <section class="uv-trk-top">
    <div class="uv-trk-bar">
      <span class="uv-trk-brand"><RichText of={logo} />{carrier}</span><CopyNumber {number} text={t} />{#if onTextsChange}<label
          class="uv-trk-switch"
        >
          {t.texts}<input type="checkbox" role="switch" checked={!!texts} onchange={(e) => onTextsChange(e.currentTarget.checked)} />
        </label>{/if}
    </div>
    <div class="uv-trk-head">
      <div>
        {#if summary}<p><RichText of={summary} /></p>{/if}
        <div aria-live="polite">
          <h2 id={`${id}-status`}>{status}</h2>
          {#if detail}<p><RichText of={detail} /></p>{/if}
        </div>
      </div>
      {#if eta}<div class="uv-trk-eta">
          {eta.label}<b><bdi>{eta.value}</bdi></b>{#if eta.startsIn !== undefined}<span class="uv-trk-chip">
              <Icon d="M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 9v4l2.5 2M9.5 2.5h5" />{#key eta.startsIn}<Countdown
                  from={eta.startsIn}
                  format={formatLeft}
                />{/key}
            </span>{:else if eta.note}<span class="uv-trk-chip"><Icon d={TICK} />{eta.note}</span>{/if}
        </div>{/if}
    </div>
    <ol class="uv-trk-steps" aria-label={t.progress} style:--_n={stages.length} style:--_done={last ? stage / last : 0}>
      {#each stages as s, i (s.label)}{const done = $derived(i < stage || (i === stage && i === last))}
        <li data-done={done || undefined} aria-current={i === stage ? "step" : undefined}>
          {#if done}<i role="img" aria-label={t.done}><Icon d={TICK} /></i>{:else}<i aria-hidden="true"></i>{/if}<span>{s.label}</span><small>
            {s.time}
          </small>
        </li>{/each}
    </ol>
  </section>
  <section class="uv-trk-body" style={toCss(map ? undefined : { gridTemplateColumns: "minmax(0, 1fr)" })}>
    <RichText of={map} />
    <div>
      <div class="uv-trk-to">
        <i aria-hidden="true"><Icon d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></i>
        <div>
          <small>{to.label}</small><b>{to.address}</b>{#if to.how}<span><RichText of={to.how} /></span>{/if}
        </div>
        {#if onDeliveryChange && options}<button
            type="button"
            class="uv-trk-ghost"
            aria-haspopup="dialog"
            disabled={stage === last}
            onclick={() => (open = true)}
          >
            {t.change}
          </button>{/if}
      </div>
      <div class="uv-trk-hist">
        <h3 id={`${id}-hist`}>{t.history}</h3>
        <span>{t.scans.replace("{n}", String(scans.length))}</span>
      </div>
      <ol class="uv-trk-list" id={`${id}-list`} aria-labelledby={`${id}-hist`}>
        {#each scans.slice(0, all ? undefined : 3) as s, i (scans.length - i)}<li data-new={(i === 0 && scans.length > first) || undefined}>
            <div>
              <b>{s.title}</b>{#if s.place}<small>{s.place}</small>{/if}
            </div>
            <div><b>{s.time}</b><small>{s.day}</small></div>
          </li>{/each}
      </ol>
      {#if scans.length > 3}<button type="button" class="uv-trk-more" aria-expanded={all} aria-controls={`${id}-list`} onclick={() => (all = !all)}>
          {all ? t.fewer : t.all.replace("{n}", String(scans.length))}<Icon d="m6 9 6 6 6-6" />
        </button>{/if}
    </div>
  </section>
  {#if open}<ChangeDelivery options={options!} {delivery} text={t} onSave={onDeliveryChange!} onClose={() => (open = false)} />{/if}
</article>
