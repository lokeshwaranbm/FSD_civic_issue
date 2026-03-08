import bcrypt from 'bcryptjs';
import { UserModel } from '../models/User';

async function ensureUser(
  email: string,
  name: string,
  plainPassword: string,
  role: 'citizen' | 'staff' | 'admin'
): Promise<void> {
  const existing = await UserModel.findOne({ email });
  if (existing) return;

  const passwordHash = await bcrypt.hash(plainPassword, 12);
  await UserModel.create({
    email,
    name,
    passwordHash,
    role,
  });
}

export async function seedDefaultUsers(): Promise<void> {
  await ensureUser('c1@gmail.com', 'Citizen User', 'c1@123', 'citizen');
  await ensureUser('s1@gmail.com', 'Staff User', 's1@123', 'staff');
  await ensureUser('admin@gmail.com', 'Admin User', 'admin@123', 'admin');
}
