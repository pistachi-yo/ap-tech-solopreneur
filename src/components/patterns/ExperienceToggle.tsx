import { useState } from 'react'
import { Segmented } from '@/components/reader/Segmented'

interface ExperienceToggleProps {
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
}

// The Beginner / Experienced setting, with one line saying what each shows.
// It has no visible label: the control and the line under it say what it is.
// Screen readers still get "Select instructions type" from the section and the
// radio group.
export function ExperienceToggle({ experienced, onExperiencedChange }: ExperienceToggleProps) {
  // The line under the control fades in when the reader changes the setting,
  // never when the page loads.
  const [changed, setChanged] = useState(false)
  return (
    <section aria-label="Instructions type" className="flex flex-col gap-2">
      <Segmented
        label="Select instructions type"
        value={experienced ? 'experienced' : 'beginner'}
        onChange={(value) => {
          setChanged(true)
          onExperiencedChange(value === 'experienced')
        }}
        options={[
          { value: 'beginner', content: 'Beginner' },
          { value: 'experienced', content: 'Experienced' },
        ]}
      />
      {/* Two lines tall in both states, so the band below does not move when the
          setting changes. */}
      <p
        key={experienced ? 'experienced' : 'beginner'}
        className={`min-h-12 text-body-sm text-chestnut-label${changed ? ' seg-note-in' : ''}`}
      >
        {experienced
          ? 'Steps only, without the notes.'
          : 'Steps with tips and the why.'}
      </p>
    </section>
  )
}
