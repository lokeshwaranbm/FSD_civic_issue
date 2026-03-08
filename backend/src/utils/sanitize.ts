export function sanitizeInput(value: unknown): string {
  if (typeof value !== 'string') return '';

  return value
    .trim()
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '');
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
