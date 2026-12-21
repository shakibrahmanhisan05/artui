import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons = cronJobs();
crons.interval('roll up counters', { minutes: 10 }, internal.counters.rollup, {});
crons.daily('retention', { hourUTC: 21, minuteUTC: 0 }, internal.retention.run, {}); // 03:00 Asia/Dhaka
export default crons;
