// The Teams price as the home page and /pricing show it: from the billing API,
// in naira in Nigeria, pounds in the UK and dollars elsewhere, monthly or
// annual. Nothing here is hard-coded: until the plans load there is no price
// to show, because any stand-in would be wrong the moment a billing switch
// changes what the API returns.
//
// `medium` is the utm_medium on the sign-up link, so each page keeps its own.

type Plan = {
  id?: string
  alias?: string
  tier?: string
  currency?: string
  amountKobo?: number
  amountCents?: number
}

const SYMBOLS: Record<string, string> = { USD: "$", NGN: "₦", GBP: "£" }

export const useTeamsPrice = (medium: string) => {
  const { mergeUtmsIntoUrl } = useUtm()
  const { plans } = usePricingPlans()
  const currency = ref("USD")
  const cycle = ref(0) // 0 monthly, 1 annual

  const amountOf = (plan: Plan) => (plan.amountKobo ?? plan.amountCents ?? 0) / 100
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

  const symbol = computed(() => SYMBOLS[currency.value] || "")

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
      return {
        ...split(amountOf(plan) / 12),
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
    watch(
      plans,
      (list) => {
        if (!list?.length) return
        const has = (c: string) => (list as Plan[]).some((p) => p.currency === c)
        currency.value =
          zone === "Africa/Lagos" && has("NGN")
            ? "NGN"
            : zone === "Europe/London" && has("GBP")
              ? "GBP"
              : "USD"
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
