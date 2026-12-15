<script setup lang="ts">
// The start page: what DMP Bridge is, the way into step 1, and one card per step.

definePageMeta({ layout: false, colorMode: "light" });

useSeoMeta({ title: "Home" });

const REPO = "https://github.com/fairdataihub/dmpbridge";

// One card per step of the /import flow, in the same order.
const STEP_CARDS = [
  {
    lead: "Upload",
    rest: "your PDF",
    icon: "i-lucide-file-up",
    text: "Drop in a DMP from any funder, up to 20 MB. The sections and datasets are found in under a minute.",
  },
  {
    lead: "Review",
    rest: "the structure",
    icon: "i-lucide-list-tree",
    text: "Check the title, sections, questions and answers. Fix, move or relabel anything that was read wrong.",
  },
  {
    lead: "Check",
    rest: "the metadata",
    icon: "i-lucide-database",
    text: "Go through the datasets and other maDMP fields found in the plan, and fill in what is missing.",
  },
  {
    lead: "Export",
    rest: "DMP Tool JSON",
    icon: "i-lucide-file-json",
    text: "Copy or download the full plan, ready to import and keep building on instead of starting over.",
  },
] as const;

// The same steps as items for UTimeline: "Step N", the title, the text and the icon.
const TIMELINE_ITEMS = STEP_CARDS.map((card, i) => ({
  date: `Step ${i + 1}`,
  title: `${card.lead} ${card.rest}`,
  description: card.text,
  icon: card.icon,
  value: i,
}));
</script>

<template>
  <div class="home bg-default flex min-h-dvh flex-col">
    <a
      href="#home-main"
      class="focus:bg-default sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:p-2"
    >
      Skip to main content
    </a>

    <header
      class="border-default bg-default/80 sticky top-0 z-10 border-b backdrop-blur"
    >
      <div
        class="mx-auto flex h-16 max-w-6xl items-center justify-between px-6"
      >
        <NuxtLink
          to="/"
          class="text-xl font-bold tracking-tight"
          aria-label="DMP Bridge, home"
        >
          DMP <span class="text-primary">Bridge</span>
        </NuxtLink>
      </div>
    </header>

    <main id="home-main" class="flex-1">
      <section
        aria-labelledby="home-title"
        class="mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 pb-20 text-center sm:pt-32"
      >
        <h1
          id="home-title"
          class="text-highlighted text-5xl font-bold tracking-tight sm:text-7xl"
        >
          DMP <span class="text-primary">Bridge</span>
        </h1>

        <p
          class="text-toned mt-6 max-w-3xl text-lg leading-relaxed text-pretty"
        >
          Data Management Plans (DMPs) are commonly required by funders with
          every grant proposal, but the formats and requirements imposed by each
          funder keep evolving, and no two funders’ PDFs are structured the same
          way. DMP Bridge is an open-source (MIT License), Python-based pipeline
          that converts any DMP PDF, regardless of funder format, into the
          <ULink
            to="https://dmptool.org/"
            target="_blank"
            class="text-primary font-medium underline underline-offset-4"
            >DMP Tool<span class="sr-only"> (opens in a new tab)</span></ULink
          >
          JSON format, unlocking the ability to import, edit, and continue
          expanding existing DMPs rather than starting from scratch. You can
          learn more about the project at
          <ULink
            to="https://fairdataihub.org/dmp-bridge"
            target="_blank"
            class="text-primary font-medium underline underline-offset-4"
            >fairdataihub.org/dmp-bridge<span class="sr-only">
              (opens in a new tab)</span
            ></ULink
          >.
        </p>

        <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
          <UButton
            to="/import"
            color="neutral"
            size="xl"
            class="px-10 font-semibold"
            label="Get started"
            trailing-icon="i-lucide-arrow-right"
          />

          <UButton
            :to="REPO"
            target="_blank"
            color="neutral"
            variant="outline"
            size="xl"
            class="px-5"
            icon="i-lucide-github"
            label="View on GitHub"
          />
        </div>
      </section>

      <section
        aria-labelledby="home-steps"
        class="mx-auto max-w-3xl px-6 pb-24"
      >
        <h2 id="home-steps" class="sr-only">How it works</h2>

        <p class="text-highlighted mb-6 text-center text-base font-medium">
          DMP Bridge helps you transform your static DMP into a
          machine-actionable one in 4 steps:
        </p>

        <!-- The steps on a Nuxt UI timeline, in its own style. Its value is the last step, so
             every icon shows in navy; all text uses the dark greys that pass WCAG AA. -->
        <UTimeline
          :items="TIMELINE_ITEMS"
          :default-value="TIMELINE_ITEMS.length - 1"
          color="primary"
          size="lg"
          class="mx-auto max-w-2xl"
          :ui="{
            wrapper: 'pb-8',
            date: 'text-toned text-xs font-medium tracking-wide uppercase',
            title: 'text-highlighted mt-0.5 text-base font-semibold',
            description: 'text-toned mt-1 text-sm leading-relaxed',
          }"
        >
          <template #title="{ item }">
            <h3>{{ item.title }}</h3>
          </template>
        </UTimeline>
      </section>
    </main>

    <footer class="border-default border-t">
      <div
        class="text-toned mx-auto flex max-w-6xl justify-end px-6 py-6 text-sm"
      >
        <span>MIT License</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* The navy of the logo, as in the /import flow. */
.home {
  --ui-primary: #244f91;
}
</style>
