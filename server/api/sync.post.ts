// Re-read content/ without restarting the server (after editing or adding JSON files).
export default defineEventHandler(() => syncContent());
