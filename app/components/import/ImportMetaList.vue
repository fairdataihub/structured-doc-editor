<script setup lang="ts">
// A list inside a form, to add to and remove from: one line of inputs per entry (affiliations), or a
// group of fields when there is more to it (distributions).

const props = defineProps<{
  list: MetaList;
  rda: RdaDocument;
  path: string;
}>();

const { announce, confirmAction } = useDmpImport();

// With every input open, the page has one more level of headings.
const level = inject(META_INPUTS_OPEN, false) ? 5 : 4;

// Written out, so the classes end up in the stylesheet.
const COLUMNS = ["", "", "sm:grid-cols-2", "sm:grid-cols-3"];

// Several inputs that belong together get a box of their own.
const boxed = computed(() => (props.list.row?.length ?? 0) > 1);

const root = useTemplateRef("root");

const count = computed(() => metaCount(props.rda, props.path));
const noun = computed(() => metaNoun(props.list.label));

// Keeps each entry's inputs with it when one before it is removed.
const keys = ref<number[]>([]);
let nextKey = 0;

watch(
  count,
  (length) => {
    while (keys.value.length < length) keys.value.push(nextKey++);

    keys.value.length = length;
  },
  { immediate: true, flush: "sync" },
);

const pathOf = (i: number) => metaPath(props.path, i);

/** The list in the JSON, holding every entry the form shows. */
function stored() {
  const entries = [...metaEntries(props.rda, props.path)];

  while (entries.length < count.value)
    entries.push(metaNew(metaPath(props.path, 0)));

  metaSet(props.rda, props.path, entries);

  return metaGet(props.rda, props.path) as object[];
}

async function add() {
  const i = stored().push(metaNew(metaPath(props.path, 0))) - 1;

  await nextTick();
  root.value
    ?.querySelector(`:scope > [data-entry="${i}"]`)
    ?.querySelector<HTMLElement>("input, textarea, [role=combobox]")
    ?.focus();
}

async function remove(i: number) {
  // A line is quickly typed again; a whole group isn't.
  if (props.list.card && metaFilled(metaGet(props.rda, pathOf(i)))) {
    const ok = await confirmAction({
      title: `Delete ${noun.value} ${i + 1}?`,
      confirmLabel: "Delete",
      danger: true,
    });

    if (!ok) return;
  }

  keys.value.splice(i, 1);
  stored().splice(i, 1);
  announce(`${props.list.label} deleted`);

  await nextTick();
  root.value?.querySelector<HTMLElement>(":scope > [data-add-entry]")?.focus();
}
</script>

<template>
  <div ref="root" class="space-y-2">
    <template v-if="list.row">
      <div
        v-for="(key, i) in keys"
        :key="key"
        :data-entry="i"
        class="flex items-start gap-2"
        :class="boxed ? 'border-default rounded-xl border p-4' : ''"
      >
        <div
          class="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-2"
          :class="COLUMNS[list.row.length]"
        >
          <ImportMetaField
            v-for="field in list.row"
            :key="field.path"
            :field="{
              ...field,
              label: i ? `${field.label} ${i + 1}` : field.label,
              required: field.required && !i,
            }"
            :rda="rda"
            :path="metaPath(pathOf(i), field.path)"
            :hide-label="i > 0 && !boxed"
          />
        </div>

        <!-- Level with the inputs, which have their label above them on the first line. -->
        <UButton
          v-if="keys.length > 1"
          color="error"
          variant="outline"
          icon="i-lucide-trash-2"
          :class="!i || boxed ? 'mt-6' : ''"
          :aria-label="`Delete ${noun} ${i + 1}`"
          @click="remove(i)"
        />
      </div>
    </template>

    <template v-else>
      <ImportMetaBox
        v-for="(key, i) in keys"
        :key="key"
        :data-entry="i"
        :title="`${list.label} ${i + 1}`"
        :level="level"
        nested
        :remove-label="keys.length > 1 ? `Delete ${noun} ${i + 1}` : undefined"
        @remove="remove(i)"
      >
        <ImportMetaItems
          :items="list.card ?? []"
          :rda="rda"
          :prefix="pathOf(i)"
          flat
        />
      </ImportMetaBox>
    </template>

    <UButton
      data-add-entry
      variant="outline"
      block
      size="sm"
      icon="i-lucide-plus"
      :label="`Add ${noun}`"
      @click="add"
    />
  </div>
</template>
