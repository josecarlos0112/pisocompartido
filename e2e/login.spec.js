import { test, expect } from '@playwright/test';
test('muestra la pantalla de login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Cuentas claras/ })).toBeVisible();
  await expect(page.getByPlaceholder('Email')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Crear cuenta' })).toBeVisible();
});
