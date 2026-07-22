import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";

export async function GET() {
  try {
    const mongoose = await connectToDatabase();
    return NextResponse.json({
      ok: true,
      state: mongoose.connection.readyState,
      // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
      status: ["disconnected", "connected", "connecting", "disconnecting"][mongoose.connection.readyState],
      host: mongoose.connection.host,
      db: mongoose.connection.name,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
