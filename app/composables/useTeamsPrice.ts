// The Teams price as the home page and /pricing show it: from the billing API,
// in naira in Nigeria, pounds in the UK and dollars elsewhere, monthly or
// annual. Nothing here is hard-coded: until the plans load there is no price
// to show, because any stand-in would be wrong the moment a billing switch
// changes what the API returns.
//
// `medium` is the utm_medium on the sign-up link, so each page keeps its own.

type Plan = {
  alias?: string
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
  const planFor = (yearly: boolean): Plan | null =>
    (plans.value as Plan[] | null)?.find(
      (p) => p.currency === currency.value && isYearly(p) === yearly
    ) || null

  const discount = computed(() => {
    const monthly = planFor(false)
    const yearly = planFor(true)
    if (!monthly || !yearly) return null
    const off = Math.round(
      ((amountOf(monthly) * 12 - amountOf(yearly)) / (amountOf(monthly) * 12)) * 100
    )
    return off > 0 ? `${off}% off` : null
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
  const priceFor = (yearly: boolean) => {
    const plan = planFor(yearly)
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

  // Only one billing period shows at a time, so both are spelled out for
  // screen readers and crawlers, who never press the toggle.
  const bothPrices = computed(() => {
    if (!planFor(false) || !planFor(true)) return ""
    const amount = (p: { whole: string; cents: string }) =>
      p.cents ? `${p.whole}.${p.cents}` : p.whole
    const monthly = priceFor(false)
    const yearly = priceFor(true)
    return `Teams plan: ${amount(monthly)} a month, billed monthly, or ${amount(yearly)} a month, ${yearly.billed.toLowerCase()}.`
  })

  // The monthly Teams price in dollars, for page descriptions and structured
  // data, which stay in one currency whoever is reading. Null until the plans
  // load, so callers leave the number out rather than guess it.
  const usdMonthly = computed(() => {
    const plan = (plans.value as Plan[] | null)?.find(
      (p) => p.currency === "USD" && !isYearly(p)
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

  return { cycle, cycles, symbol, price, bothPrices, planUrl, usdMonthly, usdMonthlyLabel }
}
