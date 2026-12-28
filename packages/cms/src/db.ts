import mongoose from "mongoose";

interface MongooseCache {
  rwConn: Promise<typeof mongoose> | null;
  roConn: Promise<typeof mongoose> | null;
  rwInstance: typeof mongoose | null;
  roInstance: typeof mongoose | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  __portfolioMongooseCache?: MongooseCache;
};

const cache: MongooseCache = globalWithMongoose.__portfolioMongooseCache ?? {
  rwConn: null,
  roConn: null,
  rwInstance: null,
  roInstance: null,
};
globalWithMongoose.__portfolioMongooseCache = cache;

export function getMongoUri(readonly = false): string {
  if (readonly && process.env.MONGODB_READONLY_URI?.trim()) {
    return process.env.MONGODB_READONLY_URI.trim();
  }
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not configured. Check .env.local or deployment settings.",
    );
  }
  return uri;
}

export async function connectDB(options?: {
  readonly?: boolean;
}): Promise<typeof mongoose> {
  const readonly = Boolean(options?.readonly);
  const uri = getMongoUri(readonly);

  // If both read-only and read-write point to the same URI, share the default mongoose connection
  const rwUri = process.env.MONGODB_URI?.trim();
  const useSeparateRoPool = readonly && rwUri && uri !== rwUri;

  if (!useSeparateRoPool) {
    if (mongoose.connection.readyState === 1) {
      return mongoose;
    }
    if (!cache.rwConn) {
      cache.rwConn = mongoose
        .connect(uri, {
          bufferCommands: false,
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 5000,
        })
        .then((m) => {
          cache.rwInstance = m;
          return m;
        })
        .catch((err) => {
          cache.rwConn = null;
          throw err;
        });
    }
    return cache.rwConn;
  }

  if (cache.roInstance) {
    return cache.roInstance;
  }
  if (!cache.roConn) {
    cache.roConn = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      })
      .then((m) => {
        cache.roInstance = m;
        return m;
      })
      .catch((err) => {
        cache.roConn = null;
        throw err;
      });
  }
  return cache.roConn;
}

export function isDbConfigured(): boolean {
  return Boolean(
    process.env.MONGODB_URI?.trim() || process.env.MONGODB_READONLY_URI?.trim(),
  );
}
