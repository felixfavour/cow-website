// A gift link is as good as the gift, and a checkout id can fetch it, so
// neither may reach analytics.

const GIFT_CODE = /(\/gift\/)(?!thanks(?:[/?#]|$))[\w-]+/g
const CHECKOUT_ID = /([?&]checkout_id=)[^&#]*/g

export const scrubGiftUrl = (value: string) => value.replace(GIFT_CODE, "$1:code").replace(CHECKOUT_ID, "$1redacted")

/** Scrubs every address in an analytics event's properties, nested ones too. */
export const scrubGiftUrls = <T>(value: T): T => {
  if (typeof value === "string") return scrubGiftUrl(value) as T
  if (Array.isArray(value)) return value.map(scrubGiftUrls) as T
  if (value && Object.getPrototypeOf(value) === Object.prototype)
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, scrubGiftUrls(item)])) as T
  return value
}

/** Pages whose own address holds a gift. */
export const isPrivateGiftPath = (path: string) => /^\/gift\/[^/]+/.test(path)
