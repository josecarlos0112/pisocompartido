import { test, expect } from '@playwright/test';

test('splash → onboarding → login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: /cargando/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Cada gasto/ })).toBeVisible();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.getByRole('heading', { name: /Cuentas claras/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Crear cuenta' })).toBeVisible();
});

test('el onboarding no vuelve a salir', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Saltar' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: /Cuentas claras/ })).toBeVisible();
});

test('cambiar a inglés y error claro sin email', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Every expense/ })).toBeVisible();
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter your email');
});

test('mostrar la contraseña', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Saltar' }).click();
  const pwd = page.getByPlaceholder('mín. 6 caracteres');
  await pwd.fill('secreto1');
  await expect(pwd).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(pwd).toHaveAttribute('type', 'text');
});
