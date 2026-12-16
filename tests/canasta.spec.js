// De belangrijkste dingen: een spel starten, een ronde invoeren, de stand, de eindscore halen en offline openen.
const { test, expect } = require('@playwright/test');

// Opent de app met een lege stand en houdt fouten in het script bij.
async function openApp(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept()); // "Nieuw spel beginnen?" en "Ronde verwijderen?" bevestigen
  await page.goto('/');
  await expect(page.locator('#rounds')).toContainText('Nog geen rondes gespeeld');
  return errors;
}

const team = (page, i) => page.locator('.team-head').nth(i);

// Ronde invoeren met "Totaal invoeren": per team de punten voor drieën en canasta's, en de kaarten.
async function directRound(page, a, b) {
  await page.click('#btn-add');
  await expect(page.locator('#dlg-round')).toBeVisible();
  await page.click('#mode-seg [data-mode="direct"]');
  for (const [i, sc] of [[0, a], [1, b]]) {
    await page.fill(`[data-direct="${i}:bonus"]`, String(sc.bonus ?? 0));
    await page.fill(`[data-direct="${i}:cards"]`, String(sc.cards ?? 0));
  }
  await page.click('#btn-save-round');
  await expect(page.locator('#dlg-round')).toBeHidden();
}

async function openSettings(page) {
  await page.click('#btn-settings');
  await expect(page.locator('#dlg-settings')).toBeVisible();
}

async function saveSettings(page) {
  await page.click('#dlg-settings .dlg-foot button[value="save"]');
  await expect(page.locator('#dlg-settings')).toBeHidden();
}

test('spel starten: lege stand, namen invullen', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page.locator('#target-label')).toHaveText('tot 10.000');
  await expect(page.locator('.team-name')).toHaveText(['Team 1', 'Team 2']);
  await expect(page.locator('.team-total')).toHaveText(['0', '0']);
  await expect(team(page, 0).locator('.meld b')).toHaveText('50');
  await expect(team(page, 0)).toContainText('Nog 10.000 te gaan');

  // namen aanpassen; een naam met html-tekens moet als gewone tekst verschijnen
  await openSettings(page);
  await page.fill('#s-name-a', 'Coen');
  await page.fill('#s-name-b', '<b>Ans</b>');
  await saveSettings(page);
  await expect(page.locator('.team-name')).toHaveText(['Coen', '<b>Ans</b>']);
  await expect(page.locator('.team-name b')).toHaveCount(0);

  // na opnieuw openen staan de namen er nog
  await page.reload();
  await expect(page.locator('.team-name')).toHaveText(['Coen', '<b>Ans</b>']);
  expect(errors).toEqual([]);
});

test('spel starten: beschadigde opgeslagen gegevens geven een lege stand', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('canasta-v1', '{kapot'));
  await page.goto('/');
  await expect(page.locator('#rounds')).toContainText('Nog geen rondes gespeeld');
  await expect(page.locator('.team-total')).toHaveText(['0', '0']);
  expect(errors).toEqual([]);
});

test('ronde invoeren met de rekenhulp', async ({ page }) => {
  const errors = await openApp(page);
  await page.click('#btn-add');
  await expect(page.locator('#round-title')).toHaveText('Ronde 1');
  await page.click('#mode-seg [data-mode="calc"]');

  // Team 1: rode canasta (500) + 2 rode drieën (200) + uitgegaan (100) + 150 kaartpunten = 950
  await page.click('[data-step="0:natural:1:20"]');
  await page.click('[data-step="0:red:1:4"]');
  await page.click('[data-step="0:red:1:4"]');
  await page.check('[data-chk="0:out"]');
  await page.fill('[data-cards="0"]', '150');
  await expect(page.locator('[data-sub="0"]')).toHaveText('950');

  // Team 2: zwarte canasta (300) + 85 kaartpunten = 385
  await page.click('[data-step="1:mixed:1:20"]');
  await page.fill('[data-cards="1"]', '85');
  await expect(page.locator('[data-sub="1"]')).toHaveText('385');
  // maar één team kan uitgaan
  await expect(page.locator('[data-chk="1:concealed"]')).toBeDisabled();

  await page.click('#btn-save-round');
  await expect(page.locator('#dlg-round')).toBeHidden();
  const row = page.locator('.round').first();
  await expect(page.locator('.round')).toHaveCount(1);
  await expect(row.locator('.cell.a .pts')).toContainText('950');
  await expect(row.locator('.cell.a .out-badge')).toHaveText('UIT');
  await expect(row.locator('.cell.b .pts')).toHaveText('385');
  await expect(page.locator('.team-total')).toHaveText(['950', '385']);

  // niet uitgekomen: kaarten en rode drieën tellen min
  await page.click('#btn-add');
  await page.uncheck('[data-chk="1:melded"]');
  await page.click('[data-step="1:red:1:4"]');
  await page.fill('[data-cards="1"]', '60');
  await expect(page.locator('[data-sub="1"]')).toHaveText('-160');
  await page.click('#btn-save-round');
  await expect(page.locator('.round')).toHaveCount(2);
  await expect(page.locator('.team-total')).toHaveText(['950', '225']);
  expect(errors).toEqual([]);
});

test('ronde invoeren met totaal, aanpassen en verwijderen', async ({ page }) => {
  const errors = await openApp(page);
  await directRound(page, { bonus: 300, cards: 120 }, { bonus: 0, cards: -45 });
  await expect(page.locator('.team-total')).toHaveText(['420', '-45']);
  await expect(team(page, 1).locator('.team-total')).toHaveClass(/neg/);

  // ronde aanpassen
  await page.click('.round >> nth=0');
  await expect(page.locator('#round-title')).toHaveText('Ronde 1 aanpassen');
  await page.fill('[data-direct="1:cards"]', '55');
  await page.click('#btn-save-round');
  await expect(page.locator('.team-total')).toHaveText(['420', '55']);
  await expect(page.locator('.round')).toHaveCount(1);

  // ronde verwijderen
  await page.click('.round >> nth=0');
  await page.click('#btn-del-round');
  await expect(page.locator('#dlg-round')).toBeHidden();
  await expect(page.locator('.round')).toHaveCount(0);
  await expect(page.locator('.team-total')).toHaveText(['0', '0']);
  expect(errors).toEqual([]);
});

test('de stand: optellen, voorsprong, uitkomen, grafiek en bewaren', async ({ page }) => {
  const errors = await openApp(page);
  await directRound(page, { bonus: 800, cards: 400 }, { bonus: 300, cards: 90 });
  await directRound(page, { bonus: 500, cards: 150 }, { bonus: 0, cards: -30 });

  // lopende stand per ronde
  await expect(page.locator('.round .cell.a .run')).toHaveText(['= 1.200', '= 1.850']);
  await expect(page.locator('.round .cell.b .run')).toHaveText(['= 390', '= 360']);
  await expect(page.locator('.team-total')).toHaveText(['1.850', '360']);

  // wie voor staat krijgt de ster; uitkomen hangt af van de stand
  await expect(team(page, 0)).toHaveClass(/leader/);
  await expect(team(page, 1)).not.toHaveClass(/leader/);
  await expect(team(page, 0).locator('.meld b')).toHaveText('90');
  await expect(team(page, 1).locator('.meld b')).toHaveText('50');
  await expect(team(page, 0).locator('.togo')).toContainText('Nog 8.150 te gaan');
  await expect(team(page, 0).locator('.togo')).toContainText('120 vanaf 3.000');

  // standverloop: twee lijnen
  await page.click('#btn-chart');
  await expect(page.locator('#dlg-chart')).toBeVisible();
  await expect(page.locator('#chart path')).toHaveCount(2);
  await expect(page.locator('#chart-legend')).toContainText('Team 1');
  await page.click('#dlg-chart .x');
  await expect(page.locator('#dlg-chart')).toBeHidden();

  // na opnieuw openen staat alles er nog
  await page.reload();
  await expect(page.locator('.round')).toHaveCount(2);
  await expect(page.locator('.team-total')).toHaveText(['1.850', '360']);

  // nieuw spel: rondes weg, namen blijven
  await page.click('#btn-new');
  await expect(page.locator('.round')).toHaveCount(0);
  await expect(page.locator('.team-total')).toHaveText(['0', '0']);
  expect(errors).toEqual([]);
});

test('de eindscore halen: winnaar en vuurwerk', async ({ page }) => {
  const errors = await openApp(page);
  await openSettings(page);
  await page.fill('#s-name-a', 'Coen');
  await page.fill('#s-name-b', 'Ans');
  await saveSettings(page);

  await directRound(page, { bonus: 5000, cards: 2000 }, { bonus: 1000, cards: 500 });
  await expect(page.locator('#win')).toBeHidden();
  await directRound(page, { bonus: 2500, cards: 600 }, { bonus: 800, cards: 300 });

  await expect(page.locator('#win')).toBeVisible();
  await expect(page.locator('#win-title')).toHaveText('Coen wint!');
  await expect(page.locator('#win-sub')).toHaveText('10.100 tegen 2.600 · na 2 rondes');

  // stand bekijken
  await page.click('#win-close');
  await expect(page.locator('#win')).toBeHidden();
  await expect(team(page, 0).locator('.togo')).toContainText('Doel bereikt!');
  await expect(page.locator('.team-total')).toHaveText(['10.100', '2.600']);

  // nog een ronde erbij: geen tweede keer vuurwerk
  await directRound(page, { bonus: 0, cards: 50 }, { bonus: 0, cards: 50 });
  await page.waitForTimeout(500);
  await expect(page.locator('#win')).toBeHidden();
  expect(errors).toEqual([]);
});

test('de eindscore halen: eigen eindscore, gelijkspel en nieuw spel', async ({ page }) => {
  const errors = await openApp(page);
  await openSettings(page);
  await page.fill('#s-target', '2000');
  await saveSettings(page);
  await expect(page.locator('#target-label')).toHaveText('tot 2.000');

  await directRound(page, { bonus: 1500, cards: 600 }, { bonus: 1500, cards: 600 });
  await expect(page.locator('#win')).toBeVisible();
  await expect(page.locator('#win-title')).toHaveText('Gelijkspel!');
  await expect(page.locator('#win-sub')).toHaveText('Allebei 2.100 punten');

  // nieuw spel vanuit het winscherm: lege stand, eindscore blijft
  await page.click('#win-new');
  await expect(page.locator('#win')).toBeHidden();
  await expect(page.locator('.round')).toHaveCount(0);
  await expect(page.locator('.team-total')).toHaveText(['0', '0']);
  await expect(page.locator('#target-label')).toHaveText('tot 2.000');
  expect(errors).toEqual([]);
});

test('offline openen: de app en de stand blijven werken', async ({ page, context }) => {
  const errors = await openApp(page);
  // wachten tot de service worker de app heeft opgeslagen en de pagina bestuurt
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller);
  await page.waitForFunction(async () => {
    const keys = await caches.keys();
    const c = keys.find(k => k.startsWith('canasta-'));
    return c && (await (await caches.open(c)).keys()).length >= 8;
  });
  await directRound(page, { bonus: 300, cards: 75 }, { bonus: 0, cards: 20 });

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toContainText('Canasta');
  await expect(page.locator('.team-total')).toHaveText(['375', '20']);

  // ook offline een nieuwe ronde invoeren
  await directRound(page, { bonus: 100, cards: 25 }, { bonus: 0, cards: 30 });
  await expect(page.locator('.team-total')).toHaveText(['500', '50']);

  // de app opnieuw openen in een nieuw venster, nog steeds zonder internet
  const page2 = await context.newPage();
  await page2.goto('/');
  await expect(page2.locator('.team-total')).toHaveText(['500', '50']);
  await context.setOffline(false);
  expect(errors).toEqual([]);
});
