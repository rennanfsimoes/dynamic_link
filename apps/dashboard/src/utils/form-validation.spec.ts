import {
  isAtLeastAge,
  isValidEmail,
  isValidName,
  isValidPassword,
  latestBirthDateForAge,
} from './form-validation';

describe('form validation', () => {
  it('accepts a normal email and plus addressing', () => {
    expect(isValidEmail('address+anything@gmail.com')).toBe(true);
    expect(isValidEmail(' user+tag@gmail.com ')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('user@')).toBe(false);
    expect(isValidEmail('@gmail.com')).toBe(false);
  });

  it('requires a password of at least 6 characters', () => {
    expect(isValidPassword('12345')).toBe(false);
    expect(isValidPassword('123456')).toBe(true);
    expect(isValidPassword('secret')).toBe(true);
  });

  it('accepts a personal name and rejects numbers or symbols', () => {
    expect(isValidName('Ana')).toBe(true);
    expect(isValidName('João Silva')).toBe(true);
    expect(isValidName("Maria d'Ávila")).toBe(true);
    expect(isValidName('Ana-Maria')).toBe(true);
    expect(isValidName('A')).toBe(false);
    expect(isValidName('João2')).toBe(false);
    expect(isValidName('   ')).toBe(false);
  });

  it('requires at least 18 years of age', () => {
    const today = new Date(2026, 11, 4);
    expect(isAtLeastAge('2008-12-04', 18, today)).toBe(true);
    expect(isAtLeastAge('2008-12-05', 18, today)).toBe(false);
    expect(isAtLeastAge('2010-01-01', 18, today)).toBe(false);
    expect(isAtLeastAge('2026-02-31', 18, today)).toBe(false);
    expect(latestBirthDateForAge(18, today)).toBe('2008-12-04');
  });
});
