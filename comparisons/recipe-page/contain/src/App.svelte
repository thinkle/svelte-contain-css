<script>
  import Card from "contain-css-svelte/Card.svelte";
  import Container from "contain-css-svelte/layout/Container.svelte";
  import Inline from "contain-css-svelte/layout/Inline.svelte";
  import Stack from "contain-css-svelte/layout/Stack.svelte";
  import Surface from "contain-css-svelte/layout/Surface.svelte";
      import Columns from "contain-css-svelte/layout/Columns.svelte";
  import ColumnContainer from "contain-css-svelte/layout/ColumnContainer.svelte";
  import Tag from "contain-css-svelte/misc/Tag.svelte";
</script>

<Container maxWidth="760px">
  <Card width="100%" style="--primary-color: seagreen; --primary-bg: seagreen; --heading-tint: seagreen; border: 2px solid var(--primary-color)">
    {#snippet header()}<h1>Tomato Basil Pasta</h1>{/snippet}
    <Stack>
      <p>A weeknight classic: garlicky tomato sauce, spaghetti and a lot of fresh basil.</p>
      <Inline gap="4px">
        <Tag primary>vegetarian</Tag>
        <Tag primary>weeknight</Tag>
        <Tag primary>italian</Tag>
        <Tag primary>one-pan sauce</Tag>
      </Inline>
      <Inline fill>
        <Surface>Serves <b>4</b></Surface>
        <Surface>Prep <b>10 min</b></Surface>
        <Surface>Cook <b>25 min</b></Surface>
        <Surface>Total <b>35 min</b></Surface>
      </Inline>
      <Columns style="--column-align: start">
        <ColumnContainer customWidth="240px">
          <h2>Ingredients</h2>
          <ul>
            <li>12 oz spaghetti</li>
            <li>¼ cup grated Parmesan</li>
            <li>1 handful fresh basil</li>
            <li>1 tbsp butter</li>
          </ul>
          <h3>For the sauce</h3>
          <ul>
            <li>2 tbsp olive oil</li>
            <li>4 cloves garlic, sliced</li>
            <li>½ tsp red pepper flakes</li>
            <li>1 can (28 oz) crushed tomatoes</li>
            <li>1 tsp kosher salt</li>
          </ul>
        </ColumnContainer>
        <ColumnContainer customWidth="340px">
          <h2>Steps</h2>
          <ol>
            <li>Warm the olive oil in a wide skillet over medium heat. Add the garlic and pepper flakes and cook until fragrant, about 1 minute.</li>
            <li>Pour in the tomatoes, add the salt and simmer for 15 minutes, stirring now and then.</li>
            <li>Meanwhile, boil the spaghetti in well-salted water until one minute shy of done. Save ½ cup of the pasta water.</li>
            <li>Move the pasta into the sauce with the butter and a splash of pasta water. Toss for a minute.</li>
            <li>Tear in the basil and finish with Parmesan.</li>
          </ol>
        </ColumnContainer>
      </Columns>
      <Surface colorRole="warning"><b>Notes.</b> The sauce freezes well for up to three months. Double it and stash half.</Surface>
    </Stack>
  </Card>
</Container>
