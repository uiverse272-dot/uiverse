<script lang="ts">
  import { type Upload } from "./file-dropzone";
  import FileDropzone from "./FileDropzone.svelte";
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

<div style="max-width: 760px; border-radius: 8px; overflow: hidden; font-family: 'Avenir Next', 'Segoe UI', system-ui, sans-serif">
  <FileDropzone title="Drop your drawings here" accept={["png", "jpg", "jpeg", "svg", "pdf"]} maxSize={10e6} upload={pretend} />
</div>
