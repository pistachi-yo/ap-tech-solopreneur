import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import type {
  ChecklistItem,
  Pattern,
  PatternSection,
  PatternSkill,
  PatternStep,
  StepNote,
  StepResource,
} from '@/types/database'

export interface ResourceRef {
  slug: string
  title: string
  summary: string | null
}

export interface StepLink extends ResourceRef {
  label: string | null
  // The note this link belongs to; null shows it in the step's first note.
  noteId: number | null
}

export interface ChecklistEntry extends ChecklistItem {
  resource: ResourceRef | null
}

export interface SkillEntry extends PatternSkill {
  resource: ResourceRef | null
}

interface UsePatternStepsResult {
  pattern: Pattern | null
  steps: PatternStep[]
  sections: PatternSection[]
  stepLinks: Map<number, StepLink[]>
  notes: Map<number, StepNote[]>
  checklist: ChecklistEntry[]
  skills: SkillEntry[]
  loading: boolean
  error: string | null
  notFound: boolean
  reload: () => void
}

interface Loaded {
  slug: string
  pattern: Pattern | null
  steps: PatternStep[]
  sections: PatternSection[]
  stepLinks: Map<number, StepLink[]>
  notes: Map<number, StepNote[]>
  checklist: ChecklistEntry[]
  skills: SkillEntry[]
}

const NO_LINKS: Map<number, StepLink[]> = new Map()
const NO_NOTES: Map<number, StepNote[]> = new Map()
const NOTE_KIND_ORDER: Record<StepNote['kind'], number> = {
  why: 0,
  tip: 1,
  watch_out: 2,
}

class LoadFailed extends Error {}

// Everything one project needs, in three round trips: the project, then its
// rows, then the notes and links for its steps (both at once).
async function fetchPattern(patternSlug: string): Promise<Loaded> {
  const patternResult = await supabase
    .from('patterns')
    .select('*')
    .eq('slug', patternSlug)
    .maybeSingle()
  if (patternResult.error) throw new LoadFailed()
  const pattern = patternResult.data
  if (pattern === null) {
    return {
      slug: patternSlug,
      pattern: null,
      steps: [],
      sections: [],
      stepLinks: NO_LINKS,
      notes: NO_NOTES,
      checklist: [],
      skills: [],
    }
  }
  const id = pattern.id
  const [stepsResult, sectionsResult, itemsResult, skillsResult, resourcesResult] =
    await Promise.all([
      supabase
        .from('pattern_instructions')
        .select('*')
        .eq('pattern_id', id)
        .order('step_number'),
      supabase
        .from('pattern_sections')
        .select('*')
        .eq('pattern_id', id)
        .order('position'),
      supabase
        .from('pattern_checklist_items')
        .select('*')
        .eq('pattern_id', id)
        .order('position'),
      supabase
        .from('pattern_skills')
        .select('*')
        .eq('pattern_id', id)
        .order('position'),
      // The resource list is small; titles and slugs are joined in memory.
      supabase.from('resources').select('id, slug, title, summary'),
    ])
  if (
    stepsResult.error ||
    sectionsResult.error ||
    itemsResult.error ||
    skillsResult.error ||
    resourcesResult.error
  ) {
    throw new LoadFailed()
  }

  const steps = stepsResult.data
  let linkRows: StepResource[] = []
  let noteRows: StepNote[] = []
  if (steps.length > 0) {
    const stepIds = steps.map((step) => step.id)
    const [notesResult, linksResult] = await Promise.all([
      supabase
        .from('step_notes')
        .select('*')
        .in('instruction_id', stepIds)
        .order('position'),
      supabase
        .from('step_resources')
        .select('*')
        .in('instruction_id', stepIds)
        .order('position'),
    ])
    if (notesResult.error || linksResult.error) throw new LoadFailed()
    noteRows = notesResult.data.map((row) => ({
      ...row,
      kind: row.kind as StepNote['kind'],
    }))
    linkRows = linksResult.data
  }

  const refs = new Map<number, ResourceRef>(
    resourcesResult.data.map((row) => [
      row.id,
      { slug: row.slug, title: row.title, summary: row.summary },
    ]),
  )
  const refFor = (resourceId: number | null): ResourceRef | null =>
    resourceId === null ? null : (refs.get(resourceId) ?? null)

  const stepLinks = new Map<number, StepLink[]>()
  for (const row of linkRows) {
    const ref = refs.get(row.resource_id)
    if (!ref) continue
    const list = stepLinks.get(row.instruction_id) ?? []
    list.push({ ...ref, label: row.label, noteId: row.note_id })
    stepLinks.set(row.instruction_id, list)
  }

  const notes = new Map<number, StepNote[]>()
  for (const row of noteRows) {
    const list = notes.get(row.instruction_id) ?? []
    list.push(row)
    notes.set(row.instruction_id, list)
  }
  // Kind order first (why, tip, watch out), then the stored position.
  for (const list of notes.values()) {
    list.sort(
      (a, b) =>
        NOTE_KIND_ORDER[a.kind] - NOTE_KIND_ORDER[b.kind] ||
        a.position - b.position,
    )
  }

  return {
    slug: patternSlug,
    pattern,
    steps,
    sections: sectionsResult.data,
    stepLinks,
    notes,
    checklist: itemsResult.data.map((item) => ({
      ...item,
      kind: item.kind as ChecklistItem['kind'],
      resource: refFor(item.resource_id),
    })),
    skills: skillsResult.data.map((skill) => ({
      ...skill,
      resource: refFor(skill.resource_id),
    })),
  }
}

// Projects already fetched this visit. A page that needs one shows it at once
// and checks for changes in the background, so moving between the overview and
// the reader (or opening a project that was prefetched) does not wait.
const cache = new Map<string, Loaded>()
const inflight = new Map<string, Promise<Loaded>>()

function getPattern(patternSlug: string): Promise<Loaded> {
  const existing = inflight.get(patternSlug)
  if (existing) return existing
  const promise = fetchPattern(patternSlug)
    .then((result) => {
      cache.set(patternSlug, result)
      return result
    })
    .finally(() => {
      inflight.delete(patternSlug)
    })
  inflight.set(patternSlug, promise)
  return promise
}

// Start loading a project ahead of the click, for example on hover.
export function prefetchPattern(patternSlug: string): void {
  if (cache.has(patternSlug) || inflight.has(patternSlug)) return
  getPattern(patternSlug).catch(() => {
    // A failed prefetch is not an error; the page will try again.
  })
}

export function clearPatternCache(): void {
  cache.clear()
  inflight.clear()
}

export function usePatternSteps(slug: string | null): UsePatternStepsResult {
  // Results are stored with the slug they belong to, so navigating between
  // patterns never shows the previous pattern's data.
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [failedSlug, setFailedSlug] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (slug === null) return
    let active = true
    getPattern(slug).then(
      (result) => {
        if (active) setLoaded(result)
      },
      () => {
        if (active) setFailedSlug(slug)
      },
    )
    return () => {
      active = false
    }
  }, [slug, version])

  function reload() {
    setFailedSlug(null)
    setVersion((current) => current + 1)
  }

  if (slug === null) {
    return {
      pattern: null,
      steps: [],
      sections: [],
      stepLinks: NO_LINKS,
      notes: NO_NOTES,
      checklist: [],
      skills: [],
      loading: false,
      error: null,
      notFound: true,
      reload,
    }
  }

  const current = loaded?.slug === slug ? loaded : (cache.get(slug) ?? null)
  const error =
    failedSlug === slug && !current
      ? 'Could not load this project. Please try again.'
      : null

  return {
    pattern: current?.pattern ?? null,
    steps: current?.steps ?? [],
    sections: current?.sections ?? [],
    stepLinks: current?.stepLinks ?? NO_LINKS,
    notes: current?.notes ?? NO_NOTES,
    checklist: current?.checklist ?? [],
    skills: current?.skills ?? [],
    loading: !current && !error,
    error,
    notFound: current !== null && current.pattern === null,
    reload,
  }
}
