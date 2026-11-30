<script lang="ts">
  import Button from "$lib/controls/Button.svelte";
  import Container from "$lib/layout/Container.svelte";
  import Code from "$lib/misc/Code.svelte";
  import Dialog from "$lib/overlays/Dialog.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";
  import CssVariableDemo from "./CssVariableDemo.svelte";
  import { dialogVars } from "./cssVariableDefs";

  let modalIsOpen = false;
  let nonModalIsOpen = false;
  let dismissibleIsOpen = false;
</script>

<Container>
  <CssVariableDemo variables={dialogVars}>
    <TextLayout>
      <h2>Dialogs</h2>
      <p>
        We use the new HTML dialog element in our dialog components for
        simplicity sake.
      </p>
      <h3>Modal Dialogs</h3>
      <p>
        A modal dialog closes with Escape or its close button. Clicking the
        backdrop leaves it open unless you enable <code>dismissible</code>.
      </p>
      <Button on:click={() => (modalIsOpen = !modalIsOpen)}
        >Open Modal Dialog</Button
      >
      <Dialog
        modal={true}
        onClose={() => (modalIsOpen = false)}
        open={modalIsOpen}
      >
        <h3>Modal Dialog</h3>
        <p>
          A modal dialog will display centered over the content and block the
          rest of the page.
        </p>
      </Dialog>
      <Code
        language="svelte"
        code={`
<Button 
  on:click={() => (modalIsOpen = !modalIsOpen)}
  >
  Open Modal Dialog
</Button>    
<Dialog
  modal={true}
  onClose={() => (modalIsOpen = false)}
  open={modalIsOpen}
>
  ...content
</Dialog>
`}
      />

      <h3>Dismissible Dialog</h3>
      <p>
        Add the <code>dismissible</code> prop to allow closing the dialog by clicking
        outside of it (on the backdrop).
      </p>
      <Button on:click={() => (dismissibleIsOpen = !dismissibleIsOpen)}
        >Open Dismissible Dialog</Button
      >
      <Dialog
        modal={true}
        dismissible={true}
        onClose={() => (dismissibleIsOpen = false)}
        open={dismissibleIsOpen}
      >
        <h3>Dismissible Dialog</h3>
        <p>
          Click outside this dialog (on the backdrop) to close it, or use the
          close button.
        </p>
      </Dialog>
      <Code
        language="svelte"
        code={`<Dialog
  modal={true}
  dismissible={true}
  onClose={() => (open = false)}
  open={open}
>
  ...content
</Dialog>`}
      />

      <h3>Non-Modal Dialog</h3>
      <p>
        A non-modal dialog leaves the rest of the page interactive. Its close
        button dismisses it.
      </p>
      <Button on:click={() => (nonModalIsOpen = !nonModalIsOpen)}
        >Open Non-Modal Dialog</Button
      >
      <Dialog
        modal={false}
        onClose={() => (nonModalIsOpen = false)}
        open={nonModalIsOpen}
      >
        <h3>Non-Modal Dialog</h3>
        <p>
          You can still interact with the page while this dialog is open.
        </p>
      </Dialog>
    </TextLayout>
  </CssVariableDemo>
</Container>
