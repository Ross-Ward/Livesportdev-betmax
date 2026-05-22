const puppeteer = require('puppeteer');
const fs = require('fs');

async function test() {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    try {
        console.log('Navigating to event page...');
        // Using the URL I found in the home page dump
        const eventUrl = 'https://sportsurge100.is/Everton-vs-Leeds-United/57039';
        await page.goto(eventUrl, { waitUntil: 'networkidle2' });
        const eventHtml = await page.content();
        fs.writeFileSync('sportsurge_event.html', eventHtml);
        console.log('Saved sportsurge_event.html');
    } catch (e) {
        console.error(e);
    } finally {
        await browser.close();
    }
}

test();
