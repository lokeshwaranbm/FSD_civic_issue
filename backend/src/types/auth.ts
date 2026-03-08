export type UserRole = 'citizen' | 'staff' | 'admin';

export interface AuthPayload {
  userId: string;
  role: UserRole;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
