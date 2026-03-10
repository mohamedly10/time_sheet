import { AccountingPeriod } from '@/core/types';
import { format, subMonths, setDate } from 'date-fns';
import { ar } from 'date-fns/locale';

/**
 * From a given calendar month (e.g. "2026-02"), compute the
 * accounting period: 15th of the previous month → 16th of the selected month.
 */
export function getAccountingPeriod(year: number, month: number): AccountingPeriod {
    // month is 1-indexed (1 = January)
    const selectedMonthDate = new Date(year, month - 1, 1);
    const prevMonth = subMonths(selectedMonthDate, 1);

    const start = setDate(prevMonth, 15);
    const end = setDate(selectedMonthDate, 16);

    return {
        label: format(selectedMonthDate, 'MMMM yyyy', { locale: ar }),
        start,
        end,
    };
}

export function formatPeriodRange(period: AccountingPeriod): string {
    return `${format(period.start, 'd MMM yyyy', { locale: ar })} – ${format(period.end, 'd MMM yyyy', { locale: ar })}`;
}

export function getAvailableMonths(count = 12): Array<{ year: number; month: number; label: string }> {
    const now = new Date();
    const result = [];
    for (let i = 0; i < count; i++) {
        const d = subMonths(now, i);
        result.push({
            year: d.getFullYear(),
            month: d.getMonth() + 1,
            label: format(d, 'MMMM yyyy', { locale: ar }),
        });
    }
    return result;
}

export function getDaysInPeriod(period: AccountingPeriod): Date[] {
    const days: Date[] = [];
    let current = new Date(period.start);
    while (current <= period.end) {
        days.push(new Date(current));
        current.setDate(current.getDate() + 1);
    }
    return days;
}

export function isHoliday(date: Date): boolean {
    const day = date.getDay();
    return day === 5 || day === 6; // Friday = 5, Saturday = 6
}
