<script lang="ts">
  /* Fixture for tests/code-tokens.spec.ts: a Code block on the bare
     defaults (no theme), the way an app that only sets --bg/--fg loads
     Contain. Each token clears its fill (vars/code.css), so its ink has to
     read against the code block, not against a filled accent. */
  import { Code } from "$lib";
  const css = `/* a comment */\n.box { color: red; }`;
</script>

<div data-testid="code"><Code language="css" code={css} /></div>
