const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const base = 'https://noorsene.vercel.app';
const impossibleSearch = 'noor-test-aucun-resultat-8d3e';

async function testPublicJourneys() {
    const browser = await chromium.connectOverCDP('http://127.0.0.1:9222', { timeout: 30_000, noDefaults: true });
    const page = browser.contexts()[0].pages()[0];
    page.setDefaultTimeout(12_000);
    const failures = [];
    const shortcuts = page.getByRole('navigation', { name: 'Parcours immobiliers' });
    const mobile = page.getByRole('navigation', { name: 'Navigation mobile' });

    async function open(path) {
        const response = await page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 30_000 });
        assert.ok(response?.ok(), `${path} : HTTP ${response?.status()}`);
    }

    async function follow(link, path) {
        await link.click();
        await page.waitForURL(url => url.pathname === path);
    }

    async function check(name, test) {
        try {
            await test();
            console.log(`PASS | ${name}`);
        } catch (error) {
            failures.push(name);
            console.log(`FAIL | ${name} | ${page.url()} | ${error.message.split('\n')[0]}`);
        }
    }

    try {
        await check('Accueil, menu, raccourcis et navigation mobile', async () => {
            await open('/');
            await page.getByRole('heading', { name: 'Trouvez le bien idéal au Sénégal' }).waitFor();
            for (const label of ['Acheter', 'Louer', 'Investir', 'Construire', 'Terrain', 'Guides', 'Assistant IA', 'Agents']) {
                await shortcuts.getByRole('link', { name: label, exact: true }).waitFor();
            }
            for (const label of ['Accueil', 'Rechercher', 'Publier', 'Favoris', 'Compte']) {
                await mobile.getByRole('link', { name: label, exact: true }).waitFor();
            }
            await page.locator('summary[aria-label="Menu"]').click();
            await page.getByRole('navigation', { name: 'Rubriques du site' }).waitFor();
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), await page.evaluate(() => innerWidth));
        });

        await check('Recherche depuis l’accueil et aucun résultat', async () => {
            await open('/');
            const form = page.getByRole('search');
            await form.getByRole('searchbox').fill(impossibleSearch);
            await follow(form.getByRole('button', { name: 'Rechercher' }), '/search');
            assert.equal(new URL(page.url()).searchParams.get('q'), impossibleSearch);
            await page.getByText('0 résultats', { exact: true }).waitFor();
        });

        await check('Recherche des locations et accès à la carte', async () => {
            await open('/');
            await follow(shortcuts.getByRole('link', { name: 'Louer', exact: true }), '/search');
            await page.getByRole('heading', { name: 'Immobilier à louer', exact: true }).waitFor();
            assert.equal(new URL(page.url()).searchParams.get('filter'), 'rent');
        });

        await check('Annonce, ajout et persistance du favori, puis retrait', async () => {
            await open('/');
            const listings = page.getByRole('region', { name: 'Nos dernières annonces' });
            const listing = listings.locator('a[href^="/homes/"]').first();
            await listing.waitFor();
            const href = await listing.getAttribute('href');
            const favorite = listings.getByRole('button', { name: 'Ajouter aux favoris' }).first();
            await favorite.click();
            await listings.getByRole('button', { name: 'Retirer des favoris' }).waitFor();
            await page.reload({ waitUntil: 'domcontentloaded' });
            await listings.getByRole('button', { name: 'Retirer des favoris' }).click();
            await listings.getByRole('button', { name: 'Retirer des favoris' }).waitFor({ state: 'hidden' });
            await follow(listing, href);
            await page.getByRole('heading', { level: 1 }).first().waitFor();
            assert.ok(!(await page.getByRole('heading', { level: 1 }).first().innerText()).match(/introuvable|404/i));
        });

        await check('Terrain : filtre avancé, recherche et réinitialisation', async () => {
            await open('/');
            await follow(shortcuts.getByRole('link', { name: 'Terrain', exact: true }), '/terrain');
            const types = page.getByRole('navigation', { name: 'Types de terrains' });
            assert.equal(await types.getByRole('button').count(), 4);
            await page.getByRole('button', { name: 'Filtres avancés' }).click();
            await page.getByLabel('Prix maximal en FCFA').waitFor();
            await page.getByLabel('Adresse, ville ou quartier').fill(impossibleSearch);
            await page.getByRole('button', { name: 'Rechercher un terrain' }).click();
            await page.getByText('Aucun terrain trouvé pour ces critères.').waitFor();
            await page.getByRole('button', { name: /Réinitialiser/ }).first().click();
            await page.getByRole('heading', { name: 'Terrains à la une' }).waitFor();
        });

        await check('Guides : filtre, réinitialisation, fiche et accès au partage', async () => {
            await open('/');
            await follow(shortcuts.getByRole('link', { name: 'Guides', exact: true }), '/guides');
            await page.getByLabel('Rechercher un guide, une procédure', { exact: true }).fill(impossibleSearch);
            await page.getByRole('heading', { name: 'Aucun guide trouvé' }).waitFor();
            await page.getByRole('button', { name: 'Voir tous les guides' }).click();
            const guide = page.getByRole('link', { name: 'Lire le guide', exact: true }).first();
            await guide.waitFor();
            await follow(guide, await guide.getAttribute('href'));
            await page.getByRole('heading', { level: 1 }).first().waitFor();
            await page.getByRole('button', { name: /Partager/ }).first().waitFor();
        });

        await check('Agents : spécialité, recherche et fiche', async () => {
            await open('/');
            await follow(shortcuts.getByRole('link', { name: 'Agents', exact: true }), '/agents');
            const options = page.getByRole('navigation', { name: 'Spécialités' });
            await options.getByRole('button', { name: 'Location' }).click();
            assert.equal(await options.getByRole('button', { name: 'Location' }).getAttribute('aria-pressed'), 'true');
            await options.getByRole('button', { name: 'Tous les agents' }).click();
            const search = page.getByRole('searchbox');
            await search.fill(impossibleSearch);
            await page.getByText('Aucun agent trouvé.').waitFor();
            await search.fill('');
            const profile = page.getByRole('link', { name: 'Voir le profil', exact: true }).first();
            await profile.waitFor();
            await follow(profile, await profile.getAttribute('href'));
            await page.getByRole('heading', { level: 1 }).first().waitFor();
        });

        for (const [label, path, heading] of [
            ['Investir', '/diaspora', 'Diaspora Secure'],
            ['Construire', '/pros/builders', 'Construction et BTP au Sénégal'],
        ]) {
            await check(`Raccourci ${label}`, async () => {
                await open('/');
                await follow(shortcuts.getByRole('link', { name: label, exact: true }), path);
                await page.getByRole('heading', { name: heading, exact: true }).waitFor();
            });
        }

        await check('Publication : ouverture du formulaire sans envoi', async () => {
            await open('/');
            await follow(mobile.getByRole('link', { name: 'Publier' }), '/rent/manager/list');
            await page.getByRole('heading', { name: 'Publier votre location' }).waitFor();
            await page.getByRole('button', { name: /Continuer vers/ }).waitFor();
        });

        await check('Compte : connexion et navigation vers l’inscription', async () => {
            await open('/');
            await follow(mobile.getByRole('link', { name: 'Compte' }), '/login');
            await page.getByRole('button', { name: 'Se connecter' }).waitFor();
            await follow(page.getByRole('link', { name: "S'inscrire" }), '/register');
            await page.locator('input[type="email"]').waitFor();
        });

        await check('Recherche : bouton de filtres supplémentaires', async () => {
            await open('/search');
            const more = page.getByRole('button', { name: 'Plus Filters', exact: true });
            const before = await page.locator('body').innerText();
            await more.click();
            assert.notEqual(await page.locator('body').innerText(), before, 'Aucun panneau ni retour visible après le clic');
        });

        await check('Recherche : bouton de sauvegarde', async () => {
            await open('/search');
            const save = page.getByRole('button', { name: 'Sauvegarder', exact: true });
            await save.waitFor();
            await page.waitForFunction(() => !document.body.innerText.includes('Chargement des biens'));
            const before = await page.locator('body').innerText();
            await save.click();
            assert.ok(page.url() !== base + '/search' || await page.locator('body').innerText() !== before,
                'Aucune confirmation ni redirection après le clic');
        });
    } finally {
        await browser.close();
    }
    assert.equal(failures.length, 0, `Parcours en échec : ${failures.join(' ; ')}`);
}

testPublicJourneys().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
