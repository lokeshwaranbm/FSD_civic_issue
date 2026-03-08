"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeInput = sanitizeInput;
exports.isValidEmail = isValidEmail;
function sanitizeInput(value) {
    if (typeof value !== 'string')
        return '';
    return value
        .trim()
        .replace(/[<>]/g, '')
        .replace(/[\u0000-\u001F\u007F]/g, '');
}
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
