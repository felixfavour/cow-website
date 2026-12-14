import { createError, defineEventHandler, getHeader, readBody } from "h3"

// Create a dedicated Pillar list in Brevo. Keep both values on the server.
export default defineEventHandler(async (event) => {
  if (getHeader(event, "content-type")?.split(";")[0] !== "application/json") {
    throw createError({ statusCode: 415 })
  }
  const body = await readBody(event)
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Enter a valid email address",
    })
  }
  const key = process.env.BREVO_API_KEY
  const list = Number(process.env.BREVO_PILLAR_LIST_ID)
  const unavailable = () =>
    createError({ statusCode: 503, statusMessage: "Waitlist unavailable" })
  if (!key || !Number.isSafeInteger(list) || list < 1) throw unavailable()
  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ email, listIds: [list], updateEnabled: true }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw unavailable()
    return { joined: true }
  } catch {
    throw unavailable()
  }
})
