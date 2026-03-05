import { MongoClient } from "mongodb";

const dbName = process.env.MONGODB_DB_NAME || "game_app";

let clientPromise;

function getMongoClientPromise() {
  if (clientPromise) return clientPromise;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (process.env.NODE_ENV === "development") {
    if (!globalThis.__mongoClientPromise) {
      const client = new MongoClient(uri);
      globalThis.__mongoClientPromise = client.connect();
    }
    clientPromise = globalThis.__mongoClientPromise;
  } else {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function getDb() {
  const client = await getMongoClientPromise();
  return client.db(dbName);
}
