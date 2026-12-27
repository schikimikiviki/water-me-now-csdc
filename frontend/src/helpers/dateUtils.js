// Europe/Vienna calendar date helpers (SRS §2.2, HLD §1.4)
const VIENNA_TZ = 'Europe/Vienna';

/**
 * Returns today's date in Europe/Vienna as an ISO calendar string "YYYY-MM-DD".
 */
export function getTodayViennaISO() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: VIENNA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Formats an ISO date string ("YYYY-MM-DD" or full ISO timestamp) as "dd/mm/yyyy".
 */
export function formatDateVienna(dateString) {
  if (!dateString) return 'Date not available';
  const datePart = String(dateString).slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length !== 3) return dateString;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

/**
 * Computes the SRS due status ("Overdue" | "Due today" | "Upcoming")
 * using Europe/Vienna calendar dates with no time-of-day comparison.
 */
export function getDueStatus(dueDateString) {
  if (!dueDateString) return 'Upcoming';
  const dueISO = String(dueDateString).slice(0, 10);
  const todayISO = getTodayViennaISO();

  if (dueISO < todayISO) return 'Overdue';
  if (dueISO === todayISO) return 'Due today';
  return 'Upcoming';
}

/**
 * Validates that a completion date is between createdOn and today (Europe/Vienna).
 * Returns an error message string if invalid, or null if valid.
 */
export function validateCompletionDate(completedOnISO, createdOnISO) {
  if (!completedOnISO) {
    return 'Please select a completion date.';
  }
  const todayISO = getTodayViennaISO();
  const completedPart = String(completedOnISO).slice(0, 10);

  if (completedPart > todayISO) {
    return `Completion date cannot be after today (${formatDateVienna(todayISO)}).`;
  }

  if (createdOnISO) {
    const createdPart = String(createdOnISO).slice(0, 10);
    if (completedPart < createdPart) {
      return `Completion date cannot be before the task creation date (${formatDateVienna(createdPart)}).`;
    }
  }

  return null;
}

/**
 * Formats a repetition cycle enum/string nicely for display.
 */
export function formatRepetitionCycle(cycle) {
  if (!cycle) return '';
  const map = {
    DAILY: 'Daily',
    WEEKLY: 'Weekly',
    MONTHLY: 'Monthly',
    QUARTERLY: 'Every quarter',
    EVERY_QUARTER: 'Every quarter',
  };
  return map[cycle] || String(cycle).replaceAll('_', ' ').toLowerCase();
}
