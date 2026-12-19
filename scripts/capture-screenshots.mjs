import { chromium } from 'playwright';

const baseUrl = 'http://localhost:8081';
const screenshotDir = 'docs/screenshots';
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.on('dialog', (dialog) => dialog.accept());

async function capture(name) {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${screenshotDir}/${name}.png`, fullPage: true });
}

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await capture('welcome');
await page.getByText('Log in', { exact: true }).click();
await capture('login');
await page.getByText('Use demonstration account', { exact: true }).click();
await page.getByRole('button', { name: 'Log in' }).click();
await page.getByText('Around campus', { exact: true }).waitFor();
await capture('home');

await page.getByLabel('View Cedar Coffee').click();
await page.getByText('Cedar Coffee', { exact: true }).last().waitFor();
await capture('store-menu');
await page.getByText('Cedar Latte', { exact: true }).click();
await page.getByText('Add 1 to cart', { exact: true }).waitFor();
await capture('product-details');
await page.getByRole('button', { name: 'Add 1 to cart' }).click();
await page.getByText('Your cart', { exact: true }).last().waitFor();
await capture('cart');
await page.getByRole('button', { name: 'Continue to checkout' }).click();
await page.getByRole('heading', { name: 'Checkout' }).waitFor();
await capture('checkout');

await page.getByLabel('Demo date and time').fill('2026-12-21T09:00');
await page.getByText('Set demo time', { exact: true }).click();
await page.getByLabel('Building').fill('Library');
await page.getByLabel('Room number').fill('101');
await page.getByText('Save this location', { exact: true }).click();
await page.getByText('Today', { exact: true }).click();
await page.getByText('10:00-10:20', { exact: true }).click();
await page.getByRole('button', { name: 'Confirm simulated order' }).click();
await page.getByText('SIMULATED DELIVERY', { exact: true }).waitFor();
await capture('order-tracking');

await page.goBack();
await page.waitForTimeout(250);
await page.goBack();
await page.waitForTimeout(250);
await page.goBack();
await page.waitForTimeout(250);
await page.goBack();
await page.waitForTimeout(250);
await page.getByText('Orders', { exact: true }).click();
await page.getByText('Your orders', { exact: true }).waitFor();
await capture('orders-history');
await page.getByText('Wallet', { exact: true }).click();
await page.getByText('Campus wallet', { exact: true }).waitFor();
await capture('wallet');
await page.getByText('Profile', { exact: true }).click();
await page.getByText('Saved delivery locations', { exact: true }).waitFor();
await capture('profile');

await page.getByText('Home', { exact: true }).click();
await page.getByLabel('View Print Lab').click();
await page.getByText('Black & White Printing', { exact: true }).waitFor();
await page.getByText('Color Printing', { exact: true }).click();
await page.getByText('Print Lab', { exact: true }).last().waitFor();
await capture('printing');

await browser.close();
