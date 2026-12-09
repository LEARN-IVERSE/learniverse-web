/** Share of the possible lesson stars a learner has earned in a subject, 0..1. */
export function starShare(subject: { stars: number; star_total: number }): number {
  return subject.star_total > 0 ? Math.min(1, subject.stars / subject.star_total) : 0;
}
