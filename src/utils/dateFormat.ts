export function formatDateDDMMYYYY(input: Date | number | string | null | undefined): string {
  if (!input) {
    return new Date().toLocaleDateString('en-GB');
  }
  if (typeof input === 'string') {
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(input.trim())) {
      return input.trim();
    }
    if (/^\d{4}-\d{2}-\d{2}/.test(input.trim())) {
      const [y, m, d] = input.trim().slice(0, 10).split('-');
      return `${d}/${m}/${y}`;
    }
  }
  const dateObj = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(dateObj.getTime())) {
    return new Date().toLocaleDateString('en-GB');
  }
  return dateObj.toLocaleDateString('en-GB');
}

export function formatDateTimeDDMMYYYY(input: Date | number | string | null | undefined): string {
  const dateObj = input instanceof Date ? input : input ? new Date(input) : new Date();
  if (Number.isNaN(dateObj.getTime())) {
    return new Date().toLocaleDateString('en-GB');
  }
  const datePart = dateObj.toLocaleDateString('en-GB');
  const timePart = dateObj.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart} ${timePart}`;
}

export function htmlDateToDDMMYYYY(htmlDate: string): string {
  if (!htmlDate) return '';
  const match = htmlDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return formatDateDDMMYYYY(htmlDate);
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function ddmmyyyyToHtmlDate(ddmmyyyy: string): string {
  if (!ddmmyyyy) return '';
  const match = ddmmyyyy.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export function parseAnyTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null) {
    const maybeTs = val as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
    if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
  }
  if (typeof val === 'string') {
    const ddmmyyyy = val.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
    if (ddmmyyyy) {
      const day = Number(ddmmyyyy[1]);
      const month = Number(ddmmyyyy[2]) - 1;
      const year = Number(ddmmyyyy[3]);
      const hour = ddmmyyyy[4] ? Number(ddmmyyyy[4]) : 0;
      const min = ddmmyyyy[5] ? Number(ddmmyyyy[5]) : 0;
      return new Date(year, month, day, hour, min).getTime();
    }
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function formatNairaInput(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('₦')) return cleaned;
  return `₦${cleaned}`;
}

export function parseNumericPrice(priceStr: string | undefined): number {
  if (!priceStr) return 0;
  const num = Number(priceStr.replace(/[^0-9.]/g, ''));
  return Number.isNaN(num) ? 0 : num;
}
