import { test, expect, type Page } from '@playwright/test';

/** Tạo SĐT ngẫu nhiên 10 số bắt đầu bằng 0 để mỗi lần chạy là user mới. */
function randomPhone() {
  return '0' + Math.floor(100000000 + Math.random() * 899999999).toString();
}

async function login(page: Page, name: string) {
  await page.goto('/login');
  await page.getByPlaceholder('Ví dụ: Nguyễn Thị Lan').fill(name);
  await page.getByPlaceholder('0xxxxxxxxx').fill(randomPhone());
  await page.getByRole('button', { name: /Bắt đầu học/ }).click();
  await expect(page).toHaveURL('http://localhost:5173/');
}

test('Đăng nhập và thấy trang chủ', async ({ page }) => {
  await login(page, 'Bác Lan E2E');
  await expect(page.getByText(/Thử thách hôm nay|Hành trình khám phá/).first()).toBeVisible();
});

test('Luồng demo: học kỹ năng QR, trả lời câu hỏi, cho nợ thực hành', async ({ page }) => {
  await login(page, 'Bác Lan QR');

  // Vào hành trình -> Đi chợ -> Quét mã QR
  await page.getByRole('link', { name: 'Hành trình' }).first().click();
  await page.getByRole('link', { name: /Đi chợ/ }).click();
  await page.getByRole('link', { name: /Quét mã QR/ }).click();
  await expect(page.getByRole('heading', { name: /Quét mã QR/ })).toBeVisible();

  // Bước 1: Nhận diện
  await page.getByRole('button', { name: /Đã hiểu, tiếp tục/ }).click();

  // Bước 2: Trả lời câu hỏi
  await page.getByRole('button', { name: /Trả lời .* câu hỏi/ }).click();
  await expect(page.getByText(/Câu 1\//)).toBeVisible();

  // Trả lời lần lượt: chọn đáp án đầu, đợi phản hồi, sang câu kế
  for (let i = 0; i < 5; i++) {
    const options = page.locator('button', { hasText: /.+/ });
    // Chọn đáp án đầu tiên trong danh sách lựa chọn lớn
    await page.locator('button:has-text("Đúng"), button:has-text("Kiểm tra")').first().click().catch(async () => {
      await options.nth(0).click();
    });
    const next = page.getByRole('button', { name: /Câu tiếp theo|Hoàn thành/ });
    await next.waitFor({ state: 'visible' });
    const label = await next.textContent();
    await next.click();
    if (label?.includes('Hoàn thành')) break;
  }

  // Quay lại trang kỹ năng -> cho nợ thực hành
  await expect(page.getByRole('heading', { name: /Quét mã QR/ })).toBeVisible();
  await page.getByRole('button', { name: /Để sau \(cho nợ\)/ }).click();

  // Chuyển sang hồ sơ, thấy việc còn nợ
  await expect(page).toHaveURL('http://localhost:5173/profile');
  await expect(page.getByText(/Việc còn nợ/)).toBeVisible();
});

test('Mở Kiểm tra lừa đảo và Bảng xếp hạng', async ({ page }) => {
  await login(page, 'Bác Lan AntiScam');
  await page.goto('/kiem-tra-lua-dao');
  await expect(page.getByRole('heading', { name: /Kiểm tra lừa đảo/ })).toBeVisible();
  await page.goto('/leaderboard');
  await expect(page.getByRole('heading', { name: /Bảng xếp hạng/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Theo xã' })).toBeVisible();
});
