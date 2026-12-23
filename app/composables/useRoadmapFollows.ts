/**
 * The roadmap items this visitor follows, kept on their device.
 *
 * Each one is stored with the stage it was in when last seen, so the page can
 * say what has moved since.
 */
const STORAGE_KEY = "cow:roadmap-follows"

export const useRoadmapFollows = () => {
  const follows = useState<Record<string, string>>("roadmap-follows", () => ({}))

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(follows.value))
    } catch {
      // Storage unavailable: following still works until the page closes.
    }
  }

  /** Call once mounted; the server can't know what a visitor follows. */
  const restore = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
      if (stored && typeof stored === "object" && !Array.isArray(stored)) follows.value = stored
    } catch {
      // Nothing usable stored, so start empty.
    }
  }

  const isFollowed = (id: string) => Object.hasOwn(follows.value, id)

  /** Returns true when the item is now followed. */
  const toggle = (id: string, stage: string) => {
    const next = { ...follows.value }
    const on = !Object.hasOwn(next, id)
    if (on) next[id] = stage
    else delete next[id]
    follows.value = next
    save()
    return on
  }

  /** Mark the given items as seen in the stage they are in now. */
  const markSeen = (items: { id: string; stage: string }[]) => {
    const next = { ...follows.value }
    for (const item of items) if (Object.hasOwn(next, item.id)) next[item.id] = item.stage
    follows.value = next
    save()
  }

  return { follows, restore, isFollowed, toggle, markSeen }
}
