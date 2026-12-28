export type ActivityKind = 'weights' | 'running' | 'swimming' | 'spinning' | 'yoga' | 'pilates' | 'other'

/** Goes by name, so types the user makes are recognised too. */
export function activityKind(type: string, name: string): ActivityKind {
  if (type === 'strength') return 'weights'
  if (/\b(run|running|jog|jogging)\b/i.test(name)) return 'running'
  if (/\bswim/i.test(name)) return 'swimming'
  if (/\b(spin|spinning|cycl\w*|bik\w*)\b/i.test(name)) return 'spinning'
  if (/\bpilates\b/i.test(name)) return 'pilates'
  if (/\b(yoga|stretch\w*)\b/i.test(name)) return 'yoga'
  return 'other'
}

/** Guidelines count one vigorous minute as two moderate ones. */
export const VIGOROUS_FACTOR = 2
export const usuallyVigorous = (name: string) => ['running', 'swimming', 'spinning'].includes(activityKind('', name))
