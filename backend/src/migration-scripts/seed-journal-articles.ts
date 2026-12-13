import { ExecArgs } from "@medusajs/framework/types"
import { loadJournalContent } from "../scripts/seed-journal"

/**
 * Adds the starter Journal categories, authors and articles. Runs once, during
 * `medusa db:migrate`. Only adds what is missing: anything already in the
 * Journal is left alone. Articles awaiting review are added as drafts.
 */
export default async function seedJournalArticles({ container }: ExecArgs) {
  await loadJournalContent(container, { overwrite: false })
}
