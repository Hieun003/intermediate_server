import fs from 'fs';
import path from "path";


const serviceAccountPath = path.resolve(__dirname, "./serviceAccountKey.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

const json = JSON.parse(serviceAccount);
json.private_key = json.private_key.replace(/\n/g, '\\n');
const line = JSON.stringify(json).replace(/"/g, '\\"');

fs.writeFileSync('.env', `FIREBASE_KEY="${line}"\nPORT=4000`);
console.log('✅ .env ready. Copy FIREBASE_KEY vào Render Secret.');