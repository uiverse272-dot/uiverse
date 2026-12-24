<script setup lang="ts">
import { type Upload } from "./file-dropzone";
import FileDropzone from "./FileDropzone.vue";
import "./file-dropzone.css";

/* acts an upload out, so nothing leaves the page. Put your request here. The first PDF loses its connection */
let dropped = false;
const pretend: Upload = async (file, progress, signal) => {
  for (let got = 0; got < 1; got += 0.05) {
    await new Promise((r) => setTimeout(r, 80));
    if (signal.aborted) return;
    progress(got);
    if (got > 0.6 && !dropped && file.name.endsWith(".pdf")) {
      dropped = true;
      throw new Error("Lost the connection");
    }
  }
};
</script>

<template>
  <div
    style="max-width: 760px; border-radius: 8px; overflow: hidden; font-family: &quot;Avenir Next&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif"
  >
    <FileDropzone title="Drop your drawings here" :accept="['png', 'jpg', 'jpeg', 'svg', 'pdf']" :max-size="10e6" :upload="pretend" />
  </div>
</template>
