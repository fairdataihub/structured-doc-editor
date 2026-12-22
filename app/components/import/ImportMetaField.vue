<script setup lang="ts">
// One metadata field. Typing or picking updates the RDA JSON directly. A required field without a
// value is an error.

const props = defineProps<{
  field: MetaField;
  rda: RdaDocument;
  /** Where the value is in the RDA JSON, which is also the input's id. */
  path: string;
  /** For the second and later lines of a list, whose first one shows the label. */
  hideLabel?: boolean;
}>();

// A select can't hold an empty value, so "Not set" has its own and is stored as null.
const NOT_SET = "not-set";

const value = computed(() => metaGet(props.rda, props.path));

const save = (next: unknown) => metaSet(props.rda, props.path, next);

const text = computed({
  get: () => metaBlank(value.value),
  set: (next: string) => save(next.trim() ? next : null),
});

const choice = computed({
  get: () => text.value || NOT_SET,
  set: (next: string) => (text.value = next === NOT_SET ? "" : next),
});

const choices = computed({
  get: () => metaChoices(value.value),
  set: (next: string[]) => save(next),
});

const options = computed(() => {
  const known = metaOptions(props.field);

  // A value the list doesn't know stays in it, so it shows.
  metaChoices(value.value).forEach((choice) => {
    if (!known.some((option) => option.value === choice)) {
      known.push({ label: choice, value: choice });
    }
  });

  return props.field.multiple
    ? known
    : [{ label: "Not set", value: NOT_SET }, ...known];
});

// Dates can carry a time, which the date input can't show. Anything else ("2026") stays as text.
const date = computed({
  get: () => text.value.replace(/^(\d{4}-\d{2}-\d{2})[T ].*$/, "$1"),
  set: (next: string) => (text.value = next),
});

const isDate = computed(
  () => !date.value || /^\d{4}-\d{2}-\d{2}$/.test(date.value),
);

// A size is typed as "500 MB" and kept in bytes, so it is read once the user leaves the field.
const sizeError = ref("");
const size = ref("");

watch(value, (next) => (size.value = formatBytes(next)), { immediate: true });

function saveSize() {
  const bytes = parseBytes(size.value);

  sizeError.value =
    size.value.trim() && bytes === null
      ? "Enter a number and a unit, such as 500 MB."
      : "";

  if (sizeError.value) return;

  save(bytes);
  size.value = formatBytes(bytes);
}

// A half-typed address isn't a mistake yet, so what is wrong shows once the user leaves the field.
const typing = ref(false);

const error = computed(() => {
  if (typing.value) return undefined;

  return sizeError.value || metaError(props.field, value.value);
});

const placeholder = computed(() =>
  props.field.example ? `e.g. ${props.field.example}` : undefined,
);
</script>

<template>
  <UFormField
    :label="field.label"
    :required="field.required"
    :help="field.help"
    :error="error"
    :class="field.full ? 'sm:col-span-2' : ''"
    :ui="hideLabel ? { wrapper: 'sr-only', container: 'mt-0' } : {}"
    @input="typing = true"
    @focusout="typing = false"
  >
    <USelect
      v-if="field.kind === 'select' && field.multiple"
      :id="path"
      v-model="choices"
      multiple
      :items="options"
      placeholder="Choose one or more"
      class="w-full"
    />

    <USelectMenu
      v-else-if="field.search"
      :id="path"
      v-model="choice"
      value-key="value"
      :items="options"
      :search-input="{ placeholder: 'Search' }"
      class="w-full"
    />

    <USelect
      v-else-if="field.kind === 'select'"
      :id="path"
      v-model="choice"
      :items="options"
      class="w-full"
    />

    <UTextarea
      v-else-if="field.kind === 'area'"
      :id="path"
      v-model="text"
      autoresize
      :rows="2"
      :maxrows="8"
      class="w-full"
      :placeholder="placeholder"
    />

    <UInput
      v-else-if="field.kind === 'date'"
      :id="path"
      v-model="date"
      :type="isDate ? 'date' : 'text'"
      class="w-full"
    />

    <UInput
      v-else-if="field.kind === 'size'"
      :id="path"
      v-model="size"
      class="w-full"
      :placeholder="placeholder"
      @change="saveSize"
    />

    <UInput
      v-else
      :id="path"
      v-model="text"
      class="w-full"
      :placeholder="placeholder"
    />

    <!-- Only when there is one: with this slot filled, the help text doesn't show. -->
    <template v-if="error" #error>
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-circle-alert" class="size-4 shrink-0" />
        {{ error }}
      </span>
    </template>
  </UFormField>
</template>
