import { UserRole } from '../types/auth';

export interface UserDocument {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  save(): Promise<void>;
}

type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
};

type FindUserQuery = {
  email?: string;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: {
    $gt: Date;
  };
};

const users = new Map<string, InMemoryUserDocument>();

class InMemoryUserDocument implements UserDocument {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Omit<UserDocument, 'save'>) {
    this._id = data._id;
    this.name = data.name;
    this.email = data.email;
    this.passwordHash = data.passwordHash;
    this.role = data.role;
    this.resetPasswordTokenHash = data.resetPasswordTokenHash;
    this.resetPasswordExpiresAt = data.resetPasswordExpiresAt;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  async save(): Promise<void> {
    this.updatedAt = new Date();
    users.set(this._id, this);
  }
}

function matchesQuery(user: InMemoryUserDocument, query: FindUserQuery): boolean {
  if (query.email && user.email !== query.email) {
    return false;
  }

  if (query.resetPasswordTokenHash && user.resetPasswordTokenHash !== query.resetPasswordTokenHash) {
    return false;
  }

  if (query.resetPasswordExpiresAt?.$gt) {
    const expiresAt = user.resetPasswordExpiresAt;
    if (!expiresAt || expiresAt <= query.resetPasswordExpiresAt.$gt) {
      return false;
    }
  }

  return true;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const UserModel = {
  async findOne(query: FindUserQuery): Promise<UserDocument | null> {
    for (const user of users.values()) {
      if (matchesQuery(user, query)) {
        return user;
      }
    }
    return null;
  },

  async create(data: CreateUserInput): Promise<UserDocument> {
    const now = new Date();
    const user = new InMemoryUserDocument({
      _id: generateId(),
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      createdAt: now,
      updatedAt: now,
    });

    users.set(user._id, user);
    return user;
  },

  async findById(id: string): Promise<UserDocument | null> {
    return users.get(id) ?? null;
  },
};
