import mongoose from "mongoose";

const COLLECTIONS = [
  "users",
  "categories",
  "speakers",
  "organizers",
  "events",
  "tickets",
  "favorites",
  "notifications",
  "blogposts",
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      "MONGODB_URI is not set.\n" +
      "Run via the npm script:  npm run db:clear\n" +
      "Or manually:             npx tsx --env-file=.env.local scripts/clear-db.ts"
    );
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri);
  console.log("Connected.\n");

  for (const name of COLLECTIONS) {
    const col = mongoose.connection.collection(name);
    const { deletedCount } = await col.deleteMany({});
    console.log(`  ${name.padEnd(14)} ${deletedCount} document(s) deleted`);
  }

  console.log("\nAll collections cleared.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
