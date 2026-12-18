// Load content/ into SQLite when the server starts.
export default defineNitroPlugin(() => {
  const r = syncContent();
  console.log(`[content] ${r.questions} pytań z ${r.files} plików`);
  for (const e of r.errors) console.warn(`[content] ${e}`);
});
