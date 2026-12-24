<script setup lang="ts">
import { h } from "vue";
import Face from "./Face.vue";
import FaceQuotes from "./FaceQuotes.vue";
import "./testimonials-faces.css";

const quotes = [
  {
    text: "I can order bread now, and argue about it.",
    name: "First sample",
    role: "learning Portuguese",
    face: () =>
      h(Face, {
        skin: "#c98a5e",
        shirt: "#2b5d8c",
        back: h("path", { d: "M26 50c0-30 14-44 34-44s34 14 34 44v44H26z", fill: "#2a1410" }),
        top: h("path", { d: "M34 44c4-14 16-16 26-22 10 6 22 8 26 22 2-24-8-34-26-34S32 20 34 44z", fill: "#2a1410" }),
      }),
  },
  {
    text: "My grandmother cried. Good crying. Then she corrected my grammar.",
    name: "Second sample",
    role: "learning Arabic",
    face: () =>
      h(Face, {
        skin: "#f0c4a0",
        shirt: "#7b2d43",
        top: h("path", { d: "M32 42c-4-26 10-36 30-36s30 14 26 34c-6-2-10-8-12-14-10 8-28 8-38 4-2 4-4 8-6 12z", fill: "#b5471f" }),
        extra: h("g", { fill: "none", stroke: "#2a1410", "stroke-width": "2" }, [
          h("circle", { cx: "50", cy: "48", r: "8" }),
          h("circle", { cx: "70", cy: "48", r: "8" }),
          h("path", { d: "M58 47h4" }),
        ]),
      }),
  },
  {
    text: "Three years of apps. Then six people, one table, and I finally spoke.",
    name: "Third sample",
    role: "learning Greek",
    face: () =>
      h(Face, {
        skin: "#7a4a2e",
        shirt: "#e07a3f",
        back: h("circle", { cx: "60", cy: "36", r: "36", fill: "#1c0f0b" }),
        top: h("path", { d: "M34 42c4-14 14-18 26-18s22 4 26 18c0-20-8-30-26-30s-26 10-26 30z", fill: "#1c0f0b" }),
      }),
  },
  {
    text: "They made me tell a joke in week two. Nobody laughed. I came back.",
    name: "Fourth sample",
    role: "learning Finnish",
    face: () =>
      h(Face, {
        skin: "#e3a880",
        shirt: "#3f6b4f",
        top: h("path", { d: "M34 40c0-18 8-28 26-28s26 10 26 28l-4-8c-14-4-30-4-44 0z", fill: "#8d8a86" }),
        extra: h("path", {
          d: "M36 56c2 22 12 28 24 28s22-6 24-28c-4 6-10 6-14 4-6-3-14-3-20 0-4 2-10 2-14-4zM52 65c5-3 11-3 16 0-3 6-13 6-16 0z",
          fill: "#8d8a86",
          "fill-rule": "evenodd",
        }),
      }),
  },
  {
    text: "I moved for work and stayed for the Thursday class.",
    name: "Fifth sample",
    role: "learning Dutch",
    face: () =>
      h(Face, {
        skin: "#d99b72",
        shirt: "#f3ead8",
        back: h("path", { d: "M24 40c0-26 16-36 36-36s36 10 36 36c0 30 6 44 10 56H14c4-12 10-26 10-56z", fill: "#3b6a78" }),
        top: h("path", { d: "M32 50c0-24 10-36 28-36s28 12 28 36c-4-14-12-22-28-22s-24 8-28 22z", fill: "#4d8291" }),
      }),
  },
];
</script>

<template>
  <FaceQuotes title="What people say after a term with us" :quotes="quotes" />
</template>
