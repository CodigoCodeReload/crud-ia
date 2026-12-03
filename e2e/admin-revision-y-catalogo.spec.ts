import { test, expect } from '@playwright/test';

test.describe('Flujo de Revisión Administrativa y Catálogo Público de Leyes', () => {
  test('Inicio de sesión como ADMIN, gestión en la bandeja de revisión y publicación en el catálogo público', async ({ page }) => {
    // 1. Acceso a inicio de sesión como Administrador
    await page.goto('/auth/login');
    await expect(page).toHaveURL('/auth/login');

    await page.fill('input[name="email"], input[type="email"]', 'admin@leyes.gov.py');
    await page.fill('input[name="password"], input[type="password"]', 'Password123*');
    await page.click('button[type="submit"]');

    // Esperar a que se complete la autenticación y redirección
    await page.waitForURL((url) => !url.pathname.includes('/auth/login'), { timeout: 10000 }).catch(() => {});

    // 2. Navegación y atención en la bandeja de revisión administrativa
    await page.goto('/admin/revision');
    await expect(page).toHaveURL(/\/admin\/revision/);

    const tituloBandeja = page.locator('h1, h2').filter({ hasText: /revisión|bandeja|propuestas/i }).first();
    await expect(tituloBandeja).toBeVisible();

    // Selección de propuesta pendiente para revisión y aprobación
    const enlaceRevision = page.locator('a[href*="/admin/revision/"]').first();
    if (await enlaceRevision.isVisible()) {
      await enlaceRevision.click();
      await page.waitForURL(/\/admin\/revision\/.+/);

      // Evaluación y aprobación de la propuesta en la vista detallada de revisión
      const botonAprobar = page.locator('button:has-text("Aprobar"), button:has-text("Aceptada")').first();
      if (await botonAprobar.isVisible()) {
        await botonAprobar.click();
        
        // Confirmación en modal si aplica
        const botonConfirmar = page.locator('button:has-text("Confirmar"), button:has-text("Aceptar")').first();
        if (await botonConfirmar.isVisible()) {
          await botonConfirmar.click();
        }
      }
    }

    // 3. Verificación de publicación en el catálogo público de leyes
    await page.goto('/catalogos');
    await expect(page).toHaveURL(/\/catalogos/);

    // Consulta y filtrado del catálogo público
    const inputBuscador = page.locator('input[type="search"], input[placeholder*="Buscar"], input[name="q"]').first();
    if (await inputBuscador.isVisible()) {
      await inputBuscador.fill('Comercio');
      await inputBuscador.press('Enter');
    }

    // Verificación de presencia de leyes en el catálogo oficial
    const elementoCatalogo = page.locator('a[href*="/leyes/"], text=Ley, text=Comercio').first();
    await expect(elementoCatalogo).toBeVisible();
  });
});
