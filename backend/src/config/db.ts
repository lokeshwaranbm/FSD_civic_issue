export async function connectDatabase(mongoUri: string): Promise<void> {
  if (!mongoUri) {
    console.log('Starting without MongoDB (in-memory auth mode).');
    return;
  }

  console.log('MongoDB URI provided, but running in in-memory auth mode (MongoDB disabled).');
}
