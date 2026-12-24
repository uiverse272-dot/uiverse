<script lang="ts">
  import CursorLabel from "./CursorLabel.svelte";
  import Magnet from "./Magnet.svelte";
  import Magnifier from "./Magnifier.svelte";
  import RibbonTrail from "./RibbonTrail.svelte";
  import StampTrail from "./StampTrail.svelte";
  import Torch from "./Torch.svelte";
  import "./cursor-set.css";

  let got = $state(0);
</script>

<div class="uv-cur-demo">
  <div style="position: relative; color: #1d1a14">
    <Magnet idle style="block-size: 100%; background: #ffd24a">
      <button type="button" onclick={() => (got = got + 1)}>{got ? `Got me ×${got}` : "Pull me"}</button>
    </Magnet>
    <h3>Magnet</h3>
  </div>
  <Torch idle style="background: #16203a; color: #8fa3d8">
    <p class="uv-cur-big">Nothing to see here</p>
    <h3>Torch</h3>
    {#snippet hidden()}<p class="uv-cur-big" style="background: #ffdf8c; color: #16203a">The key is under the mat</p>{/snippet}
  </Torch><Magnifier idle style="background: #f4e6cd; color: #4a2a18">
    <p class="uv-cur-page">
      The parcel arrived at noon, addressed in green ink to a person who had not lived here for eleven years. Inside was a door handle, a pressed
      fern, and a note that said only: you were right about the stairs.
    </p>
    <h3>Magnifier</h3>
  </Magnifier><RibbonTrail idle style="background: #c93a24; color: #fff0dc"><h3>Ribbon</h3></RibbonTrail><CursorLabel idle style="color: #fff6e6">
    <div class="uv-cur-art">
      <i data-cursor="Fern" style="background: #2f6f5e"></i><i data-cursor="Honey" style="background: #c9853b"></i><i
        data-cursor="Beetroot"
        style="background: #7d3650"
      ></i>
    </div>
    <h3>Label</h3>
  </CursorLabel><StampTrail idle style="background: #bfd8ee; color: #1b2f45"><h3>Stamp</h3></StampTrail>
</div>
