import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-MY', {
    currency: 'MYR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(amount);
}

export function timeAgo(date: string) {
  return dayjs(date).fromNow();
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function requireText(value: string, field: string) {
  if (!value.trim()) {
    throw new Error(`${field} is required.`);
  }
}
