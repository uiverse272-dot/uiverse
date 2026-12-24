<script lang="ts">
  /**
   * Plan comparison table. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <PlanTable title="Compare the plans" {plans} groups={[{ title: "Storage", rows: [["Photos", "1,000", true, true]] }]} />
   *
   * A real table with the plan names stuck to the top. Where it's too narrow for every column, it
   * shows one plan at a time with a switch, in CSS alone. Cells are text, or true and false.
   * The prices in the example are samples: put yours in.
   */
  import { type Cell, type Plan } from "./pricing-compare";
  import Value from "./Value.svelte";
  import "./pricing-compare.css";

  let { title, plans, groups }: { title: string; plans: Plan[]; groups: { title: string; rows: [label: string, ...cells: Cell[]][] }[] } = $props();

  const id = $props.id();
  const start = $derived(
    Math.max(
      0,
      plans.findIndex((p) => p.pick),
    ),
  );
  const col = (i: number) => ({ "data-col": i, "data-pick": plans[i].pick ? "" : undefined });
</script>

<section class="uv-pcmp">
  <div class="uv-pcmp-in">
    <h2>{title}</h2>
    <fieldset>
      <legend>Plan to show</legend>{#each plans as p, i (p.name)}<label>
          <input type="radio" name={id} value={i} defaultChecked={i === start} />{p.name}
        </label>{/each}
    </fieldset>
    <table>
      <thead>
        <tr>
          <td></td>{#each plans as p, i (p.name)}<th scope="col" {...col(i)}>
              <b>{p.name}</b><span>{p.price}</span><a href={p.action.href}>{p.action.label}</a>
            </th>{/each}
        </tr>
      </thead><tbody>
        {#each groups as g (g.title)}<tr>
            <th colspan={plans.length + 1} scope="colgroup">{g.title}</th>
          </tr>{#each g.rows as [label, ...cells] (label)}<tr>
              <th scope="row">{label}</th>{#each cells as c, i}<td {...col(i)}><Value value={c} /></td>{/each}
            </tr>{/each}{/each}
      </tbody>
    </table>
  </div>
</section>
