<script setup lang="ts">
definePageMeta({
  layout: "import",
  middleware: "import-plan",
  colorMode: "light",
});

useSeoMeta({ title: "Review metadata" });

const { rda } = useDmpImport();
</script>

<template>
  <div class="p-5">
    <ImportMetaForm v-if="rda" :rda="rda" />
  </div>
</template>
