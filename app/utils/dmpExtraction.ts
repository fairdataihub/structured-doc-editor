// Step 1 with a real PDF: upload it to the extraction service, then ask for the job's status every
// few seconds until the extracted plan is ready. The service runs one PDF at a time, so a job may
// first wait for others.

export const MAX_PDF_BYTES = 20 * 1024 * 1024;

const POLL_MS = 2000;
// A plan takes about 30 seconds, more while others wait; past this something is wrong.
const GIVE_UP_MS = 20 * 60 * 1000;
// Status checks that fail in a row (e.g. a dropped connection) before giving up.
const MAX_MISSED_CHECKS = 5;

export interface ExtractionJob {
  id: string;
  status: "queued" | "running" | "done" | "failed";
  stage: "reading" | "narrative" | "rda" | null;
  position: number;
  error: string | null;
  result: (ExtractionJson & RdaDocument) | null;
}

export class ExtractionError extends Error {}

/** What the user sees while the job runs. */
export function extractionStatus(job: ExtractionJob) {
  if (job.status === "queued") {
    return job.position > 0
      ? `Waiting for ${job.position} other plan${job.position === 1 ? "" : "s"} to finish…`
      : "Starting…";
  }

  return {
    reading: "Reading the PDF…",
    narrative: "Finding the sections, questions and answers…",
    rda: "Finding the datasets…",
  }[job.stage ?? "reading"];
}

/** Why a file can't be sent, or "" when it can. */
export function pdfProblem(file: File) {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
    return "This file isn't a PDF.";
  }

  if (file.size > MAX_PDF_BYTES) return "The PDF is larger than 20 MB.";

  return "";
}

function detailOf(error: unknown) {
  const data = (error as { data?: { detail?: unknown } })?.data;

  return typeof data?.detail === "string" ? data.detail : "";
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);

    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/**
 * Uploads `file` and resolves with the extracted plan. `onUpdate` gets each status the service
 * reports. Rejects with an {@link ExtractionError} whose message is written for the user, or with
 * the abort reason when `signal` is aborted.
 */
export async function extractPdf(
  file: File,
  onUpdate: (job: ExtractionJob) => void,
  signal: AbortSignal,
) {
  const site = useRuntimeConfig().public.extractionSite.replace(/\/+$/, "");
  const form = new FormData();

  form.append("file", file);

  let job: ExtractionJob;

  try {
    job = await $fetch<ExtractionJob>(`${site}/api/jobs`, {
      method: "POST",
      body: form,
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw signal.reason;

    throw new ExtractionError(
      detailOf(error) ||
        "The PDF couldn't be sent. Check your connection and try again.",
    );
  }

  const started = Date.now();
  let missed = 0;

  onUpdate(job);

  while (job.status === "queued" || job.status === "running") {
    if (Date.now() - started > GIVE_UP_MS) {
      throw new ExtractionError(
        "Reading this PDF is taking too long. Please try again later.",
      );
    }

    await wait(POLL_MS, signal);

    try {
      job = await $fetch<ExtractionJob>(`${site}/api/jobs/${job.id}`, {
        signal,
      });
      missed = 0;
      onUpdate(job);
    } catch (error) {
      if (signal.aborted) throw signal.reason;

      const status = (error as { status?: number })?.status;

      // The job is gone: the service restarted, or the result expired.
      if (status === 404) throw new ExtractionError(detailOf(error));

      if (++missed >= MAX_MISSED_CHECKS) {
        throw new ExtractionError(
          detailOf(error) ||
            "The extraction service stopped answering. Please try again.",
        );
      }
    }
  }

  if (job.status === "failed" || !job.result) {
    throw new ExtractionError(
      job.error || "Something went wrong while reading this PDF.",
    );
  }

  return job.result;
}
