import { createApp } from './app';
import { config } from './config';
import { dbManager } from './config/database';

const startServer = async () => {
  const app = createApp();

  // Connect to database
  await dbManager.connect();

  const server = app.listen(config.port, () => {
    console.log(`=======================================================`);
    console.log(`BHAN MINDMATRIX API Gateway & Cognitive Engine`);
    console.log(`Running on: http://localhost:${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
    console.log(`=======================================================`);
  });

  const shutdown = async () => {
    console.log('\nGracefully shutting down BHAN MINDMATRIX server...');
    server.close(async () => {
      await dbManager.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

if (require.main === module) {
  startServer().catch(err => {
    console.error('Failed to start BHAN MINDMATRIX server:', err);
    process.exit(1);
  });
}
