import { test, expect } from '@playwright/test';

test.describe('首页', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('页面加载成功', async ({ page }) => {
    await expect(page).toHaveTitle(/就业服务/);
  });

  test('底部导航栏存在', async ({ page }) => {
    const tabBar = page.locator('.tab-bar, [class*="tab"]');
    await expect(tabBar.first()).toBeVisible();
  });

  test('首页内容区域存在', async ({ page }) => {
    // 检查是否有内容区域
    const content = page.locator('view, div').first();
    await expect(content).toBeVisible();
  });
});

test.describe('导航测试', () => {
  test('从首页可以导航到登录页', async ({ page }) => {
    await page.goto('/');
    
    const loginLink = page.getByText(/登录/);
    if (await loginLink.isVisible()) {
      await loginLink.first().click();
      await expect(page).toHaveURL(/\/login/);
    }
  });
});
