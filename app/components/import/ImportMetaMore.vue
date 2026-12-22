<script setup lang="ts">
// "Show more" with an arrow. It stays where it is, and the less important fields open below it.

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <UCollapsible
    v-model:open="open"
    :ui="{
      // Room for the focus ring of the inputs, which would be cut off at the sides.
      content: '-mx-1 px-1 motion-reduce:animate-none',
    }"
  >
    <button
      type="button"
      class="group text-highlighted hover:text-primary focus-visible:outline-primary mt-1 flex cursor-pointer items-center gap-1 rounded-sm py-1 font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {{ open ? "Show less" : "Show more" }}

      <UIcon
        name="i-lucide-chevron-down"
        class="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </button>

    <template #content>
      <div class="pt-2 pb-1"><slot /></div>
    </template>
  </UCollapsible>
</template>
