import { STATUSES, type Status } from "#shared/types";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;
  const { status } = await readBody<{ status: Status }>(event);
  if (!STATUSES.includes(status)) throw createError({ statusCode: 400, statusMessage: "Bad status" });
  requireQuestion(id);
  upsertProgress(id, { status });
  return { ok: true };
});
