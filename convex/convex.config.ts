// ADR-09: Convex app with the rate-limiter component (S-31 limits).
import { defineApp } from 'convex/server';
import rateLimiter from '@convex-dev/rate-limiter/convex.config';

const app = defineApp();
app.use(rateLimiter);
export default app;
