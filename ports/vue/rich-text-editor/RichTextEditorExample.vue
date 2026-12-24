<script setup lang="ts">
import { ref } from "vue";
import RichTextEditor from "./RichTextEditor.vue";
import "./rich-text-editor.css";

/* sample text */
const sample = `<h1>The logbook habit</h1><p>Every ship I have worked on kept a logbook, and not one of them kept it for the sailors on watch. It was written for whoever came aboard next, tired and short of context.</p><h2>Write for the next watch</h2><p>A good entry is <strong>plainer than you think it needs to be</strong>: the hour, the conditions, what you did, and <em>what you expected to happen next</em>.</p><p>There is one rule on the <a href="#ferry">Tórshavn ferry</a>. <mark>If a stranger couldn’t take over your watch from the page</mark>, you haven’t finished writing.</p><blockquote>Write the entry you will wish you had found.</blockquote><h2>What goes in an entry</h2><ul><li>The time, and who is writing.</li><li>What you changed, and why you changed it.</li></ul><aside>Leave out your opinion of the weather. Write down the barometer.</aside><pre>16:40  Y. Tanaka on watch
Seen:  swell from NW, 2 m, easing
Next:  recheck depth at the red buoy</pre><h2>Starting this week</h2><ul class="check"><li data-done="">Pick one project that changes hands often</li><li>Write an entry at every handover for two weeks</li></ul>`;

const html = ref(sample);
</script>

<template>
  <RichTextEditor label="The logbook habit" :value="html" @change="(next) => (html = next)" />
</template>
