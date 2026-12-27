// The Teams price as the home page and /pricing show it: from the billing API,
// in the visitor's own currency where we sell in it (naira, or mobile money in
// Kenya, Ghana and others) and dollars elsewhere, monthly or annual. Nothing here is hard-coded: until the plans load there is no price
// to show, because any stand-in would be wrong the moment a billing switch
// changes what the API returns.
//
// `medium` is the utm_medium on the sign-up link, so each page keeps its own.

type Plan = {
  id?: string
  alias?: string
  tier?: string
  currency?: string
  amount?: number
  amountKobo?: number | null
  amountCents?: number | null
}

// "$", "₦", or "KES " where the currency has no sign of its own.
const symbolFor = (currency: string) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  })
    .format(0)
    .replace("0", "")

// The currency the API would bill this visitor in, from their country. The app's
// checkout asks the same question, so both show the same price. Asked once per
// visit; null when it can't say, and the time zone decides instead.
let geoCurrency: Promise<string | null> | null = null
const loadGeoCurrency = () => {
  geoCurrency ??= (async () => {
    try {
      const base = process.env.NUXT_PUBLIC_API_URL || "https://api.cloudofworship.com"
      const response = await fetch(`${base}/api/v1/app-config/geo`, {
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok) return null
      const { country, currency } = await response.json()
      return country && currency ? currency : null
    } catch {
      return null
    }
  })()
  return geoCurrency
}

export const useTeamsPrice = (medium: string) => {
  const { mergeUtmsIntoUrl } = useUtm()
  const { plans } = usePricingPlans()
  const currency = ref("USD")
  const cycle = ref(0) // 0 monthly, 1 annual

  // Mobile money plans carry no kobo or cents, only the whole amount.
  const amountOf = (plan: Plan) => {
    const minor = plan.amountKobo ?? plan.amountCents
    return minor != null ? minor / 100 : (plan.amount ?? 0)
  }
  const isYearly = (plan: Plan) => /annual|yearly/i.test(plan.alias || "")
  // A plan with no tier (an older API) is Teams.
  const isPlus = (plan: Plan) => plan.tier === "teams_plus"
  const planFor = (yearly: boolean, plus = false): Plan | null =>
    (plans.value as Plan[] | null)?.find(
      (p) =>
        p.currency === currency.value &&
        isYearly(p) === yearly &&
        isPlus(p) === plus
    ) || null

  // "2 months free": what yearly saves, in months of the monthly price.
  const discount = computed(() => {
    const monthly = planFor(false)
    const yearly = planFor(true)
    if (!monthly || !yearly) return null
    const months = Math.round(12 - amountOf(yearly) / amountOf(monthly))
    if (months < 1) return null
    return `${months} ${months === 1 ? "month" : "months"} free`
  })

  const cycles = computed(() => [
    { key: "monthly", label: "Monthly" },
    { key: "annual", label: "Annual", badge: discount.value },
  ])

  const symbol = computed(() => symbolFor(currency.value))

  // "4999.99" becomes "₦4,999" with "99" set small beside it.
  const split = (amount: number) => {
    const cents = Math.round(amount * 100)
    const whole = Math.floor(cents / 100)
    const rest = cents % 100
    return {
      whole: `${symbol.value}${whole.toLocaleString("en-US")}`,
      cents: rest ? String(rest).padStart(2, "0") : "",
    }
  }
  const money = (amount: number) => {
    const { whole, cents } = split(amount)
    return cents ? `${whole}.${cents}` : whole
  }

  // Annual shows what it comes to per month, with the yearly total underneath.
  const priceFor = (yearly: boolean, plus = false) => {
    const plan = planFor(yearly, plus)
    if (!plan) return { whole: "…", cents: "", billed: "" }
    if (yearly) {
      const monthly = amountOf(plan) / 12
      return {
        // Mobile money prices are whole amounts, so their monthly share is too.
        ...split(plan.amountKobo == null && plan.amountCents == null ? Math.round(monthly) : monthly),
        billed: `Billed annually at ${money(amountOf(plan))}`,
      }
    }
    return { ...split(amountOf(plan)), billed: "Billed monthly" }
  }
  const price = computed(() => priceFor(cycle.value === 1))

  // Teams Plus, when the API lists it for this currency. The Plus checkout
  // switch decides that, so no page needs a check of its own.
  const hasPlus = computed(() => Boolean(planFor(false, true)))
  const plusPrice = computed(() => priceFor(cycle.value === 1, true))

  // Only one billing period shows at a time, so both are spelled out for
  // screen readers and crawlers, who never press the toggle.
  const bothPrices = computed(() => {
    if (!planFor(false) || !planFor(true)) return ""
    const amount = (p: { whole: string; cents: string }) =>
      p.cents ? `${p.whole}.${p.cents}` : p.whole
    const monthly = priceFor(false)
    const yearly = priceFor(true)
    const teams = `Teams plan: ${amount(monthly)} a month, billed monthly, or ${amount(yearly)} a month, ${yearly.billed.toLowerCase()}.`
    if (!hasPlus.value) return teams
    const plusMonthly = priceFor(false, true)
    const plusYearly = priceFor(true, true)
    return `${teams} Teams Plus plan: ${amount(plusMonthly)} a month, billed monthly, or ${amount(plusYearly)} a month, ${plusYearly.billed.toLowerCase()}.`
  })

  // The monthly Teams price in dollars, for page descriptions and structured
  // data, which stay in one currency whoever is reading. Null until the plans
  // load, so callers leave the number out rather than guess it.
  const usdMonthly = computed(() => {
    const plan = (plans.value as Plan[] | null)?.find(
      (p) => p.currency === "USD" && !isYearly(p) && !isPlus(p)
    )
    return plan ? amountOf(plan) : null
  })
  const usdMonthlyLabel = computed(() =>
    usdMonthly.value === null ? null : `$${usdMonthly.value.toFixed(2)}`
  )

  const planUrl = computed(() => {
    const plan = planFor(cycle.value === 1)
    const query = plan ? `plan_id=${plan.alias}&` : ""
    return mergeUtmsIntoUrl(
      `https://app.cloudofworship.com/signup?${query}utm_source=marketing_website&utm_medium=${medium}`
    )
  })

  // The upgrade modal finds a plan by its id (TEAMS_PLUS_MONTHLY_USD), not
  // its alias.
  const plusUrl = computed(() => {
    const plan = planFor(cycle.value === 1, true)
    const query = plan?.id ? `plan_id=${plan.id}&` : ""
    return mergeUtmsIntoUrl(
      `https://app.cloudofworship.com/signup?${query}utm_source=marketing_website&utm_medium=${medium}`
    )
  })

  onMounted(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const fromGeo = ref<string | null>(null)
    loadGeoCurrency().then((c) => (fromGeo.value = c))
    watch(
      [plans, fromGeo],
      ([list, geo]) => {
        if (!list?.length) return
        const has = (c: string) => (list as Plan[]).some((p) => p.currency === c)
        const guess =
          zone === "Africa/Lagos"
            ? "NGN"
            : zone === "Europe/London" && has("GBP")
              ? "GBP"
              : "USD"
        currency.value = [geo, guess].find((c) => c && has(c)) || "USD"
      },
      { immediate: true }
    )
  })

  return {
    cycle,
    cycles,
    symbol,
    price,
    bothPrices,
    planUrl,
    usdMonthly,
    usdMonthlyLabel,
    hasPlus,
    plusPrice,
    plusUrl,
  }
}
