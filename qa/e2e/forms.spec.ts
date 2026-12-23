// PHASE-11 T6/T8: S-23 hire, S-24 requests, S-25 supporters and the shared S-37 form rules, against a mocked Convex and
// Turnstile. The server's own rules (rows, limits, moderation) are tested in qa/convex.
import { expect, test, type Page } from '@playwright/test';
import { mockConvex, mockTurnstile, REQUESTS, SUPPORTERS, type Handlers } from './_convex.ts';
import { expectAxeClean, hydrated, watchConsole } from './_helpers.ts';

async function open(page: Page, url: string, handlers: Handlers = {}) {
  const calls = await mockConvex(page, handlers);
  await mockTurnstile(page);
  await page.goto(url);
  await hydrated(page);
  return calls;
}
const refuse = (code: string) => () => ({ errorData: { code } });
const MESSAGE = 'We need a small shop website with cash on delivery.';
const LIMITED = "That's a lot in a short time. Please wait a minute and try again.";
async function fillHire(page: Page) {
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByRole('radio', { name: 'Website or app' }).check();
  await page.getByLabel('Tell us about the project').fill(MESSAGE);
  await page.getByRole('checkbox', { name: /I agree that Tarunno stores/ }).check();
}
const send = (page: Page) => page.getByRole('button', { name: 'Send', exact: true }).click();

for (const url of ['/hire', '/requests', '/supporters']) {
  test(`${url}: axe clean, no console errors, no sideways scroll`, async ({ page }) => {
    const errors = watchConsole(page);
    await open(page, url);
    await expect(page.locator('h1:visible')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expectAxeClean(page);
    expect(errors()).toEqual([]);
  });
}

test('AC-S23-1: a valid lead is sent once, with a fresh check, and answered by name', async ({ page }) => {
  const calls = await open(page, '/hire');
  await fillHire(page);
  await page.getByRole('combobox', { name: 'Country (optional)' }).click();
  await page.getByRole('option', { name: 'Bangladesh', exact: true }).click();
  await page.getByRole('combobox', { name: 'Budget (optional)' }).click();
  await expect(page.getByRole('option')).toHaveText(['Under ৳25,000', '৳25,000–৳1,00,000', 'Over ৳1,00,000', 'Not sure yet']); // taka for Bangladesh
  await page.getByRole('option', { name: 'Under ৳25,000' }).click();
  const started = Date.now();
  await send(page);
  const done = page.getByText("Thanks, Test Person. We'll reply to test@example.com within two working days.");
  await expect(done).toBeVisible();
  expect(Date.now() - started).toBeLessThan(3000);
  await expect(done).toBeFocused();
  const sent = calls.filter((c) => c.path === 'leads:submit');
  expect(sent).toHaveLength(1);
  expect(sent[0]!.args).toMatchObject({ name: 'Test Person', email: 'test@example.com', country: 'BD', budget: 'bdt1', need: 'site', message: MESSAGE, consent: true, turnstileToken: 'tok-1' });
});

test('AC-S23-2 / AC-S37-3: every rule shows its message, linked to its field, under a summary', async ({ page }) => {
  const calls = await open(page, '/hire');
  await send(page);
  const summary = page.getByText('Please fix 5 field(s) below.');
  await expect(summary).toBeVisible();
  // The message is what a screen reader reads with the field.
  const error = async (label: string, text: string) => {
    const field = page.getByLabel(label);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  };
  await error('Your name', 'This field is required.');
  await expectAxeClean(page);
  await page.getByLabel('Your name').fill('T');
  await error('Your name', 'Please enter 2 to 80 characters.');
  await page.getByLabel('Email').fill('not-an-email');
  await error('Email', 'Enter an email like name@example.com.');
  await page.getByLabel('Tell us about the project').fill('Too short');
  await error('Tell us about the project', 'Tell us a little more — at least 20 characters.');
  await page.getByLabel('Tell us about the project').fill('See https://a.example https://b.example https://c.example for more.');
  await error('Tell us about the project', 'Please include at most 2 links.');
  await expect(page.getByText('Please tick the box so we can store your details and reply.').first()).toBeVisible();
  expect(calls.filter((c) => c.path === 'leads:submit')).toHaveLength(0);
});

const failures: [string, Handlers[string], string][] = [
  ['the server fails', refuse('INTERNAL'), 'Something went wrong on our side. Your text is still here — try again in a moment.'],
  ['too many are sent', refuse('RATE_LIMITED'), LIMITED],
  ['the check is refused', refuse('TURNSTILE'), "We couldn't confirm you're human. Reload the check and try again."],
];
for (const [what, reply, text] of failures) {
  test(`hire: when ${what}, it says so, keeps the text, and a second try works`, async ({ page }) => {
    let tries = 0;
    await open(page, '/hire', { 'leads:submit': (a) => (tries++ ? { value: { ok: true } } : reply(a)) });
    await fillHire(page);
    await send(page);
    await expect(page.locator('.form .aui-alert')).toContainText(text);
    await expect(page.getByLabel('Tell us about the project')).toHaveValue(MESSAGE);
    await send(page);
    await expect(page.getByText(/^Thanks, Test Person\./)).toBeVisible();
  });
}

test('hire: what was typed survives a reload', async ({ page }) => {
  await open(page, '/hire');
  await page.getByLabel('Tell us about the project').fill(MESSAGE);
  await page.reload();
  await hydrated(page);
  await expect(page.getByLabel('Tell us about the project')).toHaveValue(MESSAGE);
});

test('AC-S24-2: a vote shows at once, toggles, and is still there after a reload', async ({ page }) => {
  let votes = 12;
  let voted = false;
  const calls = await open(page, '/requests', {
    'requests:list': () => ({ value: { items: [{ id: 'r1', type: 'icon', title: 'Rickshaw bell', status: 'approved', votes, createdAt: Date.UTC(2026, 11, 18) }], cursor: null } }),
    'requests:vote': () => { voted = !voted; votes += voted ? 1 : -1; return { value: { voted, votes } }; },
  });
  const row = page.locator('.board__item');
  await row.getByRole('button', { name: /^Vote/ }).click();
  await expect(row.getByText('13 votes')).toBeVisible();
  await expect(row.getByRole('button', { name: /^Voted/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(row.getByRole('button')).toBeEnabled();
  await page.reload();
  await hydrated(page);
  await expect(row.getByText('13 votes')).toBeVisible();
  await row.getByRole('button', { name: /^Voted/ }).click();
  await expect(row.getByText('12 votes')).toBeVisible();
  await expect(row.getByRole('button')).toBeEnabled();
  const sent = calls.filter((c) => c.path === 'requests:vote');
  expect(sent).toHaveLength(2);
  expect(sent.every((c) => /^tok-/.test(String(c.args.turnstileToken)))).toBe(true);
});

test('AC-S24-3: a refused vote is taken back, with the reason', async ({ page }) => {
  await open(page, '/requests', { 'requests:vote': refuse('RATE_LIMITED') });
  const row = page.locator('.board__item').first();
  await row.getByRole('button', { name: /^Vote/ }).click();
  await expect(page.locator('.board .aui-alert')).toContainText(LIMITED);
  await expect(row.getByText('12 votes')).toBeVisible();
});

test('requests: a link opens the form filled in; a similar request is pointed out; sending says what happens next', async ({ page }) => {
  const calls = await open(page, '/requests?type=icon&q=rickshaw%20bell');
  const form = page.getByRole('dialog');
  const title = form.getByLabel('Name it in a few words');
  await expect(title).toHaveValue('rickshaw bell');
  await expect(form.getByRole('radio', { name: 'Icon' })).toBeChecked();
  await expect(form.getByText(/Someone already asked for something similar/)).toBeVisible();
  await title.fill('Hilsa fish market');
  await expectAxeClean(page);
  await form.getByRole('button', { name: 'Send request' }).click();
  await expect(form.getByText("Thanks! It'll appear here after a quick review.")).toBeFocused();
  expect(calls.filter((c) => c.path === 'requests:submit').map((c) => c.args.title)).toEqual(['Hilsa fish market']);
});

test('requests: tabs and the empty board', async ({ page }) => {
  await open(page, '/requests');
  await page.getByRole('tab', { name: 'Done' }).click();
  await expect(page.locator('.board__item').getByRole('link', { name: 'Bell' })).toHaveAttribute('href', '/icons/bell');
  await page.unrouteAll({ behavior: 'wait' });
  await open(page, '/requests', { 'requests:list': () => ({ value: { items: [], cursor: null } }) });
  await expect(page.locator('.board').getByText('No requests yet. Be the first.').filter({ visible: true }).first()).toBeVisible();
});

test('requests: when the server is out, the board says so and sending is off', async ({ page }) => {
  await open(page, '/requests', { 'requests:list': () => 'abort' });
  await expect(page.getByRole('button', { name: 'New request' }).first()).toBeDisabled();
  await expect(page.locator('.board .aui-alert')).toBeVisible();
});

// PRESS-IT §6.8: no grey blocks. The page's own text is there from the server; until the live items arrive the board
// says so in one line of text, and the items take its place.
for (const [url, fn, item, items] of [['/supporters', 'supporters:list', '.wall__card', SUPPORTERS], ['/requests', 'requests:list', '.board__item', REQUESTS]] as const) {
  test(`${url}: while the live items load there is one quiet line, never grey blocks`, async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((r) => { release = r; });
    await open(page, url, { [fn]: async () => { await held; return { value: { items, cursor: null } }; } });
    await expect(page.locator('h1:visible')).not.toBeEmpty();
    const wait = page.locator('.board__wait').filter({ visible: true });
    await expect(wait).toHaveCount(1);
    await expect(wait).toHaveText('Loading…');
    await expect(wait).toHaveAttribute('role', 'status');
    await expect(page.locator('.aui-skeleton, .aui-skeleton-text, .aui-skeleton-card')).toHaveCount(0);
    release();
    await expect(page.locator(item).first()).toBeVisible();
    await expect(page.locator('.board__wait')).toHaveCount(0);
  });
}

test('AC-S25-1 / AC-S25-2: the wall shows names, never an amount, and its links are nofollow ugc', async ({ page }) => {
  await open(page, '/supporters');
  await expect(page.locator('.wall__card')).toHaveCount(SUPPORTERS.length);
  await expect(page.locator('main')).not.toContainText(/[৳$€]\s?\d|\d+\s?(taka|USD|BDT)/i);
  await expect(page.locator('.wall__card a')).toHaveCount(1);
  await expect(page.locator('.wall__card a')).toHaveAttribute('rel', 'nofollow ugc noopener');
});

test('AC-S25-3: a full transaction ID is refused before anything is sent', async ({ page }) => {
  const calls = await open(page, '/supporters');
  await page.getByRole('button', { name: 'Add my name' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Name to show').fill('Test Name');
  await form.getByRole('combobox', { name: /How did you support/ }).click();
  await page.getByRole('option').first().click();
  const proof = form.getByLabel('Something to help us match it (optional)');
  await proof.fill('ABCD1234EFGH9');
  await form.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(form.getByText('Just a few characters are enough — never a full ID.').first()).toBeVisible();
  expect(calls.filter((c) => c.path === 'supporters:submit')).toHaveLength(0);
  await proof.fill('GH9X');
  await form.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(form.getByText('Thank you! Your name appears after we match your support.')).toBeVisible();
  expect(calls.filter((c) => c.path === 'supporters:submit')).toHaveLength(1);
});
