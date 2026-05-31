/**
 * Format dynamic values to currency strings if needed in logs.
 * @param {number} value 
 * @returns {string}
 */
const formatRWF = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0
  }).format(value);
};

/**
 * Standardizes inputs or date formats
 * @param {Date|string} date 
 * @returns {string}
 */
const formatDate = (date) => {
  return new Date(date).toISOString().slice(0, 19).replace('T', ' ');
};

module.exports = {
  formatRWF,
  formatDate
};
