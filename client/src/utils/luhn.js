/**
 * Validate 15-digit IMEI using Luhn algorithm
 */
export function validateImei(imei) {
  if (!imei) return { isValid: false, message: 'IMEI is required' };
  const clean = imei.trim();
  
  if (!/^\d+$/.test(clean)) {
    return { isValid: false, message: 'IMEI must contain only numeric digits' };
  }

  if (clean.length < 15) {
    return { isValid: false, inProgress: true, message: `${15 - clean.length} more digit(s) needed` };
  }

  if (clean.length > 15) {
    return { isValid: false, message: 'IMEI must be exactly 15 digits' };
  }

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = parseInt(clean[i], 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  const isValid = sum % 10 === 0;
  return {
    isValid,
    message: isValid ? 'Valid Luhn Checksum' : 'Invalid Luhn Checksum (Check for typo)'
  };
}
