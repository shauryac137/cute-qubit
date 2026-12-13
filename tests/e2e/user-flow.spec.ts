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
  await expect(page.locator('main h2').filter({ hasText: /^Courses$/ }).first()).toBeVisible();
  await page.getByRole('button', { name: /Buy now/ }).first().click();
    await expect(page.getByText('Enrolled', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('0/4 lessons').first()).toBeVisible();

    await page
      .getByRole('button', { name: /Start learning Pauli flips and phase gates/ })
      .first()
      .click();
    await page.getByRole('button', { name: 'Test', exact: true }).click();
    await page
      .getByRole('radio', { name: '(|0⟩+|1⟩)/√2', exact: true })
      .check();
    await page.getByRole('button', { name: 'Check answers' }).click();
    await expect(page.getByText(/Lesson quiz passed/)).toBeVisible();
    await page.getByRole('button', { name: /Mark lesson complete/ }).first().click();
    await expect(page.getByRole('button', { name: 'Completed' })).toBeVisible();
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

  const algorithms = page.locator('article').filter({
      has: page.getByRole('heading', { name: 'Quantum Algorithms', exact: true }),
    });
    await expect(algorithms).toContainText('Prerequisites required');
    await expect(algorithms.getByRole('button', { name: 'Locked' })).toBeVisible();

    await page.locator('nav').getByRole('button', { name: 'Circuit & Code Lab' }).click();
    await expect(page.locator('main h2').filter({ hasText: /^Circuit & Code Lab$/ }).first()).toBeVisible();
    await page.getByRole('button', { name: /Run check/ }).click();
    await expect(page.getByText(/Expected output matched/)).toBeVisible();
    await expect(page.getByLabel('Qiskit code generated from the circuit')).toHaveValue(/qiskit/i);

    await page.locator('header').getByRole('button', { name: /Open profile menu/ }).click();
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Settings' }).click();
    await expect(page.locator('main h1').filter({ hasText: /^Settings$/ }).first()).toBeVisible();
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
  await expect(page.getByText(/Admin console/).first()).toBeVisible();
  await expect(page.getByText(/users/).first()).toBeVisible();
});