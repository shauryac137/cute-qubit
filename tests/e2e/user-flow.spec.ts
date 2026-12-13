import { expect, test } from '@playwright/test';

test('learner signs up, enrolls, and completes a lesson in English', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto('/#/auth');
  await page.getByRole('button', { name: 'Sign up' }).first().click();
  await page.fill('#auth-name', 'Playwright Learner');
  await page.fill('#auth-email', email);
  await page.fill('#auth-password', 'Password123!');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/#\/courses/);
  await expect(page.getByRole('heading', { name: /courses/ }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Enroll' }).first().click();
  await expect(page.getByText('Enrolled', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('0/4 lessons').first()).toBeVisible();

  await page.getByRole('radio', { name: /Puts it into an equal superposition/ }).check();
  await page.getByRole('radio', { name: /It changes hidden phases/ }).check();
  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(page.getByText(/Lesson quiz passed/)).toBeVisible();
  await page.getByRole('button', { name: 'Mark lesson complete' }).first().click();
  await expect(page.getByText('1/4 lessons').first()).toBeVisible();
});

test('prerequisites gate a course and the guided code lab runs', async ({ page }) => {
  const email = `e2e-lab-${Date.now()}@example.com`;
  await page.goto('/#/auth');
  await page.getByRole('button', { name: 'Sign up' }).first().click();
  await page.fill('#auth-name', 'Lab Learner');
  await page.fill('#auth-email', email);
  await page.fill('#auth-password', 'Password123!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/#\/courses/);

  const algorithms = page.locator('article').filter({ hasText: 'Quantum Algorithms' });
  await expect(algorithms).toContainText('Prerequisites required');
  await expect(algorithms.getByRole('button', { name: 'Locked' })).toBeVisible();

  await page.locator('nav').getByRole('button', { name: 'Code Lab' }).click();
  await expect(page.getByRole('heading', { name: /Guided Qiskit Code Lab/i })).toBeVisible();
  await page.getByRole('button', { name: /Run check/ }).click();
  await expect(page.getByText(/Expected output matched/)).toBeVisible();
  await expect(page.locator('pre').first()).toContainText('qiskit');
});

test('an admin can sign in and open the console', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/#/auth');
  await page.fill('#auth-email', 'admin@e2e.local');
  await page.fill('#auth-password', 'Admin123!');
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/#\/courses/);
  await page.goto('/#/admin');
  await expect(page.getByText(/admin console/).first()).toBeVisible();
  await expect(page.getByText(/users/).first()).toBeVisible();
});