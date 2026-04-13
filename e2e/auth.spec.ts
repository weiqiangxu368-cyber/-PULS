import { test, expect } from '@playwright/test';

test.describe('登录页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('页面标题正确', async ({ page }) => {
    await expect(page).toHaveTitle(/就业服务/);
  });

  test('登录表单元素存在', async ({ page }) => {
    // 检查手机号输入框
    const phoneInput = page.getByPlaceholder(/手机号/);
    await expect(phoneInput).toBeVisible();

    // 检查密码输入框
    const passwordInput = page.getByPlaceholder(/密码/);
    await expect(passwordInput).toBeVisible();

    // 检查登录按钮
    const loginButton = page.getByRole('button', { name: /登录/ });
    await expect(loginButton).toBeVisible();
  });

  test('点击注册跳转到注册页面', async ({ page }) => {
    const registerLink = page.getByText(/立即注册/);
    await expect(registerLink).toBeVisible();
    await registerLink.click();
    await expect(page).toHaveURL(/\/register/);
  });
});

test.describe('注册页面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('注册表单元素存在', async ({ page }) => {
    // 检查角色选择
    const studentTab = page.getByText(/我是学生/);
    await expect(studentTab).toBeVisible();

    // 检查手机号输入
    const phoneInput = page.getByPlaceholder(/请输入手机号/);
    await expect(phoneInput).toBeVisible();

    // 检查注册按钮
    const registerButton = page.getByRole('button', { name: /注册/ });
    await expect(registerButton).toBeVisible();
  });

  test('角色切换功能正常', async ({ page }) => {
    // 点击企业角色
    const enterpriseTab = page.getByText(/我是企业/);
    await enterpriseTab.click();
    await expect(enterpriseTab).toHaveClass(/active/);

    // 点击学生角色
    const studentTab = page.getByText(/我是学生/);
    await studentTab.click();
    await expect(studentTab).toHaveClass(/active/);
  });

  test('表单验证-手机号格式错误', async ({ page }) => {
    const phoneInput = page.getByPlaceholder(/请输入手机号/);
    await phoneInput.fill('123');
    
    const registerButton = page.getByRole('button', { name: /注册/ });
    await registerButton.click();
    
    // 应该显示错误提示
    const errorTip = page.getByText(/手机号格式不正确/);
    await expect(errorTip).toBeVisible();
  });
});
