// GET /up: health check. kamal-proxy sends traffic to a new deploy once this answers.

export default defineEventHandler(() => ({ status: "ok" }));
