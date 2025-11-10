const puppeteer = require('puppeteer');

async function runOne(row, config, browser) {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(60000);
  const result = { ...row };
  try {
    await page.goto(config.url, { waitUntil: 'networkidle2' });

    if (config.login && config.login.usernameSelector) {
      await page.type(config.login.usernameSelector, config.login.username || '');
      await page.type(config.login.passwordSelector, config.login.password || '');
      await Promise.all([
        page.click(config.login.submitSelector),
        page.waitForNavigation({ waitUntil: 'networkidle2' })
      ]);
    }

    for (const map of config.mapping) {
      const value = row[map.col] == null ? '' : String(row[map.col]);
      if (map.type === 'select') {
        await page.select(map.selector, value);
      } else {
        await page.evaluate((sel, val) => {
          const el = document.querySelector(sel);
          if (el) {
            el.focus();
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }, map.selector, value);
      }
      await page.waitForTimeout(200);
    }

    if (config.submitSelector) {
      await Promise.all([
        page.click(config.submitSelector),
        page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {})
      ]);
    }

    result.__status = 'success';
  } catch (err) {
    result.__status = 'error';
    result.__error = String(err);
  } finally {
    await page.close();
  }
  return result;
}

async function runBatch(rows, config) {
  const browser = await puppeteer.launch({ headless: config.headless !== false, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const results = [];
  for (const row of rows) {
    const res = await runOne(row, config, browser);
    results.push(res);
  }
  await browser.close();
  return results;
}

module.exports = { runBatch };
