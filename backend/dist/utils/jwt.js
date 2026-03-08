"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAuthToken = signAuthToken;
exports.verifyAuthToken = verifyAuthToken;
require("dotenv/config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jwtSecret = process.env.JWT_SECRET ?? '';
if (!jwtSecret) {
    throw new Error('JWT_SECRET is missing in environment variables.');
}
const jwtExpiresIn = (process.env.JWT_EXPIRES_IN || '8h');
function signAuthToken(payload) {
    return jsonwebtoken_1.default.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}
function verifyAuthToken(token) {
    return jsonwebtoken_1.default.verify(token, jwtSecret);
}
