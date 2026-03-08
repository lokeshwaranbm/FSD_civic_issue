"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const users = new Map();
class InMemoryUserDocument {
    constructor(data) {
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
    async save() {
        this.updatedAt = new Date();
        users.set(this._id, this);
    }
}
function matchesQuery(user, query) {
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
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
exports.UserModel = {
    async findOne(query) {
        for (const user of users.values()) {
            if (matchesQuery(user, query)) {
                return user;
            }
        }
        return null;
    },
    async create(data) {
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
    async findById(id) {
        return users.get(id) ?? null;
    },
};
