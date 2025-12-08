export function extractTwitterUrls(text: string): string[] {
  const statusRegex = /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/\w+\/status\/\d+/gi
  const intentRegex = /(?:https?:\/\/)?(?:www\.)?x\.com\/intent\/(like|retweet|follow|bookmark)\b[^\s]*/gi
  const statusMatches = text.match(statusRegex) || []
  const intentMatches = text.match(intentRegex) || []
  return [...new Set([...statusMatches, ...intentMatches])]
}

export function normalizeTwitterUrl(url: string): string {
  return url.replace("twitter.com", "x.com")
}

export function extractTwitterHandles(text: string): string[] {
  const handlesFromMentions = Array.from(text.matchAll(/(^|\s)@([A-Za-z0-9_]{1,15})\b/g)).map((m) => m[2])
  const handlesFromProfiles = Array.from(
    text.matchAll(/(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/([A-Za-z0-9_]{1,15})(?:\b|\/)(?!status)/gi),
  ).map((m) => m[1])
  const handlesFromIntentFollow = Array.from(
    text.matchAll(
      /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/intent\/follow\?[^\s]*\bscreen_name=([A-Za-z0-9_]{1,15})/gi,
    ),
  ).map((m) => m[1])
  const all = [...handlesFromMentions, ...handlesFromProfiles, ...handlesFromIntentFollow]
  return [...new Set(all)]
}
