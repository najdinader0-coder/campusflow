import { validateEmail, validatePassword, validateRegistration } from '../services/auth';
describe('authentication validation', () => {
  it('accepts a university email', () => expect(validateEmail('student@campusflow.edu')).toBeUndefined());
  it('rejects non-university email', () => expect(validateEmail('student@example.com')).toContain('.edu'));
  it('requires a strong password', () => {
    expect(validatePassword('short')).toBeDefined();
    expect(validatePassword('Campus123!')).toBeUndefined();
  });
  it('checks profile fields and matching registration passwords', () => {
    const errors = validateRegistration({
      name: 'Alex Morgan',
      email: 'alex@campusflow.edu',
      studentId: '20260001',
      phone: '03123456',
      faculty: 'Engineering',
      password: 'Campus123!',
      confirmPassword: 'Nope1234',
    });
    expect(errors.confirmPassword).toBeDefined();
    expect(
      validateRegistration({
        name: 'Alex Morgan',
        email: 'alex@campusflow.edu',
        studentId: '20260001',
        phone: '03123456',
        faculty: 'Engineering',
        password: 'Campus123!',
        confirmPassword: 'Campus123!',
      }),
    ).toEqual({});
  });
});
