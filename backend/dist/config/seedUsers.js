"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDefaultUsers = seedDefaultUsers;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("../models/User");
async function ensureUser(email, name, plainPassword, role) {
    const existing = await User_1.UserModel.findOne({ email });
    if (existing)
        return;
    const passwordHash = await bcryptjs_1.default.hash(plainPassword, 12);
    await User_1.UserModel.create({
        email,
        name,
        passwordHash,
        role,
    });
}
async function seedDefaultUsers() {
    await ensureUser('citizen@civicconnect.com', 'Citizen User', 'Citizen@123', 'citizen');
    await ensureUser('staff@civicconnect.com', 'Staff User', 'Staff@123', 'staff');
    await ensureUser('admin@civicconnect.com', 'Admin User', 'Admin@123', 'admin');
}
