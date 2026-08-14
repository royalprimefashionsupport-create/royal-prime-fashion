export function formatOrderTimestamp(input?: any, fallbackDateStr?: string): string {
  if (!input && !fallbackDateStr) return '';

  let date: Date | null = null;

  const tryParse = (val: any): Date | null => {
    if (!val) return null;

    // Firestore Timestamp with toDate()
    if (typeof val === 'object' && typeof val.toDate === 'function') {
      try {
        const d = val.toDate();
        if (d instanceof Date && !isNaN(d.getTime())) return d;
      } catch (e) {
        // ignore
      }
    }

    // Firestore Timestamp object { seconds, nanoseconds }
    if (typeof val === 'object' && typeof val.seconds === 'number') {
      const d = new Date(val.seconds * 1000);
      if (!isNaN(d.getTime())) return d;
    }

    if (val instanceof Date) {
      if (!isNaN(val.getTime())) return val;
    }

    if (typeof val === 'number') {
      const d = new Date(val);
      if (!isNaN(d.getTime())) return d;
    }

    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return null;

      // Check if it already matches "DD MMM YYYY, hh:mm AM/PM" or "DD MMM YYYY, h:mm AM/PM"
      const match = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4}),?\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*([APap][Mm])$/);
      if (match) {
        const [, dayStr, monthStr, yearStr, hourStr, minStr, ampmStr] = match;
        const day = dayStr.padStart(2, '0');
        const month = monthStr.charAt(0).toUpperCase() + monthStr.slice(1, 3).toLowerCase();
        const year = yearStr;
        let hour = parseInt(hourStr, 10);
        if (hour === 0) hour = 12;
        const hourPadded = String(hour).padStart(2, '0');
        const min = minStr.padStart(2, '0');
        const ampm = ampmStr ? ampmStr.toUpperCase() : 'AM';

        // Return a Date object even if it's already formatted
        const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthIndex = monthsShort.findIndex(m => m.toLowerCase() === month.toLowerCase());
        const d = new Date(parseInt(year), monthIndex, parseInt(day), ampm === 'PM' && hour !== 12 ? hour + 12 : (ampm === 'AM' && hour === 12 ? 0 : hour), parseInt(min));
        if (!isNaN(d.getTime())) return d;
      }

      // Try standard Date parsing for ISO strings, timestamps, or date strings
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) return d;
    }

    return null;
  };

  date = tryParse(input);
  if (!date && fallbackDateStr) {
    date = tryParse(fallbackDateStr);
  }

  if (!date) {
    if (typeof input === 'string' && input.trim()) return input.trim();
    if (typeof fallbackDateStr === 'string' && fallbackDateStr.trim()) return fallbackDateStr.trim();
    return '';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hoursStr = String(hours).padStart(2, '0');

  return `${day} ${month} ${year}, ${hoursStr}:${minutes} ${ampm}`;
}
