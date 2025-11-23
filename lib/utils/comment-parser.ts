export function extractComments(text: string): string[] {
  const lines = text
    .split(/\r?\n|;/)
    .map((l) => l.trim())
    .filter(Boolean)

  const results: string[] = []
  const numbered = /^(\d+)[\.)\-\s]+(.+)$/

  for (const line of lines) {
    const m = line.match(numbered)
    if (m) {
      results.push(m[2].trim())
    } else {
      results.push(line)
    }
  }

  return Array.from(new Set(results))
}