export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s$.,]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)
}

export function segmentClauses(text: string): { id: string; excerpt: string }[] {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const clauses: { id: string; excerpt: string }[] = []
  for (const line of lines) {
    const m = line.match(/^(R\d+|G\d+|T\d+|M\d+)\s+(.+)/i)
    if (m) clauses.push({ id: m[1].toUpperCase(), excerpt: line })
    else if (/must|shall|should|required|not exceed|must not/i.test(line)) {
      clauses.push({ id: `AUTO-${clauses.length + 1}`, excerpt: line })
    }
  }
  return clauses.slice(0, 200)
}