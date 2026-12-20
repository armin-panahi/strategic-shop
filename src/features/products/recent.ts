export const recentLimit = 20;

export function recordVisit(ids: readonly number[], id: number) {
  return [id, ...ids.filter(previous => previous !== id)].slice(0, recentLimit);
}
