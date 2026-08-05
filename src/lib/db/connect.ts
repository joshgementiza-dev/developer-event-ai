import mongoose from "mongoose";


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
