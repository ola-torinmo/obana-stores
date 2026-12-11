import { MedusaService } from "@medusajs/framework/utils"
import {
  JournalArticle,
  JournalAuthor,
  JournalCategory,
  JournalSubscriber,
} from "./models"

class JournalModuleService extends MedusaService({
  JournalArticle,
  JournalAuthor,
  JournalCategory,
  JournalSubscriber,
}) {}

export default JournalModuleService
