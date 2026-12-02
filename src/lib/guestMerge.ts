import { clearGuest, isGuestEmpty, readGuest } from '@/lib/guestStore'
import { supabase } from '@/lib/supabaseClient'

let inflight: Promise<void> = Promise.resolve()
let runningFor: string | null = null

// Resolves once the latest merge has settled, so a signed-in hook loads the
// account after the guest progress has joined it.
export function whenMerged(): Promise<void> {
  return inflight
}

// The ids that still exist. A step, project or checklist item deleted since it
// was saved is stale: it is never written, so it can never block the merge.
async function existing(
  table: 'pattern_instructions' | 'patterns' | 'pattern_checklist_items',
  ids: number[],
): Promise<number[]> {
  if (ids.length === 0) return []
  const { data, error } = await supabase.from(table).select('id').in('id', ids)
  if (error) throw error
  return (data ?? []).map((row) => row.id)
}

async function merge(userId: string): Promise<void> {
  const guest = readGuest()
  if (isGuestEmpty(guest)) return
  const completedAt = guest.steps
  const [stepIds, patternIds, itemIds] = await Promise.all([
    existing('pattern_instructions', Object.keys(completedAt).map(Number)),
    existing('patterns', guest.bookmarks),
    existing('pattern_checklist_items', guest.checklist),
  ])
  // ignoreDuplicates: what the account already has is left as it is.
  const writes = [
    stepIds.length > 0 &&
      supabase.from('instruction_progress').upsert(
        stepIds.map((id) => ({
          user_id: userId,
          instruction_id: id,
          completed: true,
          completed_at: completedAt[id],
        })),
        { onConflict: 'user_id,instruction_id', ignoreDuplicates: true },
      ),
    patternIds.length > 0 &&
      supabase.from('bookmarks').upsert(
        patternIds.map((id) => ({ user_id: userId, pattern_id: id })),
        { onConflict: 'user_id,pattern_id', ignoreDuplicates: true },
      ),
    itemIds.length > 0 &&
      supabase.from('checklist_progress').upsert(
        itemIds.map((id) => ({ user_id: userId, item_id: id, checked: true })),
        { onConflict: 'user_id,item_id', ignoreDuplicates: true },
      ),
  ]
  const results = await Promise.all(writes)
  for (const result of results) {
    if (result && result.error) throw result.error
  }
  clearGuest()
}

// Never rejects: a failed merge keeps the guest data and is tried again on the
// next load, and signing in is not held up by it.
// Auth events repeat (initial session, token refresh), so a merge already
// running for this user is reused rather than started again.
export function startMerge(userId: string): Promise<void> {
  if (runningFor === userId) return inflight
  runningFor = userId
  inflight = merge(userId)
    .catch(() => {})
    .finally(() => {
      runningFor = null
    })
  return inflight
}
