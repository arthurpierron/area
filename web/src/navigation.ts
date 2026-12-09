// Leaves the application for another site, such as a service's authorization page.
// Kept in its own module so tests can replace it.
export function openExternal(url: string): void {
  window.location.assign(url)
}
