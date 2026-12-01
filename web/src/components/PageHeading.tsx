import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'

// On client-side navigation the browser does not move focus: we move it to the
// page heading so keyboard and screen reader users land on the new content.
export function PageHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const location = useLocation()

  useEffect(() => {
    if (location.key !== 'default') ref.current?.focus()
  }, [location.key])

  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  )
}
