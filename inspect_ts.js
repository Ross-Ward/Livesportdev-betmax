const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    try {
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        // A known active or recently active link from the previous step
        await page.goto('https://totalsportek.army/game/jake-paul-vs-anthony-joshua/58931/', { waitUntil: 'domcontentloaded', timeout: 30000 });

        // Dump the body innerHTML so we can search for the table structure
        // We focus on finding the table or list where "Streamer" is mentioned
        const html = await page.evaluate(() => document.body.innerHTML);
        console.log(html);

    } catch (e) {
        console.error(e);
    } finally {
        await browser.close();
    }
})();
