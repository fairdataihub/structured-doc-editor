<script setup lang="ts">
// The whole metadata of a plan, a card per topic. It edits the RDA JSON it is given.

const props = defineProps<{
  rda: RdaDocument;
  /** Every input is on the page at once, instead of text with Edit buttons. */
  inputsOpen?: boolean;
}>();

provide(META_INPUTS_OPEN, props.inputsOpen);

const { metaOpen } = useDmpImport();

const gaps = computed(() => metaGaps(props.rda));

// With every input open the page is long, so what is optional starts folded.
const BLOCKS = [
  {
    id: "required" as const,
    title: "Mandatory information",
    badge: "Required",
    icon: "i-lucide-clipboard-list",
    description:
      "The plan, its contact and its research outputs. Fields marked with * have to be filled in.",
    sections: META_SECTIONS.filter((section) => !section.optional),
  },
  {
    id: "optional" as const,
    title: "Additional information",
    badge: "Optional",
    icon: "i-lucide-layers",
    description:
      "Contributors, funding and more. More detail makes the plan more useful.",
    sections: META_SECTIONS.filter((section) => section.optional),
  },
];

const blockOpen = reactive({ required: true, optional: false });

async function goTo(gap: MetaGap) {
  metaOpen.add(gap.section);
  blockOpen[gap.section.optional ? "optional" : "required"] = true;
  await nextTick();

  const input = document.getElementById(gap.path);

  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  input?.scrollIntoView({
    behavior: smooth ? "smooth" : "auto",
    block: "center",
  });
  input?.focus({ preventScroll: true });
}

// Sections are the same for every plan, so one left open would still be open for the next.
watch(
  () => props.rda,
  () =>
    META_SECTIONS.forEach((section) =>
      props.inputsOpen ? metaOpen.add(section) : metaOpen.delete(section),
    ),
  { immediate: true },
);
</script>

<template>
  <div class="mx-auto max-w-225 space-y-5">
    <div>
      <h1 class="text-xl font-semibold tracking-tight">Review metadata</h1>

      <p class="text-toned mt-1.5">
        Check what was found in the plan.
        {{
          inputsOpen
            ? "Fill in what is missing. Fields marked with * are required."
            : "Select Edit to change something or fill in what is missing."
        }}
      </p>
    </div>

    <UAlert
      v-if="gaps.length"
      color="error"
      variant="outline"
      icon="i-lucide-circle-alert"
      :title="
        gaps.length === 1
          ? '1 required field is empty'
          : `${gaps.length} required fields are empty`
      "
      :ui="{ root: 'bg-default' }"
    >
      <template #description>
        <ul class="flex flex-wrap gap-x-4 gap-y-1">
          <li v-for="gap in gaps" :key="gap.path">
            <button
              type="button"
              class="text-highlighted cursor-pointer underline underline-offset-2"
              @click="goTo(gap)"
            >
              {{ gap.label }}
            </button>
          </li>
        </ul>
      </template>
    </UAlert>

    <template v-if="inputsOpen">
      <ImportMetaBlock
        v-for="{ id, sections, ...block } in BLOCKS"
        :key="id"
        v-model:open="blockOpen[id]"
        v-bind="block"
        :required="id === 'required'"
      >
        <ImportMetaSection
          v-for="section in sections"
          :key="section.id"
          :section="section"
          :rda="rda"
        />
      </ImportMetaBlock>
    </template>

    <template v-else>
      <ImportMetaSection
        v-for="section in META_SECTIONS"
        :key="section.id"
        :section="section"
        :rda="rda"
      />
    </template>
  </div>
</template>
