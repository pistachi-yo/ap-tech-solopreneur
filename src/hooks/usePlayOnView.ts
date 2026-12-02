import { useEffect, useRef } from 'react'

/** Starts a row's icon once, when most of the row is on screen. */
export function usePlayOnView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const play = () => el.setAttribute('data-play', '')
    if (typeof IntersectionObserver === 'undefined') {
      play()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play()
          observer.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}
