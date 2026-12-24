<script lang="ts">
  import ShutterLogin from "./ShutterLogin.svelte";
  import "./login-shutters.css";
</script>

<ShutterLogin title="Welcome home" intro="Sign in to book the laundry, the roof or the spare room." onLogin={() => "Come on in, the kettle's on."} />
