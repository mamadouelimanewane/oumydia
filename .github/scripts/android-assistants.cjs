const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const assistants = [
    ['research', 'Recherche de biens', 'Quels critères comparer entre deux appartements ?'],
    ['land', 'Terrain et foncier', 'Quels points vérifier avant une visite de terrain ?'],
    ['rental', 'Gestion locative', 'Donne trois conseils pour préparer un état des lieux.'],
    ['investment', 'Investissement et diaspora', 'Calcule le rendement brut avec 3 millions de loyer annuel et un coût de 60 millions.'],
];

async function verifyAssistants() {
    const browser = await chromium.connectOverCDP('http://127.0.0.1:9222', { timeout: 30_000, noDefaults: true });
    let page;
    try {
        const [context] = browser.contexts();
        page = context.pages()[0] ?? await context.waitForEvent('page', { timeout: 30_000 });
        await page.waitForURL('https://noorsene.vercel.app/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
        const shortcuts = page.getByRole('navigation', { name: 'Parcours immobiliers' });
        await shortcuts.getByRole('link', { name: 'Assistant IA', exact: true }).click({ timeout: 45_000 });
        await page.waitForURL('https://noorsene.vercel.app/assistants');

        const tabs = page.getByRole('navigation', { name: 'Choisir un assistant' });
        await tabs.getByRole('button').first().waitFor();
        assert.equal(await tabs.getByRole('button').count(), assistants.length);

        for (const [id, name, question] of assistants) {
            await tabs.getByRole('button', { name, exact: true }).click();
            await page.getByLabel('Votre question').fill(question);
            const [response] = await Promise.all([
                page.waitForResponse(result => result.url().endsWith('/api/ai/chat') &&
                    result.request().method() === 'POST', { timeout: 60_000 }),
                page.getByRole('button', { name: 'Envoyer', exact: true }).click(),
            ]);
            assert.equal(response.request().postDataJSON().agent, id);
            assert.equal(response.status(), 200);
            const { message } = await response.json();
            assert.ok(typeof message === 'string' && message.length > 40 &&
                !message.includes('Le service IA est indisponible'), `Réponse IA indisponible pour ${name}`);
            const reply = page.locator('[aria-live="polite"] p').filter({ hasText: message.slice(0, 30) });
            await reply.waitFor({ state: 'visible' });
            console.log(`${name} : réponse affichée dans la WebView (${message.length} caractères)`);
        }
    } catch (error) {
        if (page) {
            const description = await page.locator('body').innerText({ timeout: 3000 }).catch(() => '');
            console.error('WebView URL:', page.url(), '\nPage:', description.slice(0, 1000));
        }
        throw error;
    } finally {
        await browser.close();
    }
}

verifyAssistants().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
