// Which way the reader is going, for the step-to-step transition to read. The
// page sets it just before it navigates and it clears itself once the
// transition is over; the styles in index.css pick the direction up from the
// data-step-dir attribute. A jump (the steps list, a link) sets nothing and
// the step simply fades.
export type StepDirection = 'next' | 'prev'

let clearTimer: number | undefined

export function markStepDirection(direction: StepDirection): void {
  const root = document.documentElement
  root.dataset.stepDir = direction
  window.clearTimeout(clearTimer)
  clearTimer = window.setTimeout(() => {
    delete root.dataset.stepDir
  }, 600)
}
