"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
async function connectDatabase(mongoUri) {
    if (!mongoUri) {
        console.log('Starting without MongoDB (in-memory auth mode).');
        return;
    }
    console.log('MongoDB URI provided, but running in in-memory auth mode (MongoDB disabled).');
}
