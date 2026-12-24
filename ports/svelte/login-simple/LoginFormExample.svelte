<script lang="ts">
  import LoginForm from "./LoginForm.svelte";
  import "./login-simple.css";
</script>

<div style="display: grid; place-items: center; min-height: 660px; padding: 40px 20px; background: #eef1f6; color: #14181f">
  <LoginForm
    name="Tallybook"
    forgot="#forgot"
    signup="#signup"
    onPasskey={() => {}}
    onLogin={async ({ password }: { password: string }) => {
      await new Promise((r) => setTimeout(r, 600));
      return password === "tally" || "Those don't match. Try the password “tally”.";
    }}
  />
</div>
