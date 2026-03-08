"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = __importDefault(require("./app"));
const db_1 = require("./config/db");
const seedUsers_1 = require("./config/seedUsers");
const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI ?? '';
async function startServer() {
    await (0, db_1.connectDatabase)(mongoUri);
    await (0, seedUsers_1.seedDefaultUsers)();
    app_1.default.listen(port, () => {
        console.log(`Backend running on http://localhost:${port}`);
    });
}
startServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
