import { Segmented } from '@/components/reader/Segmented'

interface ExperienceToggleProps {
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
}

// The Beginner / Experienced setting, with one line saying what each shows.
// It sits under the way into the steps, just above the sections it changes.
export function ExperienceToggle({ experienced, onExperiencedChange }: ExperienceToggleProps) {
  return (
    <section aria-label="Instructions type" className="flex flex-col gap-2">
      <p className="text-body-sm font-semibold text-chestnut-label">Select instructions type</p>
      <Segmented
        label="Select instructions type"
        value={experienced ? 'experienced' : 'beginner'}
        onChange={(value) => onExperiencedChange(value === 'experienced')}
        options={[
          { value: 'beginner', content: 'Beginner' },
          { value: 'experienced', content: 'Experienced' },
        ]}
      />
      <p className="text-body-sm text-chestnut-label">
        {experienced
          ? 'Instructions only for more experienced sewists.'
          : 'Includes detailed instructions and extra tips to help understand each step.'}
      </p>
    </section>
  )
}
