import { test, expect } from '@playwright/test';

test.describe('Flujo de Registro de Usuario y Gestión de Propuestas', () => {
  const timestamp = Date.now();
  const testUser = {
    nombre: 'Ciudadano E2E',
    email: `ciudadano.${timestamp}@prueba.gov.py`,
    cedula: `${Math.floor(1000000 + Math.random() * 8000000)}`,
    password: 'Password123*',
  };

  test('Flujo completo: Registro de usuario en /auth/registro', async ({ page }) => {
    await page.goto('/auth/registro');
    await expect(page).toHaveURL(/\/auth\/registro/);

    await page.fill('input[name="nombre"]', testUser.nombre);
    await page.fill('input[name="email"]', testUser.email);
    await page.fill('input[name="cedula"]', testUser.cedula);
    await page.fill('input[name="password"]', testUser.password);

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('Flujo completo: Inicio de sesión en /auth/login', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page).toHaveURL(/\/auth\/login/);

    await page.fill('input[name="email"]', 'juan.perez@gmail.com');
    await page.fill('input[name="password"]', 'Password123*');

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    await expect(page).toHaveURL(/\/usuario\/propuestas/);
  });

  test('Flujo completo: Creación de nueva propuesta en /usuario/propuestas/nueva', async ({ page }) => {
    await page.goto('/auth/login');
    await page.fill('input[name="email"]', 'juan.perez@gmail.com');
    await page.fill('input[name="password"]', 'Password123*');
    await page.click('button[type="submit"]');

    await page.goto('/usuario/propuestas/nueva');
    await expect(page).toHaveURL(/\/usuario\/propuestas\/nueva/);

    await page.fill('input[name="titulo"]', 'Propuesta E2E de Modernización Tecnológica');
    await page.fill('textarea[name="resumen"]', 'Iniciativa para la automatización e integración digital de la gestión legislativa.');

    const categoriaSelect = page.locator('select[name="categoriaId"]');
    if (await categoriaSelect.count() > 0) {
      await categoriaSelect.selectOption({ index: 0 });
    }

    const camaraSelect = page.locator('select[name="camaraOrigen"]');
    if (await camaraSelect.count() > 0) {
      await camaraSelect.selectOption('DIPUTADOS');
    }

    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();
  });
});
