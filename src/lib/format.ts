export const formatEgyptPhone = (phone: string): string => {
  if (!phone) return "";

  // Remove spaces, dashes and other non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // Remove Egypt country code (20)
  if (cleaned.startsWith("20")) {
    cleaned = cleaned.slice(2);
  }

  // Add leading zero if missing
  if (!cleaned.startsWith("0")) {
    cleaned = `0${cleaned}`;
  }

  // Format Egyptian mobile numbers: 0100 123 4567
  if (/^01[0125]\d{8}$/.test(cleaned)) {
    return cleaned.replace(/^(01\d{2})(\d{3})(\d{4})$/, "$1 $2 $3");
  }

  return cleaned;
};