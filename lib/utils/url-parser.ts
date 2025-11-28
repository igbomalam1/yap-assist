export function extractTwitterUrls(text: string): string[] {
  const urlRegex = /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/\w+\/status\/\d+/gi
  const matches = text.match(urlRegex) || []
  return [...new Set(matches)]
}

export function normalizeTwitterUrl(url: string): string {
  return url.replace("twitter.com", "x.com")
}

export function extractTwitterHandles(text: string): string[] {
  const handlesFromMentions = Array.from(text.matchAll(/(^|\s)@([A-Za-z0-9_]{1,15})\b/g)).map((m) => m[2])
  const handlesFromProfiles = Array.from(
    text.matchAll(/(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/([A-Za-z0-9_]{1,15})(?:\b|\/)(?!status)/gi),
  ).map((m) => m[1])
  const all = [...handlesFromMentions, ...handlesFromProfiles]
  return [...new Set(all)]
}
