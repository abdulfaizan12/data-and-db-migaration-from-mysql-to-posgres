import express from 'express';
import dotenv from 'dotenv';
import { createTables } from './controllers/schemaController';
import { migrateAllData } from './controllers/migrationController';

dotenv.config();
const app = express();
app.use(express.json());

// APIs
app.post('/api/schema', createTables);
app.post('/api/migrate', migrateAllData);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Migration Server started on port ${PORT}`));