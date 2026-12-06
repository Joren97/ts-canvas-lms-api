/** Parse an RFC 8288 Link header without splitting commas inside quoted values. */
export function getNextPage(linkHeader: string | null, currentUrl: URL): URL | undefined {
  if (!linkHeader) return undefined;
  const entries = linkHeader.match(/(?:<[^>]*>|"(?:\\.|[^"])*"|[^,])+/g) ?? [];
  for (const entry of entries) {
    const match = /^\s*<([^>]*)>\s*((?:;\s*[^;]*)*)$/.exec(entry);
    if (!match) continue;
    const relations = [...(match[2] ?? '').matchAll(/(?:^|;)\s*rel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^;\s]*))/gi)]
      .flatMap((rel) => (rel[1] ?? rel[2] ?? rel[3] ?? '').split(/\s+/));
    if (relations.includes('next')) return new URL(match[1]!, currentUrl);
  }
  return undefined;
}
