const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const NAME_PATTERN = /^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u;

export const MIN_PASSWORD_LENGTH = 6;
export const MIN_AGE = 18;

export function isValidEmail(email: string): boolean {
  const value = email.trim();
  if (!value || value.length > 254) return false;
  return EMAIL_PATTERN.test(value);
}

export function isValidPassword(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH;
}

export function isValidName(name: string): boolean {
  const value = name.trim().replace(/\s+/g, ' ');
  if (value.length < 2 || value.length > 80) return false;
  return NAME_PATTERN.test(value);
}

export function isAtLeastAge(
  dateOfBirth: string,
  minimumAge: number,
  today = new Date()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return false;

  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const dob = new Date(year, month - 1, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  ) {
    return false;
  }

  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }

  return age >= minimumAge;
}

export function latestBirthDateForAge(
  minimumAge: number,
  today = new Date()
): string {
  const date = new Date(
    today.getFullYear() - minimumAge,
    today.getMonth(),
    today.getDate()
  );
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
