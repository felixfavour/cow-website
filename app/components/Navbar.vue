<template>
  <div
    class="navbar sticky top-0 inset-x-0 z-20 h-[60px] md:h-[76px] flex items-center transition-colors duration-300"
    :class="[barClass, { 'is-dark': isDark }]"
  >
    <div class="relative w-full max-w-[1600px] mx-auto px-5 md:px-10 lg:px-16 flex items-center">
      <a href="/" class="logo-ctn flex items-center shrink-0 lg:w-[232px]">
        <img
          :src="
            isDark
              ? '/logo/cloud-of-worship-all-white.png'
              : isPoster
                ? '/logo/cloud-of-worship-all-black.png'
                : '/logo/cow-logo-purple-and-black.png'
          "
          alt="Cloud of Worship"
          width="170"
          height="36"
          class="h-[36px] md:h-[44px] w-auto"
        />
      </a>
      <ul
        :class="[
          { 'is-open': isMenuOpen },
          isDark
            ? 'bg-[#101010] text-[#B7B7B7]'
            : isPoster
              ? 'bg-[#A855F7] text-[#0C0F19]'
              : 'bg-white text-gray-600',
        ]"
        :style="{ '--count': rowCount }"
        class="nav-actions fixed inset-0 top-[60px] md:top-[76px] overflow-y-auto px-5 md:px-10 pt-8 pb-10 text-lg flex flex-col gap-5 lg:static lg:overflow-visible lg:bg-transparent lg:p-0 lg:flex-row lg:items-center lg:gap-3 lg:text-[16px]"
      >
        <li
          v-for="item in rows"
          :key="item.label"
          class="nav-item"
          :class="item.groups ? '' : 'relative'"
          @keydown.esc="$event.target.blur()"
        >
          <a
            :href="item.href"
            class="nav-link top-link menu-row flex items-center transition-colors"
            :class="[linkClass(isActive(item.match ?? item.href, item.prefix)), { 'is-active': isActive(item.match ?? item.href, item.prefix) }]"
            :style="{ '--i': item.i }"
          >
            {{ item.label }}
            <!-- Opens out beside the label while its menu shows. -->
            <span v-if="item.children || item.groups" class="chevron hidden lg:grid" aria-hidden="true">
              <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
                <path d="M2 8l4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </a>
          <!-- Products: what Cloud of Worship does, by when you need it, with
               Pillar beside it as a product of its own. -->
          <div v-if="item.groups" class="menu mega" :style="{ '--i': item.i }">
            <div class="mega-panel">
              <div class="mega-main">
                <div class="mega-groups">
                  <section v-for="group in item.groups" :key="group.name">
                    <p class="mega-name menu-row" :style="{ '--i': group.i }">{{ group.name }}</p>
                    <p class="mega-note">{{ group.note }}</p>
                    <ul>
                      <li v-for="child in group.links" :key="child.href">
                        <a
                          :href="child.href"
                          class="nav-link menu-link menu-row block py-2 transition-colors"
                          :class="{ 'is-active': isActive(child.href) }"
                          :style="{ '--i': child.i }"
                        >{{ child.label }}</a>
                      </li>
                    </ul>
                  </section>
                </div>
                <div class="mega-foot">
                  <a
                    v-for="link in item.foot"
                    :key="link.href"
                    :href="link.href"
                    class="mega-foot-link menu-row"
                    :style="{ '--i': link.i }"
                  >
                    <component :is="footIcons[link.href]" weight="fill" class="mega-foot-icon" aria-hidden="true" />
                    {{ link.label }}
                  </a>
                </div>
              </div>
              <a :href="pillarProduct.href" class="mega-pillar menu-row" :style="{ '--i': item.pillarIndex }">
                <img src="/images/pillar-mascot.svg" alt="" width="104" height="104" loading="lazy" draggable="false" />
                <span class="mega-pillar-text">
                  <span class="mega-pillar-name">{{ pillarProduct.name }}</span>
                  <span class="mega-pillar-by">{{ pillarProduct.by }}</span>
                  <span class="mega-pillar-note">{{ pillarProduct.note }}</span>
                  <span class="mega-pillar-status">{{ pillarProduct.status }}</span>
                </span>
              </a>
            </div>
          </div>
          <div v-if="item.children" class="menu pt-3 z-10" :style="{ '--i': item.i }">
            <ul class="menu-panel">
              <li v-for="child in item.children" :key="child.href">
                <a
                  :href="child.href"
                  class="nav-link menu-link menu-row block py-2 text-base transition-colors"
                  :class="[linkClass(isActive(child.href)), { 'is-active': isActive(child.href) }]"
                  :style="{ '--i': child.i }"
                >
                  {{ child.label }}
                </a>
              </li>
            </ul>
          </div>
        </li>
        <li class="nav-item menu-row lg:hidden pt-2" :style="{ '--i': rowCount - 1 }">
          <a :href="signupUrl" class="pill-btn w-full" :class="{ 'pill-btn-dark': isPoster }">Get started for free</a>
        </li>
      </ul>
      <div class="ml-auto flex items-center gap-3">
        <a
          href="https://github.com/CoW-Labs/cloudofworship"
          target="_blank"
          rel="noopener"
          aria-label="Cloud of Worship on GitHub"
          title="Cloud of Worship on GitHub"
          class="grid place-items-center w-[40px] h-[40px] mt-1 lg:mt-0 rounded-full transition-colors"
          :class="
            isDark
              ? 'text-white/80 hover:text-white hover:bg-white/10'
              : isPoster
                ? 'text-[#0C0F19] hover:bg-[#0C0F19]/10'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
          "
        >
          <GithubIcon class="w-[26px] h-[26px]" aria-hidden="true" />
        </a>
        <!-- .pill-btn sets display itself, so the wrapper does the hiding -->
        <div class="hidden lg:block">
          <a :href="signupUrl" class="pill-btn" :class="{ 'pill-btn-dark': isPoster }">Get started for free</a>
        </div>
        <button
          class="menu-btn w-[45px] h-[45px] mt-1 lg:hidden"
          :class="{ invert: isDark, 'is-open': isMenuOpen }"
          :aria-label="ariaText"
          :aria-expanded="isMenuOpen"
          @click="toggleMenu"
        >
          <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { PhGlobeSimple, PhWifiSlash } from "@phosphor-icons/vue"
import { everywhereLinks, pillarProduct, productGroups } from "~/data/products"

const footIcons = {
  "/features/browser-ready": PhGlobeSimple,
  "/features/offline-first": PhWifiSlash,
}

const { mergeUtmsIntoUrl } = useUtm()
const isMenuOpen = ref(false)
const isScrolled = ref(false)
const ariaText = ref("Open Navigation Menu")
const route = useRoute()

const signupUrl = computed(() =>
  mergeUtmsIntoUrl(
    "https://app.cloudofworship.com/signup?utm_source=marketing_website&utm_medium=navbar"
  )
)

const links = [
  {
    label: "Products",
    href: "/#products",
    match: "/features/",
    prefix: true,
    groups: productGroups,
    foot: everywhereLinks,
  },
  { label: "Pricing", href: "/pricing" },
  {
    label: "Resources",
    href: "/docs",
    prefix: true,
    children: [
      { label: "Help center", href: "/docs" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
      { label: "Roadmap", href: "/roadmap" },
      { label: "Wall of love", href: "/wall-of-love" },
    ],
  },
  { label: "Download", href: "/download" },
]

// Every row of the mobile menu (main links, their sub links, then the button)
// gets a running index, which staggers its slide-in.
let rowIndex = 0
const indexed = (links) => links?.map((link) => ({ ...link, i: rowIndex++ }))
const rows = links.map((item) => ({
  ...item,
  i: rowIndex++,
  children: indexed(item.children),
  groups: item.groups?.map((group) => ({ ...group, i: rowIndex++, links: indexed(group.links) })),
  pillarIndex: item.groups ? rowIndex++ : undefined,
  foot: indexed(item.foot),
}))
const rowCount = rowIndex + 1

// The home page opens on a dark hero, so the bar starts dark and see-through there.
// The home page sets this to "light" once its hero has scrolled under the
// light features section.
const navTheme = useState("navTheme", () => "dark")
// Pages that stay dark under the bar all the way down.
const DARK_ROUTES = ["/pricing", "/gift"]
const isDark = computed(
  () =>
    DARK_ROUTES.includes(route.path.replace(/(.)\/+$/, "$1")) ||
    route.path.startsWith("/gift/") ||
    (route.path === "/" && navTheme.value !== "light")
)

// Pages that open on a brand-purple poster (the open source page). The bar
// starts see-through there, with ink links and the black logo. The route sets
// the starting state, so the server draws it the same way; the page then sets
// navPoster to true or false as its purple sections pass under the bar.
const POSTER_ROUTES = ["/open-source"]
const navPoster = useState("navPoster", () => null)
const isPoster = computed(
  () => !isDark.value && (navPoster.value ?? POSTER_ROUTES.includes(route.path))
)

const barClass = computed(() => {
  if (isPoster.value) {
    if (isMenuOpen.value && window.innerWidth < 1024) return "bg-[#A855F7]"
    return isScrolled.value ? "bg-[#A855F7]/85 backdrop-blur-md" : "bg-transparent"
  }
  if (!isDark.value) return "bg-white"
  if (isMenuOpen.value && window.innerWidth < 1024) return "bg-[#101010]"
  return isScrolled.value ? "bg-[#101010]/85 backdrop-blur-md" : "bg-transparent"
})

const linkClass = (active) => {
  if (isDark.value) return active ? "text-white" : "hover:text-white"
  if (isPoster.value) return active ? "text-[#0C0F19] font-semibold" : "text-[#0C0F19]"
  return active ? "text-[var(--primary-color)] font-semibold" : "hover:text-gray-900"
}

// Anchors don't get router-link-exact-active, so highlight the current section here.
const isActive = (path, prefix = false) =>
  prefix ? route.path.startsWith(path.replace(/\/[^/]+$/, "") || path) : route.path === path

const onScroll = () => (isScrolled.value = window.scrollY > 8)

onMounted(() => {
  onScroll()
  window.addEventListener("scroll", onScroll, { passive: true })
  if (window.innerWidth >= 1024) {
    isMenuOpen.value = true
  }
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) {
      isMenuOpen.value = true
    } else {
      isMenuOpen.value = false
    }
  })
})

onBeforeUnmount(() => window.removeEventListener("scroll", onScroll))

const toggleMenu = () => {
  if (process.client && window.innerWidth < 1024) {
    if (!isMenuOpen.value) {
      ariaText.value = "Close Navigation Menu"
      isMenuOpen.value = true
      document.body.classList.add("modal-open")
    } else {
      ariaText.value = "Open Navigation Menu"
      isMenuOpen.value = false
      document.body.classList.remove("modal-open")
    }
  }
}

watch(
  () => route.path,
  () => {
    // Close menu on navigate
    if (isMenuOpen.value && window.innerWidth < 1024) {
      toggleMenu()
    }
  }
)
</script>

<style scoped>
/* Hamburger that folds into an X. Replaces a lottie animation, which put
   lottie-web (~250 KB) into the bundle every page loads. Lines are black;
   the dark home-page bar inverts the button, as it did the lottie SVG. */
.menu-icon {
  position: relative;
  display: block;
  width: 24px;
  height: 18px;
  margin: 0 auto;
}
.menu-icon > span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2.5px;
  border-radius: 2px;
  background: #000;
  transition: transform 0.35s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.2s cubic-bezier(0.65, 0, 0.35, 1),
    top 0.35s cubic-bezier(0.65, 0, 0.35, 1);
}
.menu-icon > span:nth-child(1) { top: 0; }
.menu-icon > span:nth-child(2) { top: 7.75px; }
.menu-icon > span:nth-child(3) { top: 15.5px; }
.menu-btn.is-open .menu-icon > span:nth-child(1) { top: 7.75px; transform: rotate(45deg); }
.menu-btn.is-open .menu-icon > span:nth-child(2) { opacity: 0; }
.menu-btn.is-open .menu-icon > span:nth-child(3) { top: 7.75px; transform: rotate(-45deg); }
@media (prefers-reduced-motion: reduce) {
  .menu-icon > span { transition: none; }
}

.mega-pillar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: 22px;
  color: #b9b4c9;
  background:
    radial-gradient(130% 80% at 50% 115%, rgba(168, 85, 247, 0.55) 0%, rgba(168, 85, 247, 0) 70%),
    #0c0f19;
}
.mega-pillar img {
  flex: none;
  width: 84px;
  height: 84px;
  object-fit: contain;
}
.mega-pillar-text {
  display: block;
}
.mega-pillar-name {
  display: block;
  font-family: var(--heading-font);
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
  color: #ffffff;
}
.mega-pillar-by {
  display: block;
  margin-top: 3px;
  font-size: 13px;
}
.mega-pillar-note {
  display: block;
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.35;
  color: #ffffff;
}
.mega-pillar-status {
  display: inline-block;
  margin-top: 12px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 13px;
  line-height: 1.3;
  color: #ffffff;
}
.mega-foot-link {
  display: inline-flex;
  align-items: center;
}
.mega-foot-icon {
  flex: none;
  width: 18px;
  height: 18px;
  color: #a855f7;
}

/* Small screens: the menu is a full-screen sheet.
   Main links are large, bold and dark; sub links sit indented under a thin
   guide line, smaller and lighter, so the two levels read apart at a glance.
   On open the rows slide up into place one after another; on close they
   slide back down and the sheet fades, in reverse order and faster. */
@media (max-width: 1023px) {
  .nav-actions {
    visibility: hidden;
    opacity: 0;
    transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1) 0.12s, visibility 0s linear 0.42s;
  }
  .nav-actions.is-open {
    visibility: visible;
    opacity: 1;
    transition: opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s;
  }

  .menu-row {
    opacity: 0;
    transform: translateY(24px);
    /* Closing: drop down, last row first. */
    transition:
      transform 0.32s cubic-bezier(0.55, 0, 0.75, 0.06) calc((var(--count, 16) - var(--i, 0)) * 12ms),
      opacity 0.24s cubic-bezier(0.4, 0, 1, 1) calc((var(--count, 16) - var(--i, 0)) * 12ms),
      color 0.2s ease;
  }
  .nav-actions.is-open .menu-row {
    opacity: 1;
    transform: none;
    /* Opening: rise up, first row first, easing out to a soft stop. */
    transition:
      transform 0.6s cubic-bezier(0.22, 1, 0.36, 1) calc(80ms + var(--i, 0) * 32ms),
      opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) calc(80ms + var(--i, 0) * 32ms),
      color 0.2s ease;
  }

  .top-link {
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: #111827;
  }
  .menu {
    margin: 4px 0 2px 3px;
    padding-top: 0;
    padding-left: 18px;
    border-left: 1.5px solid #e5e7eb;
  }
  /* The guide line draws down with its group instead of waiting, empty,
     for the rows to arrive. */
  .nav-actions .menu {
    border-left-color: transparent;
    transition: border-color 0.2s cubic-bezier(0.4, 0, 1, 1);
  }
  .nav-actions.is-open .menu {
    border-left-color: #e5e7eb;
    transition: border-color 0.5s cubic-bezier(0.22, 1, 0.36, 1) calc(140ms + var(--i, 0) * 32ms);
  }
  .menu-link {
    font-size: 16px;
    font-weight: 400;
    color: #6b7280;
  }
  .top-link.is-active,
  .menu-link.is-active {
    color: #8a41c9;
  }

  .mega-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 20px 16px;
    padding-top: 8px;
  }
  .mega-name {
    margin-bottom: 2px;
    font-size: 16px;
    font-weight: 600;
    color: #111827;
  }
  .mega-note {
    display: none;
  }
  .mega .menu-link {
    padding: 7px 0;
  }
  .mega-foot {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 20px 0 4px;
  }
  .mega-foot-link {
    font-size: 16px;
    color: #6b7280;
  }
  .mega-foot-icon {
    margin-right: 6px;
  }
  .mega-pillar {
    margin: 18px 0 6px;
  }
  .is-dark .mega-name {
    color: #ffffff;
  }
  .is-dark .mega-foot-link {
    color: #8c8c8c;
  }

  /* The dark home-page sheet. */
  .is-dark .top-link {
    color: #ffffff;
  }
  .is-dark .nav-actions.is-open .menu {
    border-left-color: #2e2e2e;
  }
  .is-dark .menu-link {
    color: #8c8c8c;
  }
  .is-dark .top-link.is-active,
  .is-dark .menu-link.is-active {
    color: #c084fc;
  }
}
@media (max-width: 1023px) and (prefers-reduced-motion: reduce) {
  .menu-row,
  .nav-actions.is-open .menu-row {
    transform: none;
    transition: opacity 0.2s linear;
  }
}

/* Wide screens: the link under the pointer sits in a pale lilac pill, and its
   menu drops just below in a lilac panel that deepens towards the corner. */
@media (min-width: 1024px) {
  .top-link {
    height: 39px;
    padding: 0 14px;
    border-radius: 9999px;
    transition: background-color 0.2s ease, color 0.2s ease;
  }
  .nav-item:hover > .top-link,
  .nav-item:focus-within > .top-link {
    background: #f3eafb;
    color: #1a1f2e;
  }
  .chevron {
    width: 0;
    margin-left: 0;
    opacity: 0;
    overflow: hidden;
    transition: width 0.25s ease, margin 0.25s ease, opacity 0.2s ease;
  }
  .chevron svg {
    flex: none;
  }
  .nav-item:hover .chevron,
  .nav-item:focus-within .chevron {
    width: 12px;
    margin-left: 6px;
    opacity: 1;
  }

  /* The 4px gap above the panel is part of it, so the pointer can cross. */
  .menu {
    position: absolute;
    top: 100%;
    left: -25px;
    padding-top: 4px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-6px);
    transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), visibility 0s linear 0.25s;
  }
  .nav-item:hover > .menu,
  .nav-item:focus-within > .menu {
    opacity: 1;
    visibility: visible;
    transform: none;
    transition-delay: 0s;
  }
  /* Grows to the longest label so none wraps out of its 32px row. */
  .menu-panel {
    width: max-content;
    min-width: 224px;
    padding: 24px 0;
    border-radius: 22px;
    background:
      radial-gradient(120% 90% at 100% 100%, #d9c0ee 0%, rgba(217, 192, 238, 0) 60%),
      #f3eafb;
    box-shadow: 0 18px 40px -18px rgba(26, 31, 46, 0.35);
  }
  /* Each item gets its own pill under the pointer, like the top links; the
     text stays 28px in from the panel's edge. */
  .menu-link {
    height: 32px;
    margin: 0 12px;
    padding: 0 16px;
    border-radius: 9999px;
    line-height: 32px;
    font-size: 16px;
    white-space: nowrap;
    color: #1a1f2e;
    outline: none;
    transition: background-color 0.2s ease, color 0.2s ease;
  }
  .menu-link:hover,
  .menu-link:focus-visible {
    background: rgba(138, 65, 201, 0.12);
    color: #1a1f2e;
  }
  .menu-link.is-active {
    color: #8a41c9;
  }

  /* Products is wide, so it hangs from the bar rather than its own link. */
  .mega {
    top: calc(100% - 8px);
    left: 40px;
    right: 40px;
    max-width: 1120px;
    padding-top: 12px;
  }
  .mega-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 236px;
    gap: 12px;
    padding: 12px;
    border-radius: 32px;
    background:
      radial-gradient(90% 90% at 78% 100%, #d9c0ee 0%, rgba(217, 192, 238, 0) 65%),
      #f3eafb;
    box-shadow: 0 30px 60px -24px rgba(26, 31, 46, 0.4);
  }
  .mega-main {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px 4px 4px;
  }
  .mega-groups {
    display: grid;
    grid-template-columns: repeat(4, auto);
    justify-content: space-between;
  }
  .mega-name {
    padding: 0 14px;
    font-family: var(--heading-font);
    font-size: 30px;
    font-weight: 700;
    line-height: 1;
    color: #1a1f2e;
  }
  .mega-note {
    margin: 4px 0 14px;
    padding: 0 14px;
    font-size: 14px;
    color: #6b5b7d;
  }
  .mega .menu-link {
    height: 36px;
    margin: 0;
    padding: 0 14px;
    line-height: 36px;
  }
  .mega-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin-top: 22px;
  }
  .mega-foot-link {
    gap: 8px;
    height: 40px;
    padding: 0 14px;
    border-radius: 9999px;
    font-size: 15px;
    white-space: nowrap;
    color: #1a1f2e;
    transition: background-color 0.2s ease;
  }
  .mega-foot-icon {
    color: #8a41c9;
  }
  .mega-foot-link:hover,
  .mega-foot-link:focus-visible {
    background: rgba(138, 65, 201, 0.12);
    outline: none;
  }
  .mega-pillar {
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    padding: 18px;
    outline-offset: 2px;
  }
  .mega-pillar img {
    width: 104px;
    height: 104px;
    transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .mega-pillar:hover img {
    transform: translateY(-4px) rotate(-3deg);
  }
}
@media (min-width: 1024px) and (max-width: 1199px) {
  .mega-panel {
    grid-template-columns: minmax(0, 1fr) 200px;
  }
  .mega-name,
  .mega-note,
  .mega .menu-link {
    padding-left: 10px;
    padding-right: 10px;
  }
  .mega .menu-link {
    font-size: 15px;
  }
  .mega-foot-link {
    padding: 0 10px;
    font-size: 14px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .mega-pillar img {
    transition: none;
  }
}
</style>
