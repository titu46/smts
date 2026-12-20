/**
 * Validates a 15-digit IMEI number using the Luhn algorithm.
 * @param {string} imei 
 * @returns {boolean}
 */
export function isValidImei(imei) {
  if (!imei || typeof imei !== 'string') return false;
  const clean = imei.trim();
  if (!/^\d{15}$/.test(clean)) return false;

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = parseInt(clean[i], 10);
    // For standard 15-digit IMEI, double every 2nd digit from left (indexes 1, 3, 5, 7, 9, 11, 13)
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

/**
 * Computes the Luhn check digit for a 14-digit IMEI prefix.
 * @param {string} prefix14 
 * @returns {number}
 */
export function calculateLuhnCheckDigit(prefix14) {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let digit = parseInt(prefix14[i], 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Generates a random, valid 15-digit IMEI number.
 * Typical prefixes: 86 (China/Xiaomi), 35 (Europe/Apple/Samsung), 52 (Infinix/Tecno)
 * @param {string} [prefix] Optional 2-8 digit prefix
 * @returns {string} 15-digit valid Luhn IMEI
 */
export function generateValidImei(prefix = '86') {
  let imei14 = prefix;
  while (imei14.length < 14) {
    imei14 += Math.floor(Math.random() * 10).toString();
  }
  const checkDigit = calculateLuhnCheckDigit(imei14);
  return `${imei14}${checkDigit}`;
}
