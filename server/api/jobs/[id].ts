// GET /api/jobs/:id: a job's status, and its result once it is done, from the DMP Bridge API.

export default defineEventHandler(async (event) => {
  if (handleExtractionCors(event)) return;

  assertMethod(event, "GET");

  const id = getRouterParam(event, "id") ?? "";

  // Job ids are 32 hex characters; anything else can't be one.
  if (!/^[0-9a-f]{32}$/.test(id)) {
    setResponseStatus(event, 404);

    return { detail: "This job doesn't exist." };
  }

  return forwardToExtraction(event, `/jobs/${id}`, { method: "GET" });
});
