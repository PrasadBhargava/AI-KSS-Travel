# Spec: M? · <short name>

> One sentence: what this milestone adds and when it's due.

**Owner:** <name> · **Due:** <session / time> · **Catch-up branch:** `cp-?-<name>`

---

## 1. Goal 🎯

What the user can do after this milestone that they couldn't do before.

> **Analogy:** <an everyday comparison that makes the idea click>

## 2. Who it's for

| | |
| --- | --- |
| Who | |
| Their problem | |
| What "good" means to them | |

## 3. User story

> As a **<who>**, I want to **<do what>**, so that **<why>**.

## 4. The flow

```mermaid
flowchart LR
  A["User does X"] --> B["App does Y"] --> C["User sees Z"]
```

## 5. Requirements

| Item | Requirement |
| --- | --- |
| UI | |
| API route | `app/api/<name>/route.ts`: input, output, Zod schemas |
| Model call | Prompt outline; structured output schema |
| Data | Which `data/*.json` files are used, and how |

## 6. Acceptance criteria

- [ ] <observable, testable statement>
- [ ] `npm run lint` and `npm run build` pass (build with no API key)
- [ ] Passes `docs/critic-checklist.md`

## 7. Security rules

- The key is read only in server code under `app/api/**`.
- <anything specific to this milestone>

## 8. Out of scope

- <things deliberately left for later milestones>

## 9. Common problems and fixes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| | | |

## 10. How we verify

1. <step>

## 11. Open questions

- <question, with the trade-off>
