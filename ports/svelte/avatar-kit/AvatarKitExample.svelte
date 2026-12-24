<script lang="ts">
  import { faceSvg, ink } from "./avatar-kit";
  import { toCss } from "./style";
  import Avatar from "./Avatar.svelte";
  import AvatarStack from "./AvatarStack.svelte";
  import "./avatar-kit.css";

  const pool = "Juniper Tomasz Amara Pip Solveig Hassan Clementine Yuki Ravi Odette Malik Freya Nico Zadie Bruno Imani".split(" ");

  let name = $state("Juniper");
  const card = { display: "grid", gap: "14px", padding: "20px", borderRadius: "24px", background: "#fffdf5" };
  const button = {
    height: "42px",
    border: 0,
    borderRadius: "14px",
    background: "#efe5fb",
    color: "inherit",
    font: "inherit",
    fontWeight: 700,
    cursor: "pointer",
  };
  function save() {
    const a = document.createElement("a");
    a.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSvg(name))}`;
    a.download = "avatar.svg";
    a.click();
  }
</script>

<div
  style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 14px; max-width: 720px; padding: 20px; border-radius: 30px; background: #ffdf6b; font: 15px/1.35 'Chalkboard SE', 'Comic Neue', 'Trebuchet MS', sans-serif"
  style:color={ink}
>
  <div style={toCss({ ...card, justifyItems: "center" })}>
    <Avatar {name} size={168} /><input
      aria-label="Name"
      value={name}
      maxlength={18}
      oninput={(e) => (name = e.currentTarget.value)}
      style="box-sizing: border-box; width: 100%; height: 48px; border-radius: 14px; background: #fff; color: inherit; font: inherit; font-size: 18px; font-weight: 700; text-align: center"
      style:border={`2px solid ${ink}`}
    />
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%">
      <button type="button" style={toCss(button)} onclick={() => (name = pool[(pool.indexOf(name) + 5) % pool.length])}>Another</button><button
        type="button"
        style={toCss(button)}
        onclick={save}
      >
        Save SVG
      </button>
    </div>
  </div>
  <div style={toCss(card)}>
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
      <Avatar name="Safiya" size={72} status="online" /><Avatar name="Otto" size={56} status="busy" /><Avatar name="Wren" status="away" /><Avatar
        name="Kofi"
        size={32}
      />
    </div>
    <AvatarStack names={["Marlow", "Safiya", "Ezra", "Bibi", "Otto", "Wren"]} max={3} />
    <div style="display: flex; align-items: center; gap: 12px">
      <Avatar name="Ezra" status="online" /><span><b>Ezra</b><br />Sketching the lobby</span>
    </div>
  </div>
</div>
