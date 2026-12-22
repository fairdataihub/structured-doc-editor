<script setup lang="ts">
// The box around one entry in a form: a person or an output, or nested in it, a part of one, such as
// a distribution. After posters.science.

defineProps<{
  title: string;
  level: number;
  nested?: boolean;
  /** The name of the delete button. Without it there is none. */
  removeLabel?: string;
}>();

const emit = defineEmits<{ remove: [] }>();
</script>

<template>
  <div class="border-default rounded-xl border p-4">
    <div class="mb-4 flex min-h-8 items-center justify-between gap-3">
      <component
        :is="`h${level}`"
        :class="
          nested
            ? 'font-semibold'
            : 'bg-primary/10 text-primary rounded-md px-3 py-1 text-base font-medium'
        "
      >
        {{ title }}
      </component>

      <UButton
        v-if="removeLabel"
        color="error"
        variant="outline"
        size="sm"
        icon="i-lucide-trash-2"
        :label="nested ? undefined : 'Delete'"
        :aria-label="removeLabel"
        @click="emit('remove')"
      />
    </div>

    <slot />
  </div>
</template>
