import mongoose from 'mongoose';
import { config } from './index';

interface DatabaseConnectionStatus {
  isConnected: boolean;
  host: string;
  databaseName: string;
}

class DatabaseManager {
  private static instance: DatabaseManager;
  private isConnected = false;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) {
      console.log('MongoDB is already connected.');
      return;
    }

    try {
      // Connect to MongoDB using configured URI
      const conn = await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 5000
      });

      this.isConnected = true;
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    } catch (error) {
      if (config.isProduction) {
        // STRICT INVARIANT: In production, database connection failure must be fatal!
        // Silent fallback to mock/offline mode in production is prohibited.
        console.error('[FATAL ERROR] MongoDB connection failed in PRODUCTION mode. Halting server startup.');
        throw new Error('Database connection failure in production: ' + (error as Error).message);
      }
      console.warn(`[Database Warning] MongoDB connection failed or offline. Running in resilient mock/offline mode for local development only.`);
      this.isConnected = false;
    }

    mongoose.connection.on('disconnected', () => {
      this.isConnected = false;
      console.warn('[Database] MongoDB connection lost.');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[Database Error]', err);
    });
  }

  public async disconnect(): Promise<void> {
    if (this.isConnected) {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('[Database] MongoDB disconnected.');
    }
  }

  public getStatus(): DatabaseConnectionStatus {
    const state = mongoose.connection.readyState;
    return {
      isConnected: state === 1,
      host: mongoose.connection.host || 'localhost',
      databaseName: mongoose.connection.name || 'bhan_mindmatrix'
    };
  }
}

export const dbManager = DatabaseManager.getInstance();
