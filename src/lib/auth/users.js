import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db/mongodb";

const COLLECTION_NAME = "users";

let indexesReadyPromise;

async function getUsersCollection() {
  const db = await getDb();
  const collection = db.collection(COLLECTION_NAME);

  if (!indexesReadyPromise) {
    indexesReadyPromise = collection.createIndex({ email: 1 }, { unique: true });
  }

  await indexesReadyPromise;
  return collection;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function mapUserDocument(doc) {
  if (!doc) return null;

  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    stats: {
      bestScore: Number(doc?.stats?.bestScore || 0),
      totalScore: Number(doc?.stats?.totalScore || 0),
      gamesPlayed: Number(doc?.stats?.gamesPlayed || 0),
      lastScore: Number(doc?.stats?.lastScore || 0),
    },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function findUserByEmail(email) {
  const users = await getUsersCollection();
  const user = await users.findOne({ email: normalizeEmail(email) });
  return user;
}

export async function findUserByIdentifier(identifier) {
  const users = await getUsersCollection();
  const input = String(identifier || "").trim();
  if (!input) return null;

  if (input.includes("@")) {
    return users.findOne({ email: normalizeEmail(input) });
  }

  return users.findOne({
    name: {
      $regex: `^${input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
  });
}

export async function findUserById(userId) {
  if (!userId || !ObjectId.isValid(userId)) {
    return null;
  }

  const users = await getUsersCollection();
  const user = await users.findOne({ _id: new ObjectId(userId) });
  return user;
}

export async function createUser({ name, email, passwordHash }) {
  const users = await getUsersCollection();
  const now = new Date();

  const insertResult = await users.insertOne({
    name: String(name || "").trim(),
    email: normalizeEmail(email),
    passwordHash,
    stats: {
      bestScore: 0,
      totalScore: 0,
      gamesPlayed: 0,
      lastScore: 0,
    },
    createdAt: now,
    updatedAt: now,
  });

  return findUserById(insertResult.insertedId.toString());
}

export async function updateUserScore({ userId, score }) {
  if (!userId || !ObjectId.isValid(userId)) {
    return null;
  }

  const numericScore = Math.max(0, Math.floor(Number(score) || 0));
  const users = await getUsersCollection();

  await users.updateOne(
    { _id: new ObjectId(userId) },
    [
      {
        $set: {
          "stats.lastScore": numericScore,
          "stats.totalScore": {
            $add: [{ $ifNull: ["$stats.totalScore", 0] }, numericScore],
          },
          "stats.gamesPlayed": {
            $add: [{ $ifNull: ["$stats.gamesPlayed", 0] }, 1],
          },
          "stats.bestScore": {
            $max: [{ $ifNull: ["$stats.bestScore", 0] }, numericScore],
          },
          updatedAt: new Date(),
        },
      },
    ],
  );

  const updated = await users.findOne({ _id: new ObjectId(userId) });
  return mapUserDocument(updated);
}

export async function listLeaderboard(limit = 25) {
  const users = await getUsersCollection();

  const docs = await users
    .find(
      { "stats.gamesPlayed": { $gt: 0 } },
      {
        projection: {
          name: 1,
          email: 1,
          stats: 1,
          createdAt: 1,
        },
      },
    )
    .sort({
      "stats.bestScore": -1,
      "stats.totalScore": -1,
      "stats.gamesPlayed": -1,
      createdAt: 1,
    })
    .limit(Math.max(1, Math.min(100, Number(limit) || 25)))
    .toArray();

  return docs.map(mapUserDocument);
}

export { mapUserDocument };
