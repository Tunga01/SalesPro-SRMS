/**
 * Formats a number as Rwandan Francs (RWF)
 * @param {number} amount 
 * @returns {string}
 */
export const formatRWF = (amount) => {
  if (amount === undefined || amount === null) return '0 FRW';
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })
    .format(amount)
    .replace('RWF', 'FRW'); // Standard presentation in Rwanda is FRW
};

/**
 * Formats standard ISO/MySQL datetime to human readable string
 * @param {string|Date} dateString 
 * @returns {string}
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

/**
 * Formats dynamic dates to simple string keys for charts
 * @param {string} period 
 * @returns {string}
 */
export const formatPeriod = (period) => {
  if (!period) return '';
  // Check if period is Year-Week (e.g. 2026-22)
  if (period.includes('-') && period.length === 7 && !isNaN(period.split('-')[1])) {
    const [year, week] = period.split('-');
    return `Wk ${week}, ${year}`;
  }
  
  // Check if period is Year-Month (e.g. 2026-05)
  if (period.split('-').length === 2) {
    const date = new Date(`${period}-01`);
    return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(date);
  }

  // Daily Year-Month-Day (e.g. 2026-05-30)
  const date = new Date(period);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
};
