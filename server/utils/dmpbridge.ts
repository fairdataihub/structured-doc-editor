import type { H3Event } from "h3";

// This app's server passes uploads and status checks on to the DMP Bridge API, which runs next
// to it (on the GPU server it is only reachable from inside). See nuxt.config.ts for the settings.

/** Answers a browser's preflight. True when the request was a preflight and is answered. */
export function handleExtractionCors(event: H3Event) {
  const origins = useRuntimeConfig(event)
    .corsOrigins.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  // No origins set: only this site's own pages call the API, and they need no CORS.
  if (!origins.length) return false;

  return handleCors(event, {
    origin: origins,
    methods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  });
}

/** Sends a request to the DMP Bridge API and answers with its status and JSON body. */
export async function forwardToExtraction(
  event: H3Event,
  path: string,
  init: RequestInit & { duplex?: "half" },
) {
  const base = useRuntimeConfig(event).dmpbridgeApi.replace(/\/+$/, "");

  let response: Response;

  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      signal: AbortSignal.timeout(60_000),
    });
  } catch (error) {
    console.error("[extraction] the DMP Bridge API can't be reached", error);
    setResponseStatus(event, 502);

    return {
      detail:
        "The extraction service can't be reached right now. Please try again in a few minutes.",
    };
  }

  setResponseStatus(event, response.status);

  try {
    return await response.json();
  } catch {
    return {
      detail: "The extraction service gave an answer that can't be read.",
    };
  }
}
