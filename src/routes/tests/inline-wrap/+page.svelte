<script lang="ts">
  import { Inline } from "$lib";
</script>

<!-- Narrow enough that three items cannot share a line. -->
<div style="width: 120px">
  <div data-testid="default"><Inline><span>alpha</span><span>beta</span><span>gamma</span></Inline></div>
  <div data-testid="bare"><Inline wrap><span>alpha</span><span>beta</span><span>gamma</span></Inline></div>
  <div data-testid="false"><Inline wrap={false}><span>alpha</span><span>beta</span><span>gamma</span></Inline></div>
  <div data-testid="string"><Inline wrap="nowrap"><span>alpha</span><span>beta</span><span>gamma</span></Inline></div>
</div>
