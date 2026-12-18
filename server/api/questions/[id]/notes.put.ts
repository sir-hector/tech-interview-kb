export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;
  const { notes } = await readBody<{ notes: string }>(event);
  if (typeof notes !== "string") throw createError({ statusCode: 400, statusMessage: "Bad notes" });
  requireQuestion(id);
  upsertProgress(id, { notes });
  return { ok: true };
});
