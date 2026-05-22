
async function test() {
    console.log('Testing puppeteer-extra launch...');
    try {
        const { default: puppeteer } = await import('puppeteer-extra');
        const { default: StealthPlugin } = await import('puppeteer-extra-plugin-stealth');

        console.log('Plugins imported.');
        puppeteer.use(StealthPlugin());
        console.log('Plugin used.');

        const browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--window-size=1920,1080',
                '--disable-blink-features=AutomationControlled'
            ]
        });
        console.log('Browser launched!');
        await browser.close();
        console.log('Browser closed.');
    } catch (e) {
        console.error('Launch failed:', e);
    }
}

test();
