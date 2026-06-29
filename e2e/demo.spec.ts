import { test, expect, type Page } from '@playwright/test';

/** Tạo SĐT ngẫu nhiên 10 số bắt đầu bằng 0 để mỗi lần chạy là user mới. */
function randomPhone() {
  return '0' + Math.floor(100000000 + Math.random() * 899999999).toString();
}

async function login(page: Page, name: string) {
  // Đặt sẵn cờ onboarding để overlay hướng dẫn KHÔNG hiện (tránh race chặn click).
  await page.addInitScript(() => {
    try {
      localStorage.setItem('onboarded_v1', '1');
    } catch {
      /* bỏ qua nếu storage bị chặn */
    }
  });
  await page.goto('/login');
  await page.getByPlaceholder('Ví dụ: Nguyễn Thị Lan').fill(name);
  await page.getByPlaceholder('0xxxxxxxxx').fill(randomPhone());
  await page.getByRole('button', { name: /Bắt đầu học/ }).click();
  await expect(page).toHaveURL('http://localhost:5173/');
  // Phòng hờ: nếu overlay vẫn hiện (vd cờ chưa kịp áp), đóng đi.
  const skip = page.getByRole('button', { name: 'Bỏ qua' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

/** Chơi hết một game gồm câu trắc nghiệm + chọn-nhiều (không có kéo-thả/ghép-cặp). */
async function playSimpleGame(page: Page) {
  for (let i = 0; i < 12; i++) {
    await page.getByTestId('opt').first().waitFor({ state: 'visible' });
    await page.getByTestId('opt').first().click();
    const kiemTra = page.getByRole('button', { name: 'Kiểm tra', exact: true });
    if (await kiemTra.isVisible().catch(() => false)) await kiemTra.click();
    const next = page.getByRole('button', { name: /Câu tiếp theo|Hoàn thành/ });
    await next.waitFor({ state: 'visible' });
    const label = await next.textContent();
    await next.click();
    if (label?.includes('Hoàn thành')) break;
  }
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

  // Trả lời lần lượt. QR có cả câu trắc nghiệm (chọn 1 → tự chấm) lẫn "chọn nhiều"
  // (chọn rồi phải bấm "Kiểm tra"). Xử lý cả hai trường hợp.
  for (let i = 0; i < 10; i++) {
    await page.getByTestId('opt').first().waitFor({ state: 'visible' });
    await page.getByTestId('opt').first().click();
    // Câu "chọn nhiều" cần bấm Kiểm tra; câu trắc nghiệm thì không có nút này.
    // exact:true để không khớp nhầm đáp án có chữ "Kiểm tra" (vd "Kiểm tra đúng tên người nhận").
    const kiemTra = page.getByRole('button', { name: 'Kiểm tra', exact: true });
    if (await kiemTra.isVisible().catch(() => false)) await kiemTra.click();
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

test('Game kéo thả (sắp thứ tự) ở kỹ năng ATM', async ({ page }) => {
  await login(page, 'Bác Lan ATM');
  await page.goto('/journey');
  await page.getByRole('link', { name: /Ngân hàng/ }).click();
  await page.getByRole('link', { name: /Rút tiền ATM/ }).click();
  await page.getByRole('button', { name: /Trả lời .* câu hỏi/ }).click();

  // Lặp qua các câu; nếu gặp câu "kéo thả" thì bấm các bước đúng thứ tự
  for (let i = 0; i < 8; i++) {
    // Đợi một trong các loại điều khiển trả lời xuất hiện (tránh race khi câu mới render)
    await Promise.race([
      page.getByTestId('opt').first().waitFor({ state: 'visible' }).catch(() => {}),
      page.getByText('Thứ tự bạn chọn:').waitFor({ state: 'visible' }).catch(() => {}),
      page.getByTestId('match-left').first().waitFor({ state: 'visible' }).catch(() => {}),
    ]);
    const ordering = page.getByText('Thứ tự bạn chọn:');
    if (await ordering.isVisible().catch(() => false)) {
      // Bấm đúng thứ tự các bước ATM
      for (const step of ['Đưa thẻ vào máy', 'Nhập mã PIN (che tay)', 'Chọn "Rút tiền" và số tiền', 'Lấy tiền, lấy thẻ và hóa đơn']) {
        await page.getByRole('button', { name: step, exact: true }).click();
      }
      await page.getByRole('button', { name: 'Kiểm tra' }).click();
    } else {
      const opt = page.getByTestId('opt').first();
      if (await opt.isVisible().catch(() => false)) await opt.click();
      else {
        // ghép cặp (chạm để nối): mỗi ô trái -> chọn 1 ô phải còn lại rồi kiểm tra
        const lefts = page.getByTestId('match-left');
        const n = await lefts.count();
        for (let s = 0; s < n; s++) {
          await lefts.nth(s).click();
          await page.getByTestId('match-right').nth(s).click();
        }
        await page.getByRole('button', { name: 'Kiểm tra' }).click();
      }
    }
    const next = page.getByRole('button', { name: /Câu tiếp theo|Hoàn thành/ });
    await next.waitFor({ state: 'visible' });
    const label = await next.textContent();
    await next.click();
    if (label?.includes('Hoàn thành')) break;
  }
  await expect(page.getByRole('heading', { name: /Rút tiền ATM/ })).toBeVisible();
});

test('Mở Kiểm tra lừa đảo và Bảng xếp hạng', async ({ page }) => {
  await login(page, 'Bác Lan AntiScam');
  await page.goto('/kiem-tra-lua-dao');
  await expect(page.getByRole('heading', { name: /Kiểm tra lừa đảo/ })).toBeVisible();
  await page.goto('/leaderboard');
  await expect(page.getByRole('heading', { name: /Bảng xếp hạng/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Theo xã' })).toBeVisible();
});

test('Thế giới mới "Mạng xã hội": học kỹ năng tin giả & deepfake', async ({ page }) => {
  await login(page, 'Bác Lan MXH');
  await page.goto('/journey');
  await page.getByRole('link', { name: /Mạng xã hội/ }).click();
  await page.getByRole('link', { name: /tin giả/i }).click();
  await expect(page.getByRole('heading', { name: /tin giả/i }).first()).toBeVisible();
  await page.getByRole('button', { name: /Đã hiểu, tiếp tục/ }).click();
  await page.getByRole('button', { name: /Trả lời .* câu hỏi/ }).click();
  await playSimpleGame(page);
  await expect(page.getByRole('heading', { name: /tin giả/i }).first()).toBeVisible();
});

test('Chế độ ôn tập: kỹ năng đã hoàn thành hiện nhãn + banner ôn tập', async ({ page }) => {
  await login(page, 'Bác Lan OnTap');
  await page.goto('/journey');
  await page.getByRole('link', { name: /Mạng xã hội/ }).click();
  await page.getByRole('link', { name: /tin giả/i }).click();
  await page.getByRole('button', { name: /Đã hiểu, tiếp tục/ }).click();
  await page.getByRole('button', { name: /Trả lời .* câu hỏi/ }).click();
  await playSimpleGame(page);
  // Trở lại trang kỹ năng: thấy nhãn "Đã hoàn thành" và nút chuyển thành "Ôn tập"
  await expect(page.getByText(/Đã hoàn thành/).first()).toBeVisible();
  const onTap = page.getByRole('button', { name: /Ôn tập .* câu hỏi/ });
  await expect(onTap).toBeVisible();
  await onTap.click();
  // Trong game thấy banner ôn tập
  await expect(page.getByText(/đang ôn tập/i)).toBeVisible();
});
