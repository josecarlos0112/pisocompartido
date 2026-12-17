import { test, expect } from '@playwright/test';

test('splash → onboarding → login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: /Cargando/ })).toBeVisible();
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
