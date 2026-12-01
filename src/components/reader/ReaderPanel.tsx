import { Segmented } from '@/components/reader/Segmented'
import { StepsList } from '@/components/reader/StepsList'
import { TEXT_SIZES, type TextSize } from '@/hooks/useTextSize'
import type { PatternSection, PatternStep } from '@/types/database'

export interface ReaderPanelProps {
  slug: string
  steps: PatternStep[]
  sections: PatternSection[]
  currentStepId: number | null
  finishedCurrent: boolean
  completedIds: Set<number>
  experienced: boolean
  onExperiencedChange: (experienced: boolean) => void
  textSize: TextSize
  onTextSizeChange: (size: TextSize) => void
  stayAwake: boolean
  onStayAwakeChange: (stayAwake: boolean) => void
  // Called after a step is chosen, so a sheet around the panel can close.
  onNavigate: () => void
}

const SIZE_OPTIONS: TextSize[] = ['sm', 'md', 'lg']
const SIZE_LABELS: Record<TextSize, string> = { sm: 'Small', md: 'Medium', lg: 'Large' }

// Reading options and the list of every step. It sits in a sheet on phones and
// tablets and in a fixed rail from 1024px up.
export function ReaderPanel({
  slug,
  steps,
  sections,
  currentStepId,
  finishedCurrent,
  completedIds,
  experienced,
  onExperiencedChange,
  textSize,
  onTextSizeChange,
  stayAwake,
  onStayAwakeChange,
  onNavigate,
}: ReaderPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-4 px-6">
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-semibold text-chestnut-label">Experience level</p>
          <Segmented
            label="Experience level"
            value={experienced ? 'experienced' : 'beginner'}
            onChange={(value) => onExperiencedChange(value === 'experienced')}
            options={[
              { value: 'beginner', content: 'Beginner' },
              { value: 'experienced', content: 'Experienced' },
            ]}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-semibold text-chestnut-label">Text size</p>
          <Segmented
            label="Text size"
            value={textSize}
            onChange={onTextSizeChange}
            options={SIZE_OPTIONS.map((size) => ({
              value: size,
              label: SIZE_LABELS[size],
              // Each option is drawn at roughly the size it sets.
              content: <span style={{ fontSize: TEXT_SIZES[size].size }}>AA</span>,
            }))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-semibold text-chestnut-label">Screen</p>
          <Segmented
            label="Screen"
            value={stayAwake ? 'awake' : 'normal'}
            onChange={(value) => onStayAwakeChange(value === 'awake')}
            options={[
              { value: 'awake', content: 'Stay awake' },
              { value: 'normal', content: 'Normal' },
            ]}
          />
        </div>
      </div>
      <StepsList
        slug={slug}
        steps={steps}
        sections={sections}
        currentId={currentStepId}
        finishedCurrent={finishedCurrent}
        completedIds={completedIds}
        onNavigate={onNavigate}
        className="flex-1"
      />
    </div>
  )
}
