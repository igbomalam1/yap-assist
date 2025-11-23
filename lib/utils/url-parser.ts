export function extractTwitterUrls(text: string): string[] {
  const urlRegex = /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)\/\w+\/status\/\d+/gi
  const matches = text.match(urlRegex) || []
  return [...new Set(matches)]
}

export function normalizeTwitterUrl(url: string): string {
  return url.replace("twitter.com", "x.com")
}
