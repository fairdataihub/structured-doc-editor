<script setup lang="ts">
// A large block that folds, for what is required or what is optional. After posters.science.

defineProps<{
  title: string;
  description: string;
  icon: string;
  badge: string;
  required?: boolean;
}>();

const open = defineModel<boolean>("open", { required: true });
</script>

<template>
  <section
    class="border-default bg-default overflow-hidden rounded-2xl border shadow-sm"
  >
    <div class="relative" :class="required ? 'bg-primary/10' : 'bg-elevated'">
      <div class="flex items-center gap-4 px-6 py-5">
        <div
          class="bg-default flex size-10 shrink-0 items-center justify-center rounded-xl"
        >
          <UIcon :name="icon" class="text-primary size-5" />
        </div>

        <div class="min-w-0 flex-1">
          <h2 class="flex flex-wrap items-center gap-2 text-lg font-semibold">
            <!-- The whole header can be clicked, but only the title is read out as the button. -->
            <button
              type="button"
              class="focus-visible:after:outline-primary cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2"
              :aria-expanded="open"
              @click="open = !open"
            >
              {{ title }}
            </button>

            <UBadge
              :label="badge"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </h2>

          <p class="text-toned mt-0.5">{{ description }}</p>
        </div>

        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
          :class="open ? 'rotate-180' : ''"
        />
      </div>
    </div>

    <div v-show="open" class="border-default space-y-6 border-t p-4 sm:p-6">
      <slot />
    </div>
  </section>
</template>
