export interface Category {
  id: string;
  label: string;
  emoji: string;
  group: 'outdoor' | 'indoor';
}

/** Activities (ids are stored in entries, so never rename an id). */
export const CATEGORIES: Category[] = [
  { id: 'scooting', label: 'Scooting', emoji: '🛴', group: 'outdoor' },
  { id: 'sport', label: 'Sport', emoji: '⚽', group: 'outdoor' },
  { id: 'walking', label: 'Walking', emoji: '🚶', group: 'outdoor' },
  { id: 'hanging-out', label: 'Hanging out', emoji: '🤙', group: 'outdoor' },
  { id: 'cycling', label: 'Cycling', emoji: '🚲', group: 'outdoor' },
  { id: 'park', label: 'Park / playing', emoji: '🛝', group: 'outdoor' },
  { id: 'swimming', label: 'Swimming', emoji: '🏊', group: 'outdoor' },
  { id: 'exploring', label: 'Exploring', emoji: '🧭', group: 'outdoor' },
  { id: 'workout', label: 'Workout', emoji: '🏋️', group: 'indoor' },
  { id: 'dancing', label: 'Dancing', emoji: '💃', group: 'indoor' },
  { id: 'trampoline', label: 'Trampoline', emoji: '🤸', group: 'indoor' },
  { id: 'indoor-sport', label: 'Indoor sport', emoji: '🏀', group: 'indoor' },
];

export const CATEGORY_GROUPS: { id: Category['group']; label: string; emoji: string }[] = [
  { id: 'outdoor', label: 'Outdoors', emoji: '🌳' },
  { id: 'indoor', label: 'Indoors', emoji: '🏠' },
];

export const ACTIVE_EMOJI = '⚡';

export function findCategory(id?: string): Category | undefined {
  if (!id) return undefined;
  return CATEGORIES.find((c) => c.id === id);
}
