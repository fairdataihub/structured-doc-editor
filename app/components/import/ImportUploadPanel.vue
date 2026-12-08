<script setup lang="ts">
// Step 1. A PDF goes to the extraction service; the page shows how far it has got, then opens the
// structure step. The two samples are already extracted and open at once. A file dropped
// outside the drop zone is ignored rather than opened by the browser.

const { SAMPLES, loadExtraction, loadSample } = useDmpImport();

const SAMPLE_KEYS: ImportSampleKey[] = ["nih", "nsf"];

const file = ref<File | null>(null);
const busy = ref<{ name: string; status: string; upload: boolean } | null>(
  null,
);
const error = ref("");
const seconds = ref(0);

let controller: AbortController | null = null;
let clock: ReturnType<typeof setInterval> | undefined;

function start(name: string, status: string, upload: boolean) {
  error.value = "";
  busy.value = { name, status, upload };
  seconds.value = 0;
  clock = setInterval(() => seconds.value++, 1000);
}

function stop() {
  busy.value = null;
  controller = null;
  clearInterval(clock);
}

async function openSample(key: ImportSampleKey) {
  if (busy.value) return;

  start(
    `${SAMPLES[key].label} DMP sample (${SAMPLES[key].file})`,
    "Extracting the structure…",
    false,
  );

  try {
    await loadSample(key);
    await navigateTo("/import/structure");
  } catch {
    error.value = "The sample could not be loaded. Please try again.";
  } finally {
    stop();
  }
}

async function upload(picked: File) {
  if (busy.value) return;

  const problem = pdfProblem(picked);

  if (problem) {
    error.value = problem;

    return;
  }

  controller = new AbortController();

  const { signal } = controller;

  start(picked.name, "Uploading…", true);

  try {
    const result = await extractPdf(
      picked,
      (job) => {
        if (busy.value) busy.value.status = extractionStatus(job);
      },
      signal,
    );

    loadExtraction(result, picked.name);
    await navigateTo("/import/structure");
  } catch (caught) {
    if (!signal.aborted) {
      error.value =
        caught instanceof ExtractionError && caught.message
          ? caught.message
          : "Something went wrong while reading this PDF. Please try again.";
    }
  } finally {
    stop();
  }
}

// Picking a file starts the upload. The picker is emptied, so the same file can be picked again.
watch(file, (picked) => {
  if (!picked) return;

  file.value = null;
  upload(picked);
});

/** Stops waiting. The service may still finish the job, but nobody asks for it any more. */
function cancel() {
  controller?.abort();
}

onBeforeUnmount(() => {
  cancel();
  clearInterval(clock);
});

const elapsed = computed(
  () =>
    `${Math.floor(seconds.value / 60)}:${String(seconds.value % 60).padStart(2, "0")}`,
);
</script>

<template>
  <div
    class="grid flex-1 place-items-center p-6"
    @dragover.prevent
    @drop.prevent
  >
    <UCard class="w-full max-w-xl" :ui="{ body: 'p-8 sm:p-8' }">
      <div v-if="busy" class="py-8 text-center">
        <UIcon
          name="i-lucide-loader-circle"
          class="text-primary mb-3 size-9 motion-safe:animate-spin"
          aria-hidden="true"
        />

        <p class="font-semibold break-words">{{ busy.name }}</p>

        <p role="status" class="mt-1">{{ busy.status }}</p>

        <template v-if="busy.upload">
          <p class="text-muted mt-4 text-xs">
            This usually takes under a minute.
            <span class="tabular-nums">{{ elapsed }}</span>
          </p>

          <UButton
            class="mt-4"
            color="neutral"
            variant="outline"
            label="Cancel"
            @click="cancel"
          />
        </template>
      </div>

      <div v-else class="flex flex-col items-center gap-4 text-center">
        <UIcon
          name="i-lucide-file-text"
          class="text-primary size-12"
          aria-hidden="true"
        />

        <h1 class="text-xl font-semibold tracking-tight">
          Upload your Data Management Plan
        </h1>

        <UFileUpload
          v-model="file"
          accept="application/pdf"
          label="Drop your PDF here, or choose one"
          description="PDF, up to 20 MB"
          class="min-h-32 w-full"
        />

        <UAlert
          v-if="error"
          color="error"
          variant="subtle"
          :title="error"
          role="alert"
        />

        <p class="text-muted text-sm">Or try a sample plan:</p>

        <div class="flex flex-wrap justify-center gap-2">
          <UButton
            v-for="key in SAMPLE_KEYS"
            :key="key"
            color="neutral"
            variant="outline"
            :label="`${SAMPLES[key].label} DMP sample`"
            @click="openSample(key)"
          />
        </div>

        <p class="text-muted text-xs">
          We find the title, sections, questions and answers in your plan. On
          the next page you check them and fix anything that's wrong.
        </p>
      </div>
    </UCard>
  </div>
</template>
