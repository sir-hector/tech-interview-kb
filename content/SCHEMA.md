# Content format

One JSON file per category: `content/<domain>/<category-slug>.json`.
`domain` is one of: `frontend`, `backend`, `architecture`, `ai`.

```json
{
  "domain": "frontend",
  "category": "Rendering i hydracja",
  "categorySlug": "rendering",
  "questions": [
    {
      "id": "fe-rendering-hydration",
      "level": "mid",
      "question": "Czym jest hydracja (hydration) i dlaczego bywa kosztowna?",
      "questionEn": "What is hydration and why can it be expensive?",
      "answer": "Markdown, po polsku, terminy techniczne po angielsku. 4–15 zdań: definicja, jak działa, trade-offy, typowe pułapki, co chce usłyszeć rekruter.",
      "example": "Opcjonalnie: markdown z blokiem kodu (```ts ... ```) lub konkretnym scenariuszem.",
      "followUps": ["Opcjonalne pytania dodatkowe, które rekruter może zadać dalej."],
      "links": [{ "title": "React docs: hydrateRoot", "url": "https://react.dev/reference/react-dom/client/hydrateRoot" }],
      "tags": ["react", "ssr", "performance"],
      "source": "Opcjonalnie: np. \"DDD (Evans), rozdz. 6\" albo \"Enterprise Integration Patterns\""
    }
  ]
}
```

Rules:
- `id`: unique, kebab-case, prefixed with the domain (`fe-`, `be-`, `arch-`, `ai-`).
- `level`: `junior` | `mid` | `senior`. Junior = fundamentals you must know to get hired;
  mid = can explain trade-offs and debug; senior = internals, architecture, edge cases, leading decisions.
- `links`: only real URLs that were seen in search results or fetched pages (MDN, web.dev, react.dev,
  official docs, martinfowler.com, microservices.io, enterpriseintegrationpatterns.com, etc.). Never invent URLs.
  0–3 links per question.
- `answer` and `example` are markdown strings (escape newlines as `\n` in JSON).
- Files must be valid JSON (check with `node -e "JSON.parse(require('fs').readFileSync(f,'utf8'))"`).
