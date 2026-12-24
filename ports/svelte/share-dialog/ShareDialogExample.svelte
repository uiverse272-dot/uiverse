<script lang="ts">
  import { type Access, lower, type Person, type Teammate } from "./share-dialog";
  import ShareDialog from "./ShareDialog.svelte";
  import "./share-dialog.css";

  /* invented people and addresses */
  const team: Teammate[] = ["Hana Kobayashi", "Lucía Fernández", "Mateo Rossi", "Sofia Petrova", "Inês Duarte", "Tomás Lindqvist", "Priya Raman"].map(
    (name) => ({ name, email: `${lower(name).replace(" ", ".")}@inkwell.example` }),
  );

  let open = $state(false);
  let access = $state.raw<Access>({ scope: "none", role: "view" });
  let people = $state.raw<Person[]>([
    { name: "Amara Nwosu", email: "amara.nwosu@inkwell.example", role: "owner", you: true },
    { ...team[5], role: "edit" },
    { ...team[6], role: "comment" },
    { name: "Kenji Watanabe", email: "kenji@northfold.example", role: "view", pending: true },
  ]);
  /* stands in for your server; the address offline@… fails, to show what happens */
  const server = async (then: () => void, fail = false) => {
    await new Promise((r) => setTimeout(r, 500));
    if (fail) throw new Error("You are offline. Nobody was invited.");
    then();
  };
</script>

<div style="display: grid; place-items: center; min-height: 300px; border-radius: 16px; background: #f3f1ec">
  <button
    type="button"
    onclick={() => (open = true)}
    style="height: 44px; padding: 0 20px; border: 0; border-radius: 10px; background: #1f3b8f; color: #fff; font: 500 15px system-ui, sans-serif; cursor: pointer"
  >
    Share
  </button><ShareDialog
    {open}
    onOpenChange={(next) => (open = next)}
    title="Q3 launch plan"
    link="https://inkwell.example/d/q3-launch-plan"
    {people}
    {team}
    {access}
    orgName="Inkwell"
    onInvite={(added) =>
      server(
        () => (people = [...people, ...added]),
        added.some((p) => p.email.startsWith("offline")),
      )}
    onRole={(email, role) => server(() => (people = people.map((p) => (p.email === email ? { ...p, role } : p))))}
    onRemove={(email) => server(() => (people = people.filter((p) => p.email !== email)))}
    onRestore={(person) => server(() => (people = [...people, person]))}
    onResend={() => server(() => {})}
    onAccess={(to) => server(() => (access = to))}
  />
</div>
