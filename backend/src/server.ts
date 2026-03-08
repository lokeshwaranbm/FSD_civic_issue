import 'dotenv/config';
import app from './app';
import { connectDatabase } from './config/db';
import { seedDefaultUsers } from './config/seedUsers';

const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI ?? '';

async function startServer(): Promise<void> {
  await connectDatabase(mongoUri);
  await seedDefaultUsers();

  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
