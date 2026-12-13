import type { CourseSummary } from '../lib/api';

/** Demo rupee prices. These are deliberately simple and consistent with the course level. */
const PRICE_BY_LEVEL: Record<CourseSummary['level'], number> = {
  beginner: 149,
  intermediate: 249,
  advanced: 399,
};

export function priceForCourse(course: CourseSummary): number {
  return PRICE_BY_LEVEL[course.level] ?? 249;
}

export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}