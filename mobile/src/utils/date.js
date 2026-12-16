const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (n) => String(n).padStart(2, '0');

// Date -> "YYYY-MM-DD" (local time), the format Laravel expects.
export const toYMD = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayYMD = () => toYMD(new Date());

export const addDaysYMD = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toYMD(d);
};

// "2026-12-16" -> "Dec 16, 2026"
export const formatDate = (ymd) => {
  if (!ymd) return '';
  const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(ymd);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};

// True when the task is not done and its due date is before today.
export const isOverdue = (ymd, completed) => !completed && !!ymd && String(ymd).slice(0, 10) < todayYMD();

export const isValidYMD = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
