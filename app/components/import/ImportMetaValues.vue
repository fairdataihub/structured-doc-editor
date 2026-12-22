<script setup lang="ts">
// The values of an entry as text, with a message where something is missing or wrong. What is missing
// but not required is named in one line below.

const props = defineProps<{ rows: MetaRow[] }>();

const shown = computed(() =>
  props.rows.filter((row) => row.texts.length || row.errors.length),
);

const missing = computed(() => [
  ...new Set(
    props.rows
      .filter((row) => !row.texts.length && !row.errors.length)
      .map((row) => row.label),
  ),
]);
</script>

<template>
  <div>
    <dl v-if="shown.length">
      <div
        v-for="(row, at) in shown"
        :key="row.path"
        class="py-1 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-4"
        :class="
          at && row.part !== shown[at - 1]?.part
            ? 'border-default mt-2 border-t pt-3'
            : ''
        "
      >
        <dt class="text-toned">
          {{ row.label }}
          <span v-if="row.part" class="sr-only">({{ row.part }})</span>
        </dt>

        <dd
          v-for="(text, i) in row.texts"
          :key="i"
          class="text-highlighted wrap-anywhere whitespace-pre-line sm:col-start-2"
        >
          {{ text }}
        </dd>

        <dd
          v-for="error in row.errors"
          :key="error"
          class="text-error flex items-center gap-1.5 sm:col-start-2"
        >
          <UIcon name="i-lucide-circle-alert" class="size-4 shrink-0" />
          {{ error }}
        </dd>
      </div>
    </dl>

    <p v-if="missing.length" class="text-toned py-1">
      Not filled in: {{ missing.join(", ") }}
    </p>
  </div>
</template>
