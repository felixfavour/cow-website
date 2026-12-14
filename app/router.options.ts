import type { RouterConfig } from '@nuxt/schema'

/**
 * pillar.cloudofworship.com serves the Pillar landing page at its root.
 *
 * The route table is built per request on the server and once in the browser,
 * so the same host check runs on both sides and the page hydrates cleanly. On
 * that host the Pillar page takes "/" and the home page steps aside; every
 * other host keeps the normal table (Pillar stays at /pillar).
 */
const PILLAR_HOST = 'pillar.cloudofworship.com'

export default <RouterConfig>{
  routes: (_routes) => {
    const host = import.meta.server ? useRequestURL().host : window.location.host
    if (host !== PILLAR_HOST) return _routes

    return _routes
      .filter((route) => route.path !== '/')
      .map((route) => (route.path === '/pillar' ? { ...route, path: '/' } : route))
  },
}
