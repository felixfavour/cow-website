/**
 * The public roadmap, read from the Notion "Roadmap board" and cached.
 *
 * Needs NOTION_ROADMAP_TOKEN: the secret of a Notion integration with read
 * access to that board. Without it (local dev, or before it is set up) the
 * committed snapshot is served instead.
 *
 * With a token, a failed read is an error rather than the snapshot: the
 * snapshot could still list something that has since been tagged no-public.
 */
import snapshot from '../data/roadmap-snapshot.json'
import { toRoadmapItem, type RoadmapItem } from '../utils/roadmap'

const DATA_SOURCE = process.env.NOTION_ROADMAP_DATA_SOURCE || '41ac5122-64dc-81f6-ba0f-000bcf2132a0'

const readBoard = async (token: string) => {
  const items: RoadmapItem[] = []
  let cursor: string | undefined

  do {
    const page = await $fetch<{ results: any[]; has_more: boolean; next_cursor: string | null }>(
      `https://api.notion.com/v1/data_sources/${DATA_SOURCE}/query`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2025-09-03' },
        body: {
          page_size: 100,
          start_cursor: cursor,
          // Unranked items come last, newest first.
          sorts: [
            { property: 'Rank', direction: 'ascending' },
            { timestamp: 'created_time', direction: 'descending' },
          ],
        },
        timeout: 8000,
      }
    )
    for (const row of page.results) {
      const item = toRoadmapItem(row)
      if (item) items.push(item)
    }
    cursor = page.has_more ? page.next_cursor ?? undefined : undefined
  } while (cursor)

  return items
}

export default defineCachedEventHandler(
  async (): Promise<{ items: RoadmapItem[] }> => {
    const token = process.env.NOTION_ROADMAP_TOKEN
    if (!token) return { items: snapshot as RoadmapItem[] }

    try {
      return { items: await readBoard(token) }
    } catch (error: any) {
      // The message only: the full error carries the request and its token.
      console.error('Could not read the Notion roadmap:', error?.message)
      throw createError({ statusCode: 502, statusMessage: 'Roadmap unavailable' })
    }
  },
  {
    // Short, so an item tagged no-public drops off the site within minutes.
    maxAge: 60 * 5,
    staleMaxAge: 60 * 10,
    name: 'roadmap',
    // Change this when RoadmapItem changes, so an old shape is never served.
    getKey: () => 'board-pillar',
  }
)
