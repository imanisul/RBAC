import { connectDatabase } from './config/database';
import { config } from './config';
import app from './app';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`
╔══════════════════════════════════════════╗
║       🚀 NexaCRM API Server             ║
║──────────────────────────────────────────║
║  Environment: ${config.nodeEnv.padEnd(25)}║
║  Port:        ${String(config.port).padEnd(25)}║
║  Frontend:    ${config.frontendUrl.padEnd(25)}║
╚══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
