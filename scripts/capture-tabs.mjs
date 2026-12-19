import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.on('dialog', (dialog) => dialog.accept());
const capture = async (name) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
};

await page.goto('http://localhost:8081', { waitUntil: 'networkidle' });
await page.getByText('Log in', { exact: true }).click();
await page.getByText('Use demonstration account', { exact: true }).click();
await page.getByRole('button', { name: 'Log in' }).click();
await page.getByText('Around campus', { exact: true }).waitFor();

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
await page.getByText('Color Printing', { exact: true }).click();
await page.getByText('Print Lab', { exact: true }).last().waitFor();
await capture('printing');
await browser.close();
