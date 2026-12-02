import { useEffect } from 'react'

// Gives the page its own tab title while it is shown, and puts the previous one
// back when it goes, so the tab, history and screen readers name where you are.
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}
