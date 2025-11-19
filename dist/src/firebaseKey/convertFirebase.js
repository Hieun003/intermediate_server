"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const serviceAccountPath = path_1.default.resolve(__dirname, "./serviceAccountKey.json");
const serviceAccount = JSON.parse(fs_1.default.readFileSync(serviceAccountPath, "utf8"));
const json = JSON.parse(serviceAccount);
json.private_key = json.private_key.replace(/\n/g, '\\n');
const line = JSON.stringify(json).replace(/"/g, '\\"');
fs_1.default.writeFileSync('.env', `FIREBASE_KEY="${line}"\nPORT=4000`);
console.log('✅ .env ready. Copy FIREBASE_KEY vào Render Secret.');
//# sourceMappingURL=convertFirebase.js.map