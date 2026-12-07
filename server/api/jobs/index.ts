// POST /api/jobs: a PDF upload (form field "file"), passed on to the DMP Bridge API as it comes.
// The API checks it (PDF, size) and answers at once with the job's id.

// The API takes PDFs up to 20 MB; the form around the file adds a little.
const MAX_BODY_BYTES = 21 * 1024 * 1024;

export default defineEventHandler(async (event) => {
  if (handleExtractionCors(event)) return;

  assertMethod(event, "POST");

  const length = Number(getRequestHeader(event, "content-length"));

  if (length > MAX_BODY_BYTES) {
    setResponseStatus(event, 413);

    return { detail: "The PDF is larger than 20 MB." };
  }

  return forwardToExtraction(event, "/jobs", {
    method: "POST",
    headers: { "content-type": getRequestHeader(event, "content-type") ?? "" },
    body: getRequestWebStream(event),
    duplex: "half",
  });
});
