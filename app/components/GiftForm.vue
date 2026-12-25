<template>
  <form class="gift-form" @submit.prevent="submit">
    <fieldset :disabled="busy">
      <legend class="sr-only">Your gift</legend>

      <div v-if="tiers.length > 1" class="tiers" role="radiogroup" aria-label="Which plan">
        <label v-for="t in tiers" :key="t" class="tier" :class="{ on: order.tier === t }">
          <input v-model="order.tier" type="radio" name="tier" :value="t" class="sr-only" @change="picked" />
          <span class="tier-name">{{ GIFT_TIERS[t].name }}</span>
          <span class="tier-note">{{ GIFT_TIERS[t].people }} people, {{ GIFT_TIERS[t].storage }}</span>
        </label>
      </div>

      <div class="price-row">
        <p class="price" aria-live="polite">
          <Transition name="blur" mode="out-in">
            <span v-if="price" :key="price">{{ price }}</span>
            <span v-else class="skeleton" aria-label="Fetching the price"></span>
          </Transition>
          <span class="price-note">One payment, one year. It won’t renew.</span>
        </p>
        <label class="currency">
          <span class="sr-only">Pay in</span>
          <select v-model="order.currency" :disabled="!options">
            <option v-if="!options" value="">Currency</option>
            <option v-for="code in currencies" :key="code" :value="code">{{ giftCurrencyName(code) }}</option>
          </select>
        </label>
      </div>

      <div class="pair">
        <label class="field">
          <span>Your name</span>
          <input v-model.trim="order.giverName" name="name" autocomplete="name" maxlength="60" required placeholder="Ada" />
        </label>
        <label class="field">
          <span>Your email</span>
          <input v-model.trim="order.giverEmail" type="email" name="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" />
        </label>
      </div>

      <label class="field">
        <span>A note for them <small>Optional</small></span>
        <textarea v-model="order.note" name="note" rows="3" :maxlength="NOTE_MAX" placeholder="For everything you do on Sundays."></textarea>
        <small class="count" :class="{ near: left < 30 }">{{ left }} left</small>
      </label>

      <label class="field">
        <span>The church’s email <small>Optional</small></span>
        <input v-model.trim="order.churchEmail" type="email" name="church-email" autocomplete="off" maxlength="254" placeholder="office@church.org" />
        <small class="hint">Add it and we’ll send them the gift. Or send the link yourself.</small>
      </label>

      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>

      <button class="pill-btn submit" :disabled="busy || !price">
        {{ busy ? "Opening payment…" : `Gift ${GIFT_TIERS[order.tier].name} to a church` }}
      </button>
      <p class="small-print">Paid safely through Bachs. We never see your card.</p>
    </fieldset>
  </form>
</template>

<script setup lang="ts">
const props = defineProps<{ options: GiftOptions | null }>()
const order = defineModel<GiftOrder>({ required: true })
const emit = defineEmits<{ paid: [checkoutId: string] }>()

const NOTE_MAX = 240
const { pay, confirm } = useGift()
const capture = useSiteCapture()

const busy = ref(false)
const problem = ref("")

const left = computed(() => NOTE_MAX - order.value.note.length)
const currencies = computed(() => Object.keys(props.options?.prices ?? {}))
const prices = computed(() => props.options?.prices[order.value.currency])
const tiers = computed<GiftTier[]>(() => (prices.value?.teams_plus ? ["teams", "teams_plus"] : ["teams"]))
const price = computed(() => {
  const amount = prices.value?.[order.value.tier]
  return amount ? giftPrice(amount, order.value.currency) : ""
})

const about = () => ({ tier: order.value.tier, currency: order.value.currency })
const picked = () => capture("GIFT_PLAN_SELECTED", about())

const fail = (reason: string, message: string) => {
  busy.value = false
  problem.value = message
  capture("GIFT_CHECKOUT_FAILED", { ...about(), error: reason })
}

const submit = async () => {
  if (busy.value || !price.value) return
  busy.value = true
  problem.value = ""
  capture("GIFT_CHECKOUT_ATTEMPTED", {
    ...about(),
    hasNote: Boolean(order.value.note.trim()),
    hasChurchEmail: Boolean(order.value.churchEmail),
  })
  const { churchEmail, ...rest } = order.value
  try {
    await pay(
      { ...rest, note: rest.note.trim(), ...(churchEmail && { churchEmail }) },
      {
        ready: () => {},
        paid: (id) => emit("paid", id),
        declined: () => capture("GIFT_CHECKOUT_FAILED", { ...about(), error: "declined" }),
        expired: () => fail("expired", "That payment page timed out. Press the button to open a new one."),
        // They may have approved it on their phone and closed the page, so ask
        // once before calling it cancelled.
        closed: async (id) => {
          const receipt = await confirm(id, 1).catch(() => null)
          if (receipt) emit("paid", id)
          else fail("closed", "Payment closed. If you approved it on your phone, we’ll email your gift link when it lands.")
        },
      }
    )
  } catch (error) {
    const known = error instanceof GiftError
    fail(known ? error.code : "unknown", known ? error.message : "Something went wrong. Try again in a moment.")
  }
}

// Coming back with the browser's back button from Bachs' own page restores
// this one as it was left, still busy.
const onShow = (e: PageTransitionEvent) => {
  if (e.persisted) busy.value = false
}
onMounted(() => window.addEventListener("pageshow", onShow))
onBeforeUnmount(() => window.removeEventListener("pageshow", onShow))
</script>

<style scoped>
fieldset {
  display: grid;
  gap: 22px;
  min-width: 0;
}
.tiers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.tier {
  display: grid;
  gap: 2px;
  padding: 14px 18px;
  border-radius: 18px;
  background: #fff;
  box-shadow: inset 0 0 0 1px #d5d9e2;
  cursor: pointer;
  transition: box-shadow 0.25s ease, background-color 0.25s ease, transform 0.08s ease;
}
.tier:active {
  transform: scale(0.98);
}
.tier.on {
  background: #f4eafe;
  box-shadow: inset 0 0 0 2px #8a41c9;
}
.tier:focus-within {
  outline: 2px solid #8a41c9;
  outline-offset: 3px;
}
.tier-name {
  font-size: 17px;
  font-weight: 600;
  color: #1a1f2e;
}
.tier-note {
  font-size: 14px;
  color: #5d6270;
}
.price-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 20px;
}
.price > span:first-child {
  display: block;
  font-family: var(--heading-font);
  font-size: 52px;
  font-weight: 700;
  line-height: 1;
  color: #1a1f2e;
}
.price-note {
  display: block;
  margin-top: 6px;
  font-size: 15px;
  color: #5d6270;
}
.price > span.skeleton {
  width: 190px;
  height: 52px;
  border-radius: 14px;
  background: #e6e9f0;
}
.blur-enter-active,
.blur-leave-active {
  transition: opacity 0.2s ease, filter 0.2s ease;
}
.blur-enter-from,
.blur-leave-to {
  opacity: 0;
  filter: blur(8px);
}
.currency select {
  height: 44px;
  max-width: 100%;
  padding: 0 40px 0 16px;
  border-radius: 999px;
  background: #fff
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%231a1f2e' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")
    right 14px center / 16px no-repeat;
  box-shadow: inset 0 0 0 1px #d5d9e2;
  appearance: none;
  font-size: 15px;
  font-weight: 500;
  color: #1a1f2e;
  cursor: pointer;
}
.pair {
  display: grid;
  gap: 22px;
}
@media (min-width: 640px) {
  .pair {
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
}
.field {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.field > span {
  font-size: 15px;
  font-weight: 500;
  color: #1a1f2e;
}
.field small {
  font-size: 13px;
  font-weight: 400;
  color: #5d6270;
}
.field > span small {
  margin-left: 4px;
}
.field input,
.field textarea {
  width: 100%;
  padding: 13px 16px;
  border-radius: 14px;
  background: #fff;
  box-shadow: inset 0 0 0 1px #d5d9e2;
  font-size: 16px;
  line-height: 1.4;
  color: #1a1f2e;
  transition: box-shadow 0.2s ease;
}
.field textarea {
  resize: none;
}
.field ::placeholder {
  color: #6e7787;
}
.field input:focus,
.field textarea:focus,
.currency select:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px #8a41c9;
}
.count {
  justify-self: end;
  font-variant-numeric: tabular-nums;
}
.count.near {
  color: #8a41c9 !important;
}
.problem {
  padding: 12px 16px;
  border-radius: 14px;
  background: #fdecec;
  font-size: 15px;
  line-height: 1.4;
  color: #8f1d1d;
}
.submit {
  width: 100%;
  height: 56px;
  font-size: 18px;
}
.submit:disabled {
  cursor: default;
  opacity: 0.65;
  transform: none;
}
.small-print {
  text-align: center;
  font-size: 14px;
  color: #5d6270;
}
@media (prefers-reduced-motion: reduce) {
  .blur-enter-active,
  .blur-leave-active,
  .tier {
    transition: none;
  }
}
</style>
