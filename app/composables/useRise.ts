/**
 * Sections that ease up into place once, the first time they scroll into view.
 * Mark each piece with `data-rise`; pieces that share a parent follow one
 * another. Only pieces below the screen are ever hidden, and only once the page
 * is running, so nothing is lost without JavaScript or with reduced motion.
 */
export const useRise = (root: Ref<HTMLElement | undefined>) => {
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    if (!root.value || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          observer?.unobserve(target)
          const el = target as HTMLElement
          const siblings = [...(el.parentElement?.children ?? [])].filter((c) => c.hasAttribute("data-rise"))
          el.style.opacity = ""
          el.animate(
            [
              { opacity: 0, transform: "translateY(28px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 800, delay: siblings.indexOf(el) * 80, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
          )
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    for (const el of root.value.querySelectorAll<HTMLElement>("[data-rise]")) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue
      el.style.opacity = "0"
      observer.observe(el)
    }
  })
  onBeforeUnmount(() => observer?.disconnect())
}
