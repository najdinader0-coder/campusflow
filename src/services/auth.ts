import { loadAccounts, saveAccounts } from './storage';
import type { LocalAccount, SessionUser } from '../types/models';

export const DEMO_ACCOUNT = {
  email: 'student@campusflow.edu',
  password: 'Campus123!',
  name: 'Alex Morgan',
  studentId: '20260001',
  phone: '03123456',
  faculty: 'Engineering',
};

export type AuthFields = {
  name?: string;
  email: string;
  studentId?: string;
  phone?: string;
  faculty?: string;
  password: string;
  confirmPassword?: string;
};
export type ValidationErrors = Partial<Record<keyof AuthFields, string>>;

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return 'Enter your university email.';
  if (!/^[^\s@]+@[^\s@]+\.edu$/i.test(email.trim())) return 'Use a valid university .edu email address.';
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password))
    return 'Include uppercase, lowercase, and a number.';
  return undefined;
}

export function validateRegistration(fields: AuthFields): ValidationErrors {
  const errors: ValidationErrors = {
    email: validateEmail(fields.email),
    password: validatePassword(fields.password),
  };
  if (!fields.name?.trim()) errors.name = 'Enter your name.';
  if (fields.name && fields.name.trim().length < 2) errors.name = 'Use at least 2 characters.';
  if (!/^\d{8}$/.test(fields.studentId ?? '')) errors.studentId = 'Student ID must contain exactly 8 digits.';
  if (!/^(?:\+961|0)3\d{6}$/.test((fields.phone ?? '').replace(/[ -]/g, '')))
    errors.phone = 'Use a Lebanese mobile number, e.g. 03123456.';
  if (!fields.faculty?.trim()) errors.faculty = 'Select or enter your faculty.';
  if (fields.confirmPassword !== fields.password) errors.confirmPassword = 'Passwords do not match.';
  return Object.fromEntries(Object.entries(errors).filter(([, value]) => value)) as ValidationErrors;
}

async function accountsWithDemo(): Promise<LocalAccount[]> {
  const accounts = await loadAccounts();
  if (accounts.some((account) => account.email === DEMO_ACCOUNT.email)) return accounts;
  const demo: LocalAccount = {
    id: 'demo-student',
    email: DEMO_ACCOUNT.email,
    name: DEMO_ACCOUNT.name,
    password: DEMO_ACCOUNT.password,
    studentId: DEMO_ACCOUNT.studentId,
    phone: DEMO_ACCOUNT.phone,
    faculty: DEMO_ACCOUNT.faculty,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
  const nextAccounts = [...accounts, demo];
  await saveAccounts(nextAccounts);
  return nextAccounts;
}

export async function register(
  fields: Required<Pick<AuthFields, 'name' | 'email' | 'studentId' | 'phone' | 'faculty' | 'password'>>,
): Promise<SessionUser> {
  const accounts = await accountsWithDemo();
  const email = fields.email.trim().toLowerCase();
  if (accounts.some((account) => account.email.toLowerCase() === email))
    throw new Error('An account already exists for this email. Try logging in.');
  const account: LocalAccount = {
    id: `local-${Date.now()}`,
    name: fields.name.trim(),
    email,
    password: fields.password,
    studentId: fields.studentId,
    phone: fields.phone.replace(/[ -]/g, ''),
    faculty: fields.faculty.trim(),
    createdAt: new Date().toISOString(),
  };
  await saveAccounts([...accounts, account]);
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    studentId: account.studentId,
    phone: account.phone,
    faculty: account.faculty,
  };
}

export async function login(email: string, password: string): Promise<SessionUser> {
  const accounts = await accountsWithDemo();
  const account = accounts.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
  );
  if (!account) throw new Error('Email or password is incorrect.');
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    studentId: account.studentId,
    phone: account.phone,
    faculty: account.faculty,
  };
}
