<script setup lang="ts">
import Head from "./Head.vue";
import Window from "./Window.vue";
import "./login-shutters.css";
</script>

<template>
  <svg viewBox="0 0 560 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="470" cy="84" r="38" fill="#fff3dc" />
    <path d="M0 560h560v80H0z" fill="#6f8f4c" />
    <path d="M60 170h440v420H60z" fill="#ee9a72" />
    <path d="M36 170L80 96h400l44 74z" fill="#9b3b30" />
    <path d="M380 60h40v60h-40z" fill="#c96a4d" />
    <Window :x="104" :y="210"><Head skin="#e3a880" hair="#5b2a16" shirt="#3b6ea5" /></Window>
    <Window :x="240" :y="210" room="#bfe0c8"><path d="M20 110V70h40v40zM26 70c-10-30 10-34 14-14 4-20 24-16 14 14z" fill="#2f6b4f" /></Window>
    <Window :x="376" :y="210"><Head skin="#8a5636" hair="#1d120d" shirt="#e8b23a" /></Window>
    <Window :x="104" :y="390" room="#f6b9a6">
      <path d="M18 110c-4-34 8-46 22-46s28 14 24 46z" fill="#4a4651" />
      <path d="M24 58l4-16 10 10h8l10-10 2 16c2 14-6 22-17 22s-19-8-17-22z" fill="#4a4651" />
      <circle cx="33" cy="62" r="2.5" fill="#ffe27a" />
      <circle cx="49" cy="62" r="2.5" fill="#ffe27a" />
    </Window>
    <Window :x="376" :y="390"><Head skin="#f3cfae" hair="#d8d4cc" shirt="#8b4a7c" /></Window>
    <path d="M232 590V420c0-30 20-46 48-46s48 16 48 46v170z" fill="#fff3dc" />
    <path d="M242 590V424c0-24 16-38 38-38s38 14 38 38v166z" fill="#26536b" />
    <circle cx="306" cy="494" r="5" fill="#f0a830" />
    <path d="M216 590h128v14H216z" fill="#d9c7a6" />
  </svg>
</template>
