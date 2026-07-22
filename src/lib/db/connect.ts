import mongoose from "mongoose";

/**
 * Not wired into any route yet — the app currently runs entirely on the
 * mock data layer in `src/lib/mock-data.ts`. Call `connectToDatabase()`
 * from a Route Handler / Server Action once MONGODB_URI is set to start
 * persisting real data through the models in `src/lib/db/models`.
 */

declare global {
  var __mongooseConn: Promise<typeof mongoose> | undefined;
}

export function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!global.__mongooseConn) {
    global.__mongooseConn = mongoose.connect(uri);
  }

  return global.__mongooseConn;
}
