import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { bootstrap } from './bootstrap.js';

const app = createApp();

connectDB()
  .then(bootstrap)
  .then(() => {
    app.listen(env.port, () => {
      console.log(`[server] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  })
  .catch((err) => {
    console.error('[server] Startup failed:', err);
    process.exit(1);
  });
