// AC-S27-1: what each Convex table holds, why, and for how long. The type lists every table of convex/schema.ts plus the
// rate limiter component's own `rateLimits`, so a new table without a row here fails the typecheck. Days come from convex/keep.ts, the same numbers the cleanup job uses.
import type { TableNames } from '../../../../../convex/_generated/dataModel';
import { KEEP_DAYS } from '../../../../../convex/keep.ts';
import { toBnDigits, type Lang } from '../../i18n/index.ts';

interface Row { feature: string; what: string; why: string; keep: string }
const d = (n: number) => toBnDigits(n);

export const STORED: Record<Lang, Record<TableNames | 'rateLimits', Row>> = {
  en: {
    leads: {
      feature: 'Contact form (/hire)',
      what: 'Your name, e-mail address, message and what you need. If you fill them in: company, country, budget and timeline. Also the page language.',
      why: 'To answer you.',
      keep: `Deleted ${KEEP_DAYS.leads} days (12 months) after you send it. If it also reaches us by e-mail, that copy stays in our mailbox until we delete it.`,
    },
    requests: {
      feature: 'Requests',
      what: 'The type, title and details you write, and the random number of your browser.',
      why: 'To read it, publish it on the requests page if it fits, and show its votes.',
      keep: `Requests we turn down are deleted after ${KEEP_DAYS.rejected} days. Published ones stay on the page.`,
    },
    requestVotes: {
      feature: 'Votes on requests',
      what: 'Which request your browser voted for, with the random number of your browser.',
      why: 'So each browser has one vote and can take it back.',
      keep: 'As long as the request exists.',
    },
    supporters: {
      feature: 'Supporters wall',
      what: 'The name, link and message you choose to show, how you supported us and in which month. If you give it: a few characters that help us find your payment.',
      why: 'To thank you on the wall, after we have matched the payment.',
      keep: `We keep an entry until we have checked it, and delete the payment hint then. Entries we turn down are deleted after ${KEEP_DAYS.rejected} days. Your entry stays on the wall until you ask us to remove it.`,
    },
    sketches: {
      feature: 'Draw to find',
      what: 'Nothing, unless you tick the box and press “Send sketch”. Then: the lines you drew and the closest icon we found.',
      why: 'To improve the matching.',
      keep: 'Until we delete them. They carry no name, so we can’t tell whose sketch is whose.',
    },
    counterShards: {
      feature: 'Daily counts',
      what: 'How often each icon, component, palette, template or install command was copied, downloaded or used that day, how often something was copied or opened on the support page, and how often each agent tool was called. Only numbers.',
      why: 'To see what people use.',
      keep: `${KEEP_DAYS.counterShards} days, then only the totals remain.`,
    },
    counterTotals: {
      feature: 'Total counts',
      what: 'The same counts, added up. Only numbers.',
      why: 'To show live numbers on this site.',
      keep: 'Not deleted: there is nothing personal in them.',
    },
    abuseLog: {
      feature: 'Limits',
      what: 'When a browser sends too much in a short time: which action it was, and the random number of that browser.',
      why: 'To notice abuse.',
      keep: `${KEEP_DAYS.abuseLog} days.`,
    },
    rateLimits: {
      feature: 'Counting for the limits',
      what: 'For each browser that sends a form, a vote or counts: the random number of that browser, which action it was, when, and how many more it may send.',
      why: 'So one browser can’t flood us.',
      keep: `Deleted after ${KEEP_DAYS.rateLimits} days.`,
    },
  },
  bn: {
    leads: {
      feature: 'যোগাযোগ ফর্ম (/hire)',
      what: 'আপনার নাম, ইমেইল, বার্তা আর আপনার কী দরকার। লিখলে: কোম্পানি, দেশ, বাজেট আর সময়সীমা। আর পাতাটি কোন ভাষায় ছিল।',
      why: 'আপনাকে উত্তর দিতে।',
      keep: `পাঠানোর ${d(KEEP_DAYS.leads)} দিন (১২ মাস) পরে মুছে যায়। বার্তাটি ইমেইলেও এলে সেই কপি আমরা মুছে না ফেলা পর্যন্ত আমাদের মেইলবক্সে থাকে।`,
    },
    requests: {
      feature: 'অনুরোধ',
      what: 'আপনার লেখা ধরন, শিরোনাম আর বিস্তারিত, আর আপনার ব্রাউজারের এলোমেলো নম্বর।',
      why: 'পড়তে, মানানসই হলে অনুরোধের পাতায় প্রকাশ করতে, আর ভোট দেখাতে।',
      keep: `যেগুলো আমরা নিই না, সেগুলো ${d(KEEP_DAYS.rejected)} দিন পরে মুছে যায়। প্রকাশিতগুলো পাতায় থাকে।`,
    },
    requestVotes: {
      feature: 'অনুরোধে ভোট',
      what: 'আপনার ব্রাউজার কোন অনুরোধে ভোট দিয়েছে, আর ব্রাউজারের এলোমেলো নম্বর।',
      why: 'যেন প্রতি ব্রাউজারের একটি ভোট থাকে আর তা ফিরিয়ে নেওয়া যায়।',
      keep: 'অনুরোধটি যত দিন থাকে।',
    },
    supporters: {
      feature: 'সাপোর্টার ওয়াল',
      what: 'আপনি যে নাম, লিংক আর বার্তা দেখাতে চান, কীভাবে আর কোন মাসে সাপোর্ট করেছেন। দিলে: পেমেন্ট খুঁজে পেতে কয়েকটি অক্ষর।',
      why: 'পেমেন্ট মিলিয়ে দেখার পর ওয়ালে আপনাকে ধন্যবাদ জানাতে।',
      keep: `মিলিয়ে দেখা পর্যন্ত রাখি, আর তখনই পেমেন্টের অক্ষরগুলো মুছে ফেলি। যেগুলো নিই না, সেগুলো ${d(KEEP_DAYS.rejected)} দিন পরে মুছে যায়। আপনি সরাতে না বলা পর্যন্ত আপনার নাম ওয়ালে থাকে।`,
    },
    sketches: {
      feature: 'এঁকে খুঁজুন',
      what: 'কিছুই না, যদি না আপনি বক্সে টিক দিয়ে “আঁকাটি পাঠান” চাপেন। চাপলে: আপনার আঁকা রেখা আর আমাদের পাওয়া সবচেয়ে কাছের আইকন।',
      why: 'মিল খোঁজা আরও ভালো করতে।',
      keep: 'আমরা মুছে না ফেলা পর্যন্ত। এতে কোনো নাম থাকে না, তাই কোনটি কার আঁকা আমরা জানি না।',
    },
    counterShards: {
      feature: 'দৈনিক গণনা',
      what: 'সেদিন কোন আইকন, কম্পোনেন্ট, প্যালেট, টেমপ্লেট বা ইনস্টল কমান্ড কতবার কপি, ডাউনলোড বা ব্যবহার হয়েছে, সাপোর্ট পাতায় কতবার কিছু কপি বা খোলা হয়েছে, আর কোন এজেন্ট টুল কতবার ডাকা হয়েছে। শুধু সংখ্যা।',
      why: 'মানুষ কী ব্যবহার করে তা বুঝতে।',
      keep: `${d(KEEP_DAYS.counterShards)} দিন, তারপর শুধু মোট সংখ্যা থাকে।`,
    },
    counterTotals: {
      feature: 'মোট গণনা',
      what: 'একই গণনার যোগফল। শুধু সংখ্যা।',
      why: 'এই সাইটে লাইভ সংখ্যা দেখাতে।',
      keep: 'মোছা হয় না: এতে ব্যক্তিগত কিছু নেই।',
    },
    abuseLog: {
      feature: 'সীমা',
      what: 'কোনো ব্রাউজার অল্প সময়ে খুব বেশি পাঠালে: কাজটি কী ছিল, আর সেই ব্রাউজারের এলোমেলো নম্বর।',
      why: 'অপব্যবহার ধরতে।',
      keep: `${d(KEEP_DAYS.abuseLog)} দিন।`,
    },
    rateLimits: {
      feature: 'সীমার হিসাব',
      what: 'যে ব্রাউজার ফর্ম, ভোট বা গণনা পাঠায়: তার এলোমেলো নম্বর, কাজটি কী ছিল, কখন, আর সে আর কতবার পাঠাতে পারবে।',
      why: 'যেন একটি ব্রাউজার আমাদের ভাসিয়ে দিতে না পারে।',
      keep: `${d(KEEP_DAYS.rateLimits)} দিন পরে মুছে যায়।`,
    },
  },
};
