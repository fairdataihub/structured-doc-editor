<script setup lang="ts">
// The metadata step on its own, with made-up data, to review the form without uploading anything.
// There are two versions to compare: /preview/a shows text first, /preview/b has every input open.

definePageMeta({
  layout: false,
  colorMode: "light",
  validate: (route) => ["a", "b"].includes(String(route.params.version)),
});

useSeoMeta({ title: "Review metadata (preview)", robots: "noindex" });
useHead({ bodyAttrs: { class: "import-flow" } });

const VERSIONS = [
  { id: "a", label: "Version A: text first" },
  { id: "b", label: "Version B: always editable" },
];

const version = String(useRoute().params.version);

// Edits stay on this page: reloading brings the sample back.
const rda = ref(await $fetch<RdaDocument>("/samples/import/preview-rda.json"));

const { announcement } = useDmpImport();
</script>

<template>
  <div class="bg-default min-h-dvh text-sm">
    <header
      class="border-default bg-default flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-5 py-3"
    >
      <p class="text-xl font-bold tracking-tight">
        DMP <span class="text-primary">Bridge</span>
      </p>

      <p class="text-toned min-w-0 flex-1 basis-80">
        <strong class="text-highlighted font-semibold"
          >Preview of step 3</strong
        >
        with made-up example data. It isn’t connected to the extraction, and
        your changes aren’t saved.
      </p>

      <nav aria-label="Versions" class="flex flex-wrap gap-2">
        <UButton
          v-for="{ id, label } in VERSIONS"
          :key="id"
          :to="`/preview/${id}`"
          size="sm"
          :color="id === version ? 'primary' : 'neutral'"
          :variant="id === version ? 'solid' : 'outline'"
          :label="label"
        />
      </nav>
    </header>

    <main class="p-5">
      <ImportMetaForm :rda="rda" :inputs-open="version === 'b'" />
    </main>

    <div class="sr-only" aria-live="polite">{{ announcement }}</div>
  </div>
</template>

<style src="~/assets/css/import.css"></style>
