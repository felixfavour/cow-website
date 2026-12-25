// Everything the gift pages share: prices, paying through Bachs, and reading a
// gift from its link. Browser only: the API refuses our own server's requests.
import type { Bachs, BachsCheckoutEvent } from "@bachs/js"

export type GiftTier = "teams" | "teams_plus"
export type GiftStatus = "pending" | "paid" | "claimed" | "refunded"

export interface GiftOptions {
  enabled: boolean
  currency: string
  prices: Record<string, { teams: number; teams_plus?: number }>
}
export interface GiftOrder {
  tier: GiftTier
  currency: string
  giverName: string
  giverEmail: string
  note: string
  churchEmail?: string
}
export interface GiftReceipt {
  status: GiftStatus
  tier: GiftTier
  giverName: string
  note: string
  churchEmailed: boolean
  code?: string
}
export interface GiftView {
  status: GiftStatus
  tier: GiftTier
  giverName: string
  note: string
}

export const GIFT_TIERS = {
  teams: { name: "Teams", people: 8, storage: "10 GB", hours: 3 },
  teams_plus: { name: "Teams Plus", people: 12, storage: "20 GB", hours: 6 },
} as const

const CURRENCY_NAMES: Record<string, string> = {
  NGN: "Nigerian naira",
  USD: "US dollars",
  KES: "Kenyan shillings",
  GHS: "Ghanaian cedis",
  UGX: "Ugandan shillings",
  MWK: "Malawian kwacha",
  RWF: "Rwandan francs",
  TZS: "Tanzanian shillings",
  XAF: "Central African francs",
  XOF: "West African francs",
  ZMW: "Zambian kwacha",
}
export const giftCurrencyName = (code: string) => CURRENCY_NAMES[code] ?? code

/** The API sends whole units: 84999.99 is ₦84,999.99. */
export const giftPrice = (amount: number, currency: string) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)

export class GiftError extends Error {
  constructor(public code: string, message: string) {
    super(message)
  }
}

const CHECKOUT_ORIGINS = ["https://checkout.bachs.io", "https://sandbox-checkout.bachs.io"]
/** The Bachs host a checkout lives on, or null if it isn't one of theirs. */
const checkoutOrigin = (url: string) => {
  try {
    const { origin } = new URL(url)
    return CHECKOUT_ORIGINS.includes(origin) ? origin : null
  } catch {
    return null
  }
}

// Loaded on the first press of the pay button. A failed load is forgotten, so
// the next press tries again.
let sdk: Promise<Bachs> | null = null
const SDK_TIMEOUT_MS = 8000
const loadSdk = () => {
  sdk ??= Promise.race([
    import("@bachs/js").then((m) => m.loadBachs()),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("sdk_timeout")), SDK_TIMEOUT_MS)),
  ]).catch((error) => {
    sdk = null
    throw error
  })
  return sdk
}

// Mobile money lands a few seconds after it is approved on the phone.
const CONFIRM_EVERY_MS = 3000
const CONFIRM_ATTEMPTS = 20
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const useGift = () => {
  const { devToken } = useRuntimeConfig().public

  const request = async <T>(path: string, body?: object): Promise<T> => {
    const base = process.env.NUXT_PUBLIC_API_URL || "https://api.cloudofworship.com"
    let response: Response
    try {
      response = await fetch(`${base}/api/v1/gifts${path}`, {
        method: body ? "POST" : "GET",
        headers: {
          ...(body && { "Content-Type": "application/json" }),
          ...(devToken && { "x-dev-token": String(devToken) }),
        },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
      })
    } catch {
      throw new GiftError("NETWORK", "We couldn't reach our servers. Check your connection and try again.")
    }
    const json = await response.json().catch(() => null)
    if (response.ok && json) return json.data ?? json
    throw new GiftError(
      json?.code ?? (response.status === 429 ? "TOO_MANY" : "SERVER"),
      response.status === 429
        ? "That's a lot of tries. Give it a few minutes, then try again."
        : json?.code && json?.message
          ? json.message
          : "Something went wrong on our side. Try again in a moment."
    )
  }

  const getOptions = () => request<GiftOptions>("/options")
  const getGift = (code: string) => request<GiftView>(`/${encodeURIComponent(code)}`)

  /** Asks until the payment lands, or gives up and says "pending". */
  const confirm = async (checkoutId: string, attempts = CONFIRM_ATTEMPTS): Promise<GiftReceipt | null> => {
    for (let i = 0; i < attempts; i++) {
      if (i) await wait(CONFIRM_EVERY_MS)
      try {
        const receipt = await request<GiftReceipt>("/confirm", { checkoutId })
        if (receipt.status !== "pending") return receipt
      } catch (error) {
        // An unknown checkout stays unknown. Anything else is worth another ask.
        if (error instanceof GiftError && !["NETWORK", "SERVER", "TOO_MANY"].includes(error.code)) throw error
        if (error instanceof GiftError && error.code === "TOO_MANY") return null
      }
    }
    return null
  }

  /**
   * Opens Bachs over the page. If the overlay can't load, goes to Bachs' own
   * page, which returns to /gift/thanks.
   */
  const pay = async (
    order: GiftOrder,
    on: {
      ready: () => void
      paid: (checkoutId: string) => void
      closed: (checkoutId: string) => void
      declined: () => void
      expired: () => void
    }
  ) => {
    const [bachs, checkout] = await Promise.all([
      loadSdk().catch(() => null),
      request<{ checkoutId: string; checkoutUrl: string }>("/checkout", order),
    ])
    const origin = checkoutOrigin(checkout.checkoutUrl)
    if (!origin) throw new GiftError("BAD_CHECKOUT", "We couldn't open the payment page. Try again in a moment.")

    const leave = () => window.location.assign(checkout.checkoutUrl)
    if (!bachs) return leave()

    let finished = false
    const onEvent = (event: BachsCheckoutEvent) => {
      if (finished) return
      if (event.type === "checkout.ready") on.ready()
      else if (event.type === "checkout.failed") on.declined()
      else if (event.type === "checkout.completed") {
        finished = true
        on.paid(checkout.checkoutId)
      } else if (event.type === "checkout.expired") {
        finished = true
        on.expired()
      } else if (event.type === "checkout.closed") {
        finished = true
        on.closed(checkout.checkoutId)
      } else if (event.type === "checkout.error") {
        finished = true
        leave()
      }
    }
    try {
      bachs.Initialize({ baseUrl: origin })
      await bachs.Checkout.open({ checkoutUrl: checkout.checkoutUrl, onEvent })
    } catch {
      finished = true
      leave()
    }
  }

  return { getOptions, getGift, confirm, pay }
}
