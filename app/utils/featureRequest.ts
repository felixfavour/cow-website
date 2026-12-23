// An email with the questions already in it, so requests arrive with enough to act on.
const REQUEST_BODY = [
  "Hello Cloud of Worship team,",
  "I have a feature to ask for.",
  "What I'd like:",
  "When we would use it (Sunday service, rehearsal, midweek):",
  "How we get by without it today:",
  "Church name:",
  "Thank you!",
].join("\r\n\r\n")
export const REQUEST_URL = `mailto:hello@cloudofworship.com?subject=${encodeURIComponent("Feature request: ")}&body=${encodeURIComponent(REQUEST_BODY)}`
