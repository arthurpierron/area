// Only same-site paths are accepted as a return address, so a crafted link cannot send users elsewhere.
export function safeNext(next: string | null): string {
  if (next && next.startsWith('/') && !next.startsWith('//')) return next
  return '/workflows'
}
