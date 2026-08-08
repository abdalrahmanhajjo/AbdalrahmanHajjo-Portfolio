// Find the database, wherever it happens to be, for one-off CLI scripts.
//
// `connectDB()` is right for the server: it reads MONGODB_URI and fails loudly
// if that is wrong, because a running API must never quietly talk to a
// different database than it was configured for.
//
// Scripts are the opposite case. Local development here does not use a system
// MongoDB at all — `dev:local` boots an embedded one (mongodb-memory-server)
// on port 27018 against ../.local-mongo-data. So a script that only honours
// MONGODB_URI dies on `ECONNREFUSED 127.0.0.1:27017` while a perfectly good
// database sits in the repo, and the error names a port that nothing in the
// project ever listens on.
//
// Order of attempts, most specific first:
//   1. MONGODB_URI            — a real server, if one is configured and up
//   2. 127.0.0.1:27018        — the embedded instance, if `dev:local` is running
//   3. ../.local-mongo-data   — open the data directory directly
//
// Returns a teardown function. An embedded server started here is always
// stopped again: leaving one running holds a lock on the data directory and
// the next `dev:local` fails for a reason that has nothing to do with itself.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../.local-mongo-data');
const EMBEDDED_URI = 'mongodb://127.0.0.1:27018/portfolio';

/** Hide any password embedded in a connection string before logging it. */
const safe = (uri) => uri.replace(/\/\/[^@]*@/, '//<credentials>@');

export async function connectAnywhere({ quiet = false } = {}) {
  const say = (...args) => !quiet && console.log(...args);

  for (const uri of [process.env.MONGODB_URI, EMBEDDED_URI].filter(Boolean)) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
      say(`[db] Connected to ${safe(uri)}`);
      return async () => mongoose.disconnect();
    } catch {
      /* try the next candidate */
    }
  }

  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(
      'No reachable MongoDB, and no local data directory to open. ' +
        'Start a server, set MONGODB_URI, or run `npm run dev:local` once to create one.'
    );
  }

  say('[db] Nothing listening — opening the local data directory directly…');
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'portfolio', dbPath: DATA_DIR, storageEngine: 'wiredTiger' },
  });
  await mongoose.connect(mongod.getUri('portfolio'));

  return async () => {
    await mongoose.disconnect();
    await mongod.stop();
  };
}

export default connectAnywhere;
