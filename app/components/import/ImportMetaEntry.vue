<script setup lang="ts">
// One set of values as text to read, the contact or a dataset.

const props = defineProps<{
  items: (MetaField | MetaList)[];
  rda: RdaDocument;
  path: string;
  /** The value the heading already shows. */
  titlePath?: string;
}>();

const rowsOf = (withMore: boolean) =>
  metaRows(props.rda, props.items, props.path, withMore).filter(
    (row) =>
      !row.texts.length ||
      !props.titlePath ||
      row.path !== metaPath(props.path, props.titlePath),
  );

const mainRows = computed(() => rowsOf(false));

const moreRows = computed(() => {
  const main = new Set(mainRows.value.map((row) => row.path));

  return rowsOf(true).filter((row) => !main.has(row.path));
});

// Closed, unless there is something to correct in it.
const more = ref(moreRows.value.some((row) => row.errors.length));
</script>

<template>
  <div class="-mt-2">
    <ImportMetaValues v-if="mainRows.length" :rows="mainRows" />

    <ImportMetaMore v-if="moreRows.length" v-model:open="more">
      <ImportMetaValues :rows="moreRows" />
    </ImportMetaMore>
  </div>
</template>
