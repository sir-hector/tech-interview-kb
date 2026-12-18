import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { duplicateIds, validateContentFile } from "./content";
import type { ContentFile } from "./types";

const root = join(import.meta.dirname, "..", "content");
const files = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".json"))
  .map((name) => ({ name, text: readFileSync(join(root, name), "utf8") }));

describe("content/", () => {
  it.each(files)("$name is valid", ({ name, text }) => {
    const parsed = JSON.parse(text);
    expect(validateContentFile(parsed, name)).toEqual([]);
    expect(name.startsWith(`${parsed.domain}/`)).toBe(true);
  });

  it("has unique question ids", () => {
    expect(duplicateIds(files.map((f) => JSON.parse(f.text) as ContentFile))).toEqual([]);
  });
});

describe("validateContentFile", () => {
  it("reports missing fields and bad levels", () => {
    const errors = validateContentFile(
      { domain: "frontend", category: "X", categorySlug: "x", questions: [{ id: "a", level: "guru", question: "q" }] },
      "f.json",
    );
    expect(errors).toEqual(['f.json: questions[0] (a): bad level "guru"', "f.json: questions[0] (a): missing answer"]);
  });
});
