<script setup lang="ts">
// The inputs of an entry, with the less important ones under "Show more". Fields that belong
// together share a line; a list always has the whole width, so it is clear what its button adds.

const props = defineProps<{
  items: (MetaField | MetaList)[];
  rda: RdaDocument;
  /** The path of the entry these are in. */
  prefix: string;
  /** Everything at once, for the parts of an entry: one "Show more" per entry is enough. */
  flat?: boolean;
}>();

const main = computed(() => props.items.filter((item) => !item.more));
const rest = computed(() => props.items.filter((item) => item.more));
</script>

<template>
  <div v-if="flat" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <template v-for="item in items" :key="item.path">
      <ImportMetaList
        v-if="isMetaList(item)"
        class="sm:col-span-2"
        :list="item"
        :rda="rda"
        :path="metaPath(prefix, item.path)"
      />

      <ImportMetaField
        v-else
        :field="item"
        :rda="rda"
        :path="metaPath(prefix, item.path)"
      />
    </template>
  </div>

  <div v-else class="space-y-3">
    <ImportMetaItems
      v-if="main.length"
      flat
      :items="main"
      :rda="rda"
      :prefix="prefix"
    />

    <ImportMetaMore v-if="rest.length">
      <ImportMetaItems flat :items="rest" :rda="rda" :prefix="prefix" />
    </ImportMetaMore>
  </div>
</template>
