import { closeDatabase, initializeDatabase } from '../src/server/config/db.js';

await initializeDatabase();
closeDatabase();
console.log('Database SQLite siap digunakan.');
