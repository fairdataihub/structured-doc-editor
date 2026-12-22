<script setup lang="ts">
// A topic on a card: one set of values, or a list of entries. It is text to read, and its one Edit
// button turns all of it into inputs. With every input open, it is always a form, and it folds.

const props = defineProps<{ section: MetaSection; rda: RdaDocument }>();

const { announce, confirmAction, metaOpen } = useDmpImport();

const inputsOpen = inject(META_INPUTS_OPEN, false);
const open = computed(() => metaOpen.has(props.section));
const editing = computed(() => inputsOpen || open.value);

const root = useTemplateRef("root");
const list = computed(() => props.section.list);
const noun = computed(() => metaNoun(list.value?.label ?? ""));

const all = computed(() =>
  list.value ? metaEntries(props.rda, list.value.path) : [],
);

// The extraction may write an entry with nothing in it. As text there is nothing to show of it.
const entries = computed(() =>
  all.value
    .map((entry, i) => ({ entry, i }))
    .filter(({ entry }) => entry && (editing.value || metaFilled(entry))),
);

// Entries have no id of their own. This keeps each one's state with it when another is removed.
const keys = new WeakMap<object, number>();
let nextKey = 0;

function keyOf(entry: object) {
  const raw = toRaw(entry);

  if (!keys.has(raw)) keys.set(raw, nextKey++);

  return keys.get(raw)!;
}

const pathOf = (i: number) => metaPath(list.value?.path ?? "", i);
const nameOf = (i: number) =>
  list.value ? metaTitle(props.rda, list.value, i) : "";

function fold() {
  if (open.value) metaOpen.delete(props.section);
  else metaOpen.add(props.section);
}

function store(next: object[]) {
  if (list.value) metaSet(props.rda, list.value.path, next);
}

async function focus(selector: string) {
  await nextTick();
  root.value?.querySelector<HTMLElement>(selector)?.focus();
}

async function add() {
  if (!list.value) return;

  store([
    ...entries.value.map(({ entry }) => entry),
    metaNew(metaPath(list.value.path, 0)),
  ]);

  await focus(`[data-section-entry="${all.value.length - 1}"] input`);
}

async function remove(i: number) {
  if (metaFilled(all.value[i])) {
    const ok = await confirmAction({
      title: `Delete ${noun.value} “${nameOf(i)}”?`,
      confirmLabel: "Delete",
      danger: true,
    });

    if (!ok) return;
  }

  announce(`${list.value?.label} deleted`);
  store(all.value.filter((_, at) => at !== i));
  await focus("[data-add-section]");
}

async function edit() {
  metaOpen.add(props.section);
  await nextTick();

  // An empty list has nothing to edit yet, so it starts with a first entry.
  if (list.value && !entries.value.length) await add();
  else await focus("input, textarea, [role=combobox]");
}

async function done() {
  // What was added but never filled in goes again.
  if (list.value) {
    const { card } = list.value;

    store(all.value.filter(metaFilled));
    all.value.forEach((_, i) => metaTidy(props.rda, card, pathOf(i)));
  } else {
    metaTidy(props.rda, props.section.items ?? [], "");
  }

  metaOpen.delete(props.section);
  await focus("[data-edit]");
}
</script>

<template>
  <section
    v-if="inputsOpen"
    ref="root"
    :aria-labelledby="`meta-${section.id}`"
    class="border-default bg-default rounded-lg border shadow-sm"
  >
    <div class="relative flex items-center gap-4 p-4">
      <div class="min-w-0 flex-1">
        <h3 class="text-primary text-base font-semibold">
          <button
            :id="`meta-${section.id}`"
            type="button"
            class="focus-visible:after:outline-primary cursor-pointer text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2"
            :aria-expanded="open"
            @click="fold"
          >
            {{ section.title }}
          </button>
        </h3>

        <p class="text-toned">{{ section.description }}</p>
      </div>

      <UIcon
        name="i-lucide-chevron-down"
        class="size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
        :class="open ? 'rotate-180' : ''"
      />
    </div>

    <div v-show="open" class="border-default space-y-4 border-t p-4 sm:p-5">
      <template v-if="list">
        <ImportMetaBox
          v-for="{ entry, i } in entries"
          :key="keyOf(entry)"
          :data-section-entry="i"
          :title="`${list.label} ${i + 1}`"
          :level="4"
          :remove-label="`Delete ${noun} ${i + 1}`"
          @remove="remove(i)"
        >
          <ImportMetaItems
            :items="list.card"
            :rda="rda"
            :prefix="pathOf(i)"
            :flat="section.optional"
          />
        </ImportMetaBox>

        <UButton
          data-add-section
          variant="outline"
          block
          icon="i-lucide-plus"
          :label="`Add ${noun}`"
          @click="add"
        />
      </template>

      <ImportMetaItems
        v-else
        :items="section.items ?? []"
        :rda="rda"
        prefix=""
        :flat="section.optional"
      />
    </div>
  </section>

  <section
    v-else
    ref="root"
    :aria-labelledby="`meta-${section.id}`"
    class="border-default bg-default rounded-xl border px-5 py-4"
  >
    <!-- While editing, this stays in view, so Done is never far away in a long card. -->
    <div
      class="flex min-h-8 items-center gap-2.5"
      :class="
        editing
          ? 'border-default bg-default sticky top-0 z-10 -mx-5 -mt-4 rounded-t-xl border-b px-5 py-3'
          : ''
      "
    >
      <UIcon :name="section.icon" class="text-primary size-5 shrink-0" />

      <h2
        :id="`meta-${section.id}`"
        class="min-w-0 flex-1 text-base font-semibold"
      >
        {{ section.title }}
      </h2>

      <UButton
        v-if="editing"
        size="sm"
        label="Done"
        :aria-label="`Done editing ${metaNoun(section.title)}`"
        @click="done"
      />

      <UButton
        v-else
        data-edit
        color="neutral"
        variant="outline"
        size="sm"
        label="Edit"
        :aria-label="`Edit ${metaNoun(section.title)}`"
        @click="edit"
      />
    </div>

    <template v-if="list">
      <div v-if="editing" class="mt-4 space-y-4">
        <ImportMetaBox
          v-for="{ entry, i } in entries"
          :key="keyOf(entry)"
          :data-section-entry="i"
          :title="`${list.label} ${i + 1}`"
          :level="3"
          :remove-label="`Delete ${noun} ${i + 1}`"
          @remove="remove(i)"
        >
          <ImportMetaItems
            :items="list.card"
            :rda="rda"
            :prefix="pathOf(i)"
            flat
          />
        </ImportMetaBox>

        <UButton
          data-add-section
          variant="outline"
          block
          icon="i-lucide-plus"
          :label="`Add ${noun}`"
          @click="add"
        />
      </div>

      <template v-else>
        <div
          v-for="{ entry, i } in entries"
          :key="keyOf(entry)"
          class="border-default mt-3 border-t pt-3"
        >
          <h3 class="mb-3 font-semibold wrap-anywhere">{{ nameOf(i) }}</h3>

          <ImportMetaEntry
            :items="list.card"
            :rda="rda"
            :path="pathOf(i)"
            :title-path="list.titlePath"
          />
        </div>

        <p v-if="!entries.length" class="text-toned mt-2">
          No {{ metaNoun(list.plural) }} yet.
        </p>
      </template>
    </template>

    <ImportMetaItems
      v-else-if="editing"
      class="mt-4"
      :items="section.items ?? []"
      :rda="rda"
      prefix=""
      flat
    />

    <ImportMetaEntry
      v-else
      class="mt-3"
      :items="section.items ?? []"
      :rda="rda"
      path=""
    />
  </section>
</template>
