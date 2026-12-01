import { bootstrap } from './server.js';

bootstrap().catch((err) => {
  console.error('[SwordNex Fatal]', err);
  process.exit(1);
});
