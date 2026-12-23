/**
 * Turns the Notion roadmap board into what customers are allowed to see.
 *
 * The board also holds internal notes (Why, Outcome, Reach, Impact), so this
 * is an allow-list: only the fields on RoadmapItem ever leave the server.
 * Never spread a Notion page into the result.
 */
import { createHash } from 'node:crypto'

export type RoadmapStage = 'later' | 'next' | 'now' | 'testing' | 'shipped'

export interface RoadmapItem {
  /** Stable across renames, so a followed item is still found. */
  id: string
  title: string
  note: string | null
  stage: RoadmapStage
  /** Which of the app's slide chips it wears. */
  type: string | null
  /** YYYY-MM-DD the item joined the board. */
  added: string
}

const STAGES: Record<string, RoadmapStage> = {
  later: 'later',
  next: 'next',
  now: 'now',
  testing: 'testing',
  shipped: 'shipped',
}

/** Any other tag on the board stays private. */
const TYPES = [
  'Song', 'Hymn', 'Bible', 'Text', 'Media', 'Presentation',
  'Interlude', 'Camera', 'Countdown', 'Time', 'Pillar', 'Live', 'App',
]

/** "no-public", "No Public" and "no_public" all hide an item. */
const isHiddenTag = (tag: string) => tag.toLowerCase().replace(/[^a-z]/g, '') === 'nopublic'

const plainText = (parts?: { plain_text?: string }[]) =>
  (parts ?? []).map((part) => part.plain_text ?? '').join('').trim()

export const publicId = (pageId: string) =>
  createHash('sha256').update(pageId.replace(/-/g, '')).digest('hex').slice(0, 10)

/** The public version of one Notion page, or null when it must not be shown. */
export const toRoadmapItem = (page: any): RoadmapItem | null => {
  const props = page?.properties ?? {}

  // Without the Tags column there is no way to tell what is private, so stop
  // rather than show everything. This happens if the column gets renamed.
  if (!Array.isArray(props.Tags?.multi_select)) {
    throw new Error('Roadmap: the "Tags" column is missing in Notion')
  }
  const tags: string[] = props.Tags.multi_select.map((tag: { name: string }) => tag.name)
  if (tags.some(isHiddenTag) || page.archived || page.in_trash) return null

  const stage = STAGES[(props.Stage?.status?.name ?? '').toLowerCase()]
  const title = plainText(props['Public title']?.rich_text) || plainText(props.Name?.title)
  if (!stage || !title) return null

  return {
    id: publicId(page.id),
    title,
    note: plainText(props['Public note']?.rich_text) || null,
    stage,
    type: tags.find((tag) => TYPES.includes(tag)) ?? null,
    added: String(page.created_time ?? '').slice(0, 10),
  }
}
