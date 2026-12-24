<script setup lang="ts">
import { ref } from "vue";
import { faceSvg, ink } from "./avatar-kit";
import Avatar from "./Avatar.vue";
import AvatarStack from "./AvatarStack.vue";
import "./avatar-kit.css";

const pool = "Juniper Tomasz Amara Pip Solveig Hassan Clementine Yuki Ravi Odette Malik Freya Nico Zadie Bruno Imani".split(" ");

const name = ref("Juniper");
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
  a.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(faceSvg(name.value))}`;
  a.download = "avatar.svg";
  a.click();
}
</script>

<template>
  <div
    style="
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
      gap: 14px;
      max-width: 720px;
      padding: 20px;
      border-radius: 30px;
      background: #ffdf6b;
      font:
        15px/1.35 &quot;Chalkboard SE&quot;,
        &quot;Comic Neue&quot;,
        &quot;Trebuchet MS&quot;,
        sans-serif;
    "
    :style="{ color: ink }"
  >
    <div :style="{ ...card, justifyItems: 'center' }">
      <Avatar :name="name" :size="168" /><input
        aria-label="Name"
        :value="name"
        :maxlength="18"
        @input="(e) => (name = (e.target as HTMLInputElement).value)"
        style="
          box-sizing: border-box;
          width: 100%;
          height: 48px;
          border-radius: 14px;
          background: #fff;
          color: inherit;
          font: inherit;
          font-size: 18px;
          font-weight: 700;
          text-align: center;
        "
        :style="{ border: `2px solid ${ink}` }"
      />
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%">
        <button type="button" :style="button" @click="name = pool[(pool.indexOf(name) + 5) % pool.length]">Another</button
        ><button type="button" :style="button" @click="save">Save SVG</button>
      </div>
    </div>
    <div :style="card">
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
        <Avatar name="Safiya" :size="72" status="online" /><Avatar name="Otto" :size="56" status="busy" /><Avatar name="Wren" status="away" /><Avatar
          name="Kofi"
          :size="32"
        />
      </div>
      <AvatarStack :names="['Marlow', 'Safiya', 'Ezra', 'Bibi', 'Otto', 'Wren']" :max="3" />
      <div style="display: flex; align-items: center; gap: 12px">
        <Avatar name="Ezra" status="online" /><span><b>Ezra</b><br />Sketching the lobby</span>
      </div>
    </div>
  </div>
</template>
