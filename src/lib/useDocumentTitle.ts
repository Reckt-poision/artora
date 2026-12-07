import { useEffect } from 'react'

import { SITE } from '../data'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ?? `${SITE.name} — ${SITE.tagline}`
  }, [title])
}
