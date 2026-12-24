const { chromium } = require('playwright');
/* Die Namensabfrage beim leeren Start stört die anderen Abläufe nicht: „Später“. */
const skipGuests = async page => {
  await page.addLocatorHandler(page.locator('#guests.open'), () => page.locator('[data-action="guests-later"]').click());
  /* Diese Abläufe prüfen jede Funktion, auch die zugeklappten: alle Klappen bleiben offen. Den zugeklappten Weg prüft checkSimple. */
  await page.addInitScript(() => new MutationObserver(() => document.querySelectorAll('details.fold:not([open])').forEach(d => { d.open = true; })).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] }));
};
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const app = pathToFileURL(path.resolve(__dirname, '../prototype/index.html')).href;
const names = ['Niels', 'Mara', 'Jonas', 'Sophie', 'Tim'];
const hard = process.env.PARTYPRINT_HARD === '1';
const missionCount = hard ? 15 : 10;
const maxPoints = hard ? 75 : 30;

async function checkNight(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  await skipGuests(page);
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  await page.clock.install({ time: new Date('2026-12-31T23:00:00+01:00') });
  await page.addInitScript(() => {
    window.print = () => { document.documentElement.dataset.printRequested = 'yes'; };
  });
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
  const route = id => page.locator(`.view[data-view="${id}"].active`).waitFor();
  const click = action => page.locator(`[data-action="${action}"]:visible`).click();
  const printFrame = async template => {
    const frame = page.frameLocator('#secretPrintFrame');
    await frame.locator('html[data-print-requested=yes]').waitFor();
    assert.ok((await frame.locator('html').evaluate(node => node.ownerDocument.URL)).includes(template));
    return frame;
  };
  const playTurn = async (result, player, expectedGame) => {
    assert.equal(await page.locator('#curName').textContent(), player);
    await click('draw-card');
    const card = (await state()).classic.card;
    if (expectedGame !== 'random') assert.equal(card.gameId, expectedGame);
    else assert.notEqual(card.gameId, 'random');
    if (result !== 'skip' && await page.locator('#btnStart').isVisible()) await click('timer-toggle');
    await page.locator(`[data-action="answer"][data-kind="${result}"]`).click();
    if (await page.locator('#playBar').getAttribute('data-phase') === 'pick') await page.locator('#pickBar .pick-none').click();
    return card;
  };

  await page.goto(app + '?motion=0#menu');
  await route('menu');
  assert.equal(await page.locator('.world:visible').count(), 3);
  await page.locator('.home-extras label', { hasText: 'Vaganten' }).click();
  assert.equal(await page.locator('.world:visible').count(), 4);
  assert.equal(await page.locator('#btnMotion').getAttribute('aria-pressed'), 'false');
  await page.locator('.world-classic').click();
  await route('classic');
  const games = await page.locator('#gameGrid .tile').evaluateAll(nodes => nodes.map(n => n.dataset.id));
  assert.equal(games.length, 15);
  assert.equal(await page.locator('#gameGrid .game-options').count(), 15);
  await page.getByRole('button',{name:'Einstellungen für Erklärbär'}).click(); await page.locator('#guideOptions').click();
  await route('classic-setup');
  assert.equal(await page.locator('#classicSeconds').inputValue(), '75');
  assert.ok(await page.locator('#classicSeconds').evaluate(el => el === document.activeElement));
  await page.locator('#classicSeconds').fill('100');
  await page.locator('#classicHouseRules').fill('Fremdwörter sind erlaubt.');
  while (await page.locator('[data-edit="player"]').count() > 5) await page.locator('[data-action="del-player"]').last().click();
  for (const [i, name] of names.entries()) await page.locator('[data-edit="player"]').nth(i).fill(name);
  await page.getByRole('button',{name:'Mara früher setzen'}).click();
  assert.equal(await page.locator('[data-edit="player"]').first().inputValue(), 'Mara');
  await page.getByRole('button',{name:'Mara später setzen'}).click();
  assert.equal(await page.locator('[data-edit="player"]').first().inputValue(), 'Niels');
  while (Number(await page.locator('[data-step="rounds"] output').textContent()) > 1) {
    await page.locator('[data-step="rounds"] [data-d="-1"]').click();
  }
  await click('start-classic');
  await route('classic-play');
  assert.equal(await page.locator('#timerNum').textContent(), '100');
  assert.match(await page.locator('#classicTurnHouseRules').textContent(), /Fremdwörter/);
  assert.ok(await page.locator('[data-action="answer"][data-kind="ok"]').isHidden());
  await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#curName').textContent(), 'Niels');
  const first = await playTurn('ok', names[0], 'erklaer');
  assert.ok(first.term);
  const classicFrame = await printFrame('classic-card.html');
  assert.equal(await classicFrame.locator('.label').count(), 1);
  await playTurn('ok', names[1], 'erklaer');
  console.log('Classic: erster Spielwechsel nach zwei gewerteten Zügen.');
  await page.locator('.brand-mini').click();
  await route('menu');
  await page.locator('.world-vag').click();
  await route('vag-setup');
  assert.equal(await page.locator('#vagRisk').isChecked(), false);
  for (const name of names) {
    await page.locator('#agentName').fill(name);
    await click('add-vag-agent');
  }
  if (hard) {
    await page.evaluate(() => { const D = window.PP_DATA; D.allMissions = D.missions; D.missions = D.missions.filter(m => m.d !== 5 || m.id < 'V5-101'); });
    await page.locator('#vagMissionCount').fill('25');
    for (const level of [1,2,3,4]) await page.locator('[name=vagLevel][value="' + level + '"]').uncheck();
    assert.match(await page.locator('#vagMix').textContent(), /reicht/);
  }
  assert.deepEqual((await state()).vag.roster, names);
  assert.equal((await state()).vag.missions, null);
  if (hard) {
    await click('prepare-vag-start');
    assert.ok(await page.locator('#briefing').isHidden());
    assert.equal((await state()).vag.missions, null);
    await page.evaluate(() => { window.PP_DATA.missions = window.PP_DATA.allMissions; });
    await page.locator('#vagMissionCount').fill(String(missionCount));
  }
  await click('prepare-vag-start');
  await page.locator('#briefing.open').waitFor();
  assert.match(await page.locator('#briefingBody').textContent(), /Andere enttarnen/);
  await page.locator('#briefingClose').click();
  assert.equal((await state()).vag.missions, null);
  await click('prepare-vag-start');
  await click('confirm-agent');
  const preparedPacks = (await state()).vag.missions;
  assert.equal(preparedPacks.length, names.length);
  assert.equal(await page.locator('#envelopes [data-action="retry-pack"]').count(), names.length);
  for (const [i, name] of names.entries()) {
    const pack = preparedPacks[i];
    assert.equal(pack.name, name);
    assert.deepEqual(pack.items.map(m => m.d).sort(), hard ? Array(15).fill(5) : [1,1,2,2,3,3,4,4,5,5]);
    await page.locator('#envelopes [data-action="retry-pack"][data-i="' + i + '"]').click();
    const frame = await printFrame('mission-pack.html');
    await frame.locator('.nm').filter({ hasText: name }).waitFor();
    assert.equal(await frame.locator('.label').count(), missionCount + 1);
    assert.equal(await frame.locator('.label').first().locator('.nm').textContent(), name);
    assert.equal(await frame.locator('.rules li').count(), 5);
    assert.deepEqual(await frame.locator('.order p').allTextContents(), pack.items.map(m => m.t));
  }
  const packs = (await state()).vag.missions;
  assert.ok(await page.locator('#vagMissionCount').isDisabled());
  assert.ok(await page.locator('[name=vagLevel]').first().isDisabled());
  assert.equal(new Set(packs.map(p => p.codename)).size, 5);
  assert.ok(packs.every(pack => pack.items.every(mission => !mission.risk)));
  assert.equal(new Set(packs.flatMap(p => p.items.map(m => m.id))).size, 5 * missionCount);
  console.log('Vaganten: fünf gespeicherte Pakete mit jeweils ' + (missionCount + 1) + ' korrekten Etiketten.');
  await page.locator('#btnDash').click();
  await route('vag-dash');
  assert.equal(await page.locator('#dashRoster .agent-chip').count(), 5);
  const dashText = await page.locator('#dashRoster').textContent();
  for (const pack of packs) for (const mission of pack.items) assert.ok(!dashText.includes(mission.t));
  await page.evaluate(() => { location.hash = 'vag-eval'; });
  await route('vag-dash');
  assert.equal(await page.locator('#evalGrid').textContent(), '');
  assert.ok(await page.locator('#btnEval').isDisabled());
  await page.reload();
  await route('vag-dash');
  assert.deepEqual((await state()).vag.missions, packs);

  await page.locator('#btnBack').click();
  await route('vag-setup');
  await page.locator('.brand-mini').click();
  await route('menu');
  await page.locator('.world-classic').click();
  await route('classic');
  await page.locator('.tile[data-id="erklaer"]').click();
  await route('classic-play');
  for (const name of names.slice(2)) await playTurn('bad', name, 'erklaer');
  await route('classic-scores');
  assert.deepEqual((await state()).champ.history[0].winners, ['p0', 'p1']);

  for (const game of games.filter(id => id !== 'erklaer' && id !== 'maulwurf')) {
    await page.getByRole('button', { name: 'Weitere Spiele' }).click();
    await route('classic');
    /* Zufallschaos startet per Kachel sofort. Eigene Zeit geht über Anleitung → Einstellungen. */
    if (game === 'random') { await page.locator('.game-options[data-game="random"]').click(); await click('guide-options'); } else await page.locator(`.tile[data-id="${game}"]`).click();
    await route('classic-setup');
    assert.ok(await page.locator('[data-edit="player"]').first().isDisabled());
    assert.ok(await page.locator('[data-action="move-seat"]').nth(1).isDisabled());
    if (game === 'quiz') await page.locator('#classicUntimed').check();
    if (game === 'random') await page.locator('#classicSeconds').fill('95');
    await click('start-classic');
    await route(game === 'werbin' ? 'classic-mole' : 'classic-play');
    if (game === 'quiz') {
      assert.equal(await page.locator('#timerNum').textContent(), '∞');
      assert.ok(await page.locator('#btnTimer').isDisabled());
    }
    /* Wer bin ich?: Alle am Tisch spielen zugleich. Reihum druckt die nächste Person, dann wird gemeinsam geraten. */
    if (game === 'werbin') {
      await route('classic-mole'); assert.equal(await page.locator('#moleRounds').textContent(), '1');
      for (const [i, name] of names.entries()) {
        const next = names[(i + 1) % names.length];
        assert.equal(await page.locator('#moleStage h2').textContent(), next + ' druckt für ' + name);
        await click('who-deal'); const term = (await state()).classic.who.cards[i].term, label = await printFrame('classic-card.html');
        await label.locator('.forehead').filter({ hasText: term }).waitFor(); await label.locator('.hint').filter({ hasText: name + ' schaut nicht hin' }).waitFor();
        await page.keyboard.press('Escape');
        assert.ok(!(await page.locator('#moleStage').textContent()).includes(term), 'Begriff steht nie auf der Seite');
        if (i === 1) { await page.reload(); await route('classic-mole'); assert.equal((await state()).classic.who.i, 2); }
      }
      let who = (await state()).classic.who; assert.equal(who.phase, 'play'); assert.equal(new Set(who.cards.map(c => c.term)).size, names.length);
      const tap = n => page.locator('#moleStage [data-action="who-solved"]').filter({ hasText: n }).click(), before = (await state()).market.events.length;
      await tap(names[2]); await tap(names[0]); await tap(names[2]); await tap(names[1]);
      assert.match(await page.locator('#moleStage [data-action="who-solved"].on').first().textContent(), /1\. · \+3/); await click('who-finish');
      let c = (await state()).classic; assert.deepEqual(c.scores, { p0: 3, p1: 2 }); assert.equal((await state()).market.events.length, before + 2);
      assert.ok((await page.locator('#moleStage').textContent()).includes(who.cards[0].term)); await click('who-next'); await route('classic-scores');
      console.log('Classic: vollständig gespielt: ' + game); continue;
    }
    let lastRandom;
    for (const [i, name] of names.entries()) {
      if (game === 'random') assert.equal(await page.locator('#timerNum').textContent(), '95');
      const reverse = game === 'rueckwaerts';
      const expectedPlayer = name;
      /* Wer rät, antwortet oder sich Wörter merkt, darf die Karte nicht sehen: Die nächste Person zieht sie. */
      const holds = { merkduell: 'Merkt sich die Wörter', quiz: 'Antwortet', rueckwaerts: 'Buchstabiert' }[game], next = names[(i + 1) % names.length];
      if (holds) {
        assert.equal(await page.locator('#curRole').textContent(), holds);
        assert.equal(await page.locator('#curSub').textContent(), next + ' druckt die Karte und liest vor');
      }
      assert.equal(await page.locator('#playCall b').textContent(), holds ? next + ' druckt für ' + name : game === 'random' ? await page.locator('#playCall b').textContent() : name + ' druckt selbst');
      const announced = await page.locator('#playGame').textContent();
      const card = await playTurn(['panto','quiz','rueckwaerts'].includes(game) && i === 0 ? 'ok' : 'skip', expectedPlayer, game);
      if (game === 'quiz') await (await printFrame('classic-card.html')).locator('.spelling-steps').filter({ hasText: next + ' liest vor' }).filter({ hasText: 'Nur ' + name + ' antwortet' }).waitFor();
      if (reverse) {
        const label = await printFrame('classic-card.html');
        await label.locator('.spelling-steps').filter({ hasText: next + ' liest vor' }).waitFor();
        assert.ok((await label.locator('.spelling-steps').textContent()).includes(expectedPlayer + ' buchstabiert'));
      }
      if (game === 'random') {
        assert.notEqual(card.gameId, lastRandom); assert.equal(announced, await page.evaluate(id => PP_DATA.games.find(g => g.id === id).name, card.gameId), 'Spiel steht vor dem Drucken fest');
        assert.equal((await state()).classic.turnTime, 95);
        lastRandom = card.gameId;
      }
    }
    await route('classic-scores');
    console.log('Classic: vollständig gespielt: ' + game);
  }
  assert.equal((await state()).champ.history.length, 14);
  const seen = (await state()).classic.seen;
  assert.equal(new Set(seen).size, seen.length);
  assert.ok(seen.length >= 70);
  assert.deepEqual((await state()).champ.history.find(r => r.label === 'Pantomime').winners, ['p0']);
  assert.equal((await state()).champ.history.filter(r => r.winners.length === 0).length, 9);
  assert.deepEqual((await state()).champ.history.find(r => r.label === 'Rückwärtscode').winners, ['p0']);
  // Der Maulwurf: eine Runde, der Maulwurf wird erwischt.
  await page.getByRole('button', { name: 'Weitere Spiele' }).click();
  await page.locator('.tile[data-id="maulwurf"]').click();
  await route('classic-setup');
  assert.ok(await page.locator('#classicSeconds').isHidden());
  await click('start-classic');
  await route('classic-mole');
  await click('mole-start');
  const mole = (await state()).classic.mole, moleIndex = Number(mole.moleId.slice(1));
  for (const [i, name] of names.entries()) {
    assert.match(await page.locator('#moleStage').textContent(), new RegExp(name + ' ist dran'));
    assert.equal(await page.locator('.mole-word').count(), 0);
    await click('mole-show');
    assert.equal(await page.locator('.mole-word').textContent(), i === moleIndex ? mole.moleWord : mole.word);
    if (i === 1) {
      await page.reload();
      await route('classic-mole');
      assert.equal(await page.locator('.mole-word').count(), 0);
      await click('mole-show');
    }
    await click('mole-hide');
  }
  await page.locator('.mole-forgot summary').click();
  await page.locator('[data-action="mole-again"]').first().click();
  await click('mole-show');
  await click('mole-hide');
  await click('mole-vote');
  assert.ok(await page.locator('[data-action="mole-reveal"]').isDisabled());
  await page.locator(`[data-action="mole-accuse"][data-id="${mole.moleId}"]`).click();
  await click('mole-reveal');
  assert.match(await page.locator('#moleStage').textContent(), new RegExp(names[moleIndex] + ' war der Maulwurf'));
  await click('mole-next');
  await route('classic-scores');
  const moleRound = (await state()).champ.history.at(-1);
  assert.equal(moleRound.label, 'Der Maulwurf');
  assert.equal(moleRound.winners.length, 4);
  assert.ok(!moleRound.winners.includes(mole.moleId));
  console.log('Classic: vollständig gespielt: maulwurf');
  await page.getByRole('button', { name: 'Gesamtwertung' }).click();
  await route('classic-champ');
  const champPoints = [15,3,0,0,0].map((p, i) => i === moleIndex ? p : p + 3);
  assert.deepEqual(await page.locator('#champRanking .rank-pts').allTextContents(), [...champPoints].sort((a,b) => b - a).map(String));
  await click('finish-champ');
  await route('ceremony');
  assert.equal(await page.locator('#cerName').textContent(), names.filter((_, i) => champPoints[i] === Math.max(...champPoints)).join(' & '));
  if (moleIndex === 0) { /* Gleichstand 9:9, dann gibt es keine Einzelurkunde */ }
  else {
  await click('print-certificate');
  await page.frameLocator('#printFrame').locator('#contest').waitFor();
  assert.match(await page.frameLocator('#printFrame').locator('#contest').textContent(), /Classic/);
  await page.keyboard.press('Escape');
  }

  await page.clock.setFixedTime(new Date('2027-01-01T00:01:00+01:00'));
  await page.evaluate(() => { location.hash = 'vag-dash'; });
  await route('vag-dash');
  await page.locator('#btnEval').click();
  await route('vag-eval');
  for (let i=0; i<missionCount; i++) await page.locator(`[data-action="toggle-mission"][data-p="a2"][data-j="${i}"]`).click();
  assert.equal(await page.locator('.eval-sum').nth(2).textContent(), String(maxPoints));
  // Enttarnen: Mara erwischt Jonas bei Mission 1, danach wird es zurückgenommen. Tim hat zwei Striche.
  const caughtPoints = packs[2].items[0].d;
  await page.locator('[data-caught="a2"][data-j="0"]').selectOption('a1');
  assert.equal(await page.locator('.eval-sum').nth(2).textContent(), String(maxPoints - caughtPoints));
  assert.equal(await page.locator('.eval-sum').nth(1).textContent(), String(caughtPoints));
  for (let i=0; i<2; i++) await page.locator('[data-action="wrong"][data-p="a4"][data-d="1"]').click();
  assert.equal(await page.locator('.eval-sum').nth(4).textContent(), '0');
  assert.deepEqual((await state()).vag.wrong, { a4: 2 });
  await page.locator('[data-action="toggle-mission"][data-p="a2"][data-j="0"] .box').click();
  assert.equal(await page.locator('.eval-sum').nth(2).textContent(), String(maxPoints));
  assert.equal(await page.locator('.eval-sum').nth(1).textContent(), '0');
  await click('evaluate');
  await route('ceremony');
  assert.equal(await page.locator('#cerName').textContent(), 'Jonas');
  assert.equal(await page.locator('#cerPoints').textContent(), String(maxPoints));
  await click('print-certificate');
  const cert = page.frameLocator('#printFrame');
  await cert.locator('#contest').waitFor();
  assert.equal(await cert.locator('#name').textContent(), 'Jonas');
  assert.equal(await cert.locator('#points').textContent(), String(maxPoints));
  assert.equal(await cert.locator('#card').getAttribute('data-mode'), 'vag');
  assert.match(await cert.locator('#contest').textContent(), /Operation Mitternacht/);
  assert.equal(await page.locator('#certificateName').inputValue(), 'Jonas');
  await page.locator('#certificateName').fill('');
  assert.ok(await page.locator('[data-action="do-print"]').isDisabled());
  const certificateText = 'Jónas André d’Ávila-Müller';
  await page.locator('#certificateName').fill(certificateText);
  await click('do-print');
  await cert.locator('html[data-print-requested=yes]').waitFor();
  assert.equal(await cert.locator('#name').textContent(), certificateText);
  assert.equal((await state()).ceremony.ranking[0].name, 'Jonas');
  await page.keyboard.press('Escape');
  // Party-Bingo: zwei Karten, erst ohne, dann mit voller Reihe.
  await page.evaluate(() => { location.hash = 'menu'; });
  await page.locator('.world-bingo').click();
  await route('bingo');
  const suggested = await page.locator('#bingoPicks .name-pick').allTextContents();
  assert.ok(packs.every(p => suggested.includes(p.name)));
  for (const name of ['Niels', 'Mara']) {
    await page.locator('#bingoName').fill(name);
    await click('bingo-add');
    const frame = await printFrame('bingo.html');
    await frame.locator('.title span').filter({ hasText: name }).waitFor();
    assert.equal(await frame.locator('.cell').count(), 25);
  }
  await page.locator('#bingoName').fill('mara');
  await click('bingo-add');
  const bingo = (await state()).bingo.players;
  assert.equal(bingo.length, 2);
  assert.notDeepEqual(bingo[0].cells, bingo[1].cells);
  const printed = packs.flatMap(p => p.items.map(m => m.code)).concat(bingo.map(p => p.code));
  assert.ok(bingo.every(p => /^[A-Z2-9]{4}$/.test(p.code)) && new Set(printed).size === printed.length);
  assert.equal(await page.locator('[data-action="bingo-open"]').count(), 0);
  assert.equal(await page.locator('[data-action="bingo-ceremony"]').count(), 0);
  const stocksBefore = (await state()).market.stocks.length;
  await click('bingo-reset');
  const fresh = (await state()).bingo.players;
  assert.equal((await state()).market.stocks.length, stocksBefore);
  assert.ok(fresh.every((p, i) => p.code !== bingo[i].code && p.fresh));
  assert.equal(await page.locator('#bingoList [data-action="bingo-print"]', { hasText: 'Neue Karte drucken' }).count(), 2);
  console.log('Party-Bingo: zwei Karten mit Börsencode, neue Runde mit neuen Codes.');
  // Börse: nach Missionsende geschlossen, alle Agenten als Aktie.
  await page.evaluate(() => { location.hash = 'boerse'; });
  await route('boerse');
  assert.equal(await page.locator('.stock').count(), packs.length);
  assert.ok(await page.locator('#marketCode').isDisabled());
  const market = (await state()).market;
  assert.ok(market.stocks.every(x => x.modes.includes('classic') && x.modes.includes('vag')));
  assert.ok(market.events.some(e => e.type === 'classic' && e.pct === 1));
  const leaders = await page.locator('.stock.is-first header b').allTextContents();
  await click('market-ceremony');
  await route('ceremony');
  assert.equal(await page.locator('#cerName').textContent(), leaders.join(' & '));
  await page.evaluate(() => { location.hash = 'templates'; });
  await route('templates');
  assert.equal(await page.locator('.tpl').count(), 7);
  await page.reload();
  assert.equal((await state()).champ.history.length, 15);
  assert.deepEqual((await state()).vag.missions, packs);

  await click('open-settings');
  await page.locator('#settings [data-tab="abend"]').click();
  await click('reset-app');
  await route('menu');
  assert.equal((await state()).bingo.players.length, 0);
  assert.equal((await state()).classic.seen.length, 0);
  assert.equal((await state()).market.stocks.length, 0);
  assert.equal((await state()).vag.missions, null);
  assert.equal((await state()).champ.history.length, 0);
  await page.reload();
  await route('menu');
  assert.equal((await state()).vag.missions, null);
  await page.locator('.world-classic').click();
  await route('classic');
  await page.getByRole('button',{name:'Einstellungen für Erklärbär'}).click(); await page.locator('#guideOptions').click();
  await route('classic-setup');
  assert.equal(await page.locator('#classicSeconds').inputValue(), '75');
  assert.equal(await page.locator('#classicHouseRules').inputValue(), '');
  assert.deepEqual(errors, []);
  console.log('PASS: 1366×768, 15 Classic-Spiele × 5 Personen, Gleichstand, Nullrunden, Weltenwechsel, Reload, ' + (5 * missionCount) + ' unterschiedliche Missionen, Druckpakete, getrennte Siegerehrungen, personalisierte Urkunde und Komplett-Reset.');
}


async function checkMarketControls(browser) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage(), tv = await context.newPage();
    await skipGuests(page);
    await skipGuests(page);
    const now = new Date('2026-12-31T21:00:00Z');
    await page.clock.install({ time: now });
    await tv.clock.install({ time: now });
    page.on('dialog', dialog => dialog.accept());
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
    await page.addInitScript(() => {
      if (location.hash !== '#boerse' || localStorage.getItem('pp.session.v3')) return;
      const session = { classic: { players: [{ id: 'p0', name: 'Lea', tone: 'gold' }] }, vag: {}, market: {} };
      const now = Date.now(), joined = now - 60 * 60000;
      session.vag.end = new Date(now + 2 * 3600000).toISOString();
      session.vag.missions = [
        { id: '1', name: 'Lea', items: [{ code: 'T5TX', d: 5 }] },
        { id: '2', name: 'Mara', items: [] }
      ];
      session.market.stocks = ['Lea', 'Mara'].map(name => ({
        id: name.toLowerCase(), name, joined, modes: ['vag']
      }));
      session.market.events = [
        { at: joined, type: 'code', agent: 'mara', code: 'MARA', pct: 1 },
        ...Array.from({ length: 5 }, (_, i) => ({
          at: joined + (i + 1) * 8 * 60000, type: 'code', agent: 'lea', code: 'LEA' + i, pct: 5
        })),
        { at: now - 1000, type: 'trade', agent: 'lea', trader: 'ABC-123', pct: 0.5,
          text: 'ABC-123 kauft Anteile von Lea' }
      ];
      session.market.nextNews = session.market.nextTrade = session.market.nextLive = now + 60000;
      localStorage.setItem('pp.settings', JSON.stringify({ vaganten: true, extras: true, marketAuto: true, liveAuto: true }));
      localStorage.setItem('pp.session.v3', JSON.stringify(session));
    });
    await page.goto(app + '?motion=0#boerse');
    await tv.goto(app + '?motion=0&tv=1#boerse');
    const ticker = view => view.locator('#marketTicker');
    await ticker(page).waitFor({ state: 'visible' });
    await ticker(tv).waitFor({ state: 'visible' });
    assert.match(await ticker(page).textContent(), /ABC-123 kauft Anteile von Lea/);

    await page.locator('#btnSettings').click();
    await page.locator('#settings [data-tab="modi"]').click();
    await page.locator('#settings [data-set="marketAuto"]').uncheck();
    await ticker(page).waitFor({ state: 'hidden' });
    await ticker(tv).waitFor({ state: 'hidden' });
    assert.equal(await ticker(tv).textContent(), '');
    await page.locator('#settings button[data-action="close-settings"]').click();
    const price = (view, id) => view.locator('#marketGrid [data-id="' + id + '"] .stock-price');
    const original = (await state()).market.events;
    assert.equal(await price(page, 'lea').textContent(), '25,50 €');
    await page.clock.fastForward(40 * 60000);
    await tv.clock.fastForward(40 * 60000);
    assert.deepEqual((await state()).market.events, original);
    assert.ok(!(await state()).market.live);
    assert.equal(await price(page, 'lea').textContent(), '25,50 €');
    assert.equal(await price(tv, 'lea').textContent(), '25,50 €');

    await page.reload();
    assert.ok(await ticker(page).isHidden());
    await page.evaluate(() => { Math.random = () => 0.1; });
    await page.locator('#marketCode').fill('T5TX');
    await page.locator('#marketCode').press('Enter');
    const redeemed = (await state()).market.events.slice(-1);
    assert.deepEqual(redeemed.map(e => [e.type, e.agent, e.pct]), [['code', 'lea', 8]]);
    assert.equal(await price(page, 'mara').textContent(), '1,00 €');
    await page.locator('[data-action="market-undo"]').click();
    assert.deepEqual((await state()).market.events, original);
    assert.equal(await price(page, 'mara').textContent(), '1,00 €');
    await page.locator('[data-action="live-duel"]').click();
    assert.equal((await state()).market.live.kind, 'duel');
    await page.evaluate(() => { location.hash = 'bingo'; });
    await page.locator('.view[data-view="bingo"].active').waitFor();
    assert.equal(await page.locator('#marketShortcut').textContent(), 'Duell · Zur Börse');
    await page.locator('#marketShortcut').click();
    await page.locator('.view[data-view="boerse"].active').waitFor();
    await page.locator('#marketArena .arena-badge').filter({ hasText: 'Blitz-Duell' }).waitFor();
    assert.equal(await page.locator('#marketShortcut').textContent(), 'Zurück zum Spiel');
    await page.locator('#marketShortcut').click();
    await page.locator('.view[data-view="bingo"].active').waitFor();
    assert.equal((await state()).market.live.kind, 'duel');
    await page.locator('#marketShortcut').click();
    await page.locator('.view[data-view="boerse"].active').waitFor();
    assert.equal(await page.locator('[data-action="duel-win"]').count(), 0);
    await page.locator('[data-action="duel-accept"]').click();
    const paused = await page.locator('#marketArena .arena-time').textContent();
    await page.clock.fastForward(4 * 60000);
    assert.equal(await page.locator('#marketArena .arena-time').textContent(), paused);
    assert.ok((await state()).market.live.acceptedAt);
    await page.locator('[data-action="duel-win"]').first().click();
    assert.equal((await state()).market.events.filter(e => e.type === 'duel' && e.outcome === 'win').length, 1);
    await page.locator('[data-action="market-undo"]').click();
    await page.locator('[data-action="live-duel"]').click();
    await page.locator('[data-action="duel-decline"]').click();
    assert.equal((await state()).market.events.filter(e => e.outcome === 'declined' && e.pct === 0).length, 2);
    assert.equal(await page.locator('.market-alert').count(), 0);
    assert.match(await page.locator('#marketNews').textContent(), /Niemand verliert etwas/);
    await page.locator('[data-action="live-duel"]').click();
    await page.clock.fastForward(4 * 60000);
    assert.equal((await state()).market.events.filter(e => e.outcome === 'timeout' && e.pct === 0).length, 2);
    console.log('PASS: Börsenautomatik, Händler-Laufband auf beiden Fenstern, stabile Kurse und Rückgängig.');
  } finally {
    await context.close();
  }
}


async function checkCustomGame(browser) {
  const page = await browser.newPage();
  await skipGuests(page);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
  const submit = id => page.locator('#' + id + ' button[type="submit"]').click();

  try {
    await page.goto(app + '?motion=0#menu');
    await page.getByRole('button', { name: 'Eigenes Spiel', exact: true }).click();
    await page.locator('#customName').fill('Durak');
    await page.locator('#customReward').fill('5');
    await submit('customSetup');
    await page.reload();
    assert.equal(await page.locator('#customTitle').textContent(), 'Durak');
    assert.equal((await state()).customGame.winner, null);
    await page.locator('#customWinner').fill('Paul');
    await submit('customResult');
    assert.match(await page.locator('#customOutcome').textContent(), /^Paul gewinnt/);
    await page.reload();
    assert.ok(await page.locator('#customResult').isHidden());
    assert.deepEqual((await state()).market.events.map(e => [e.type, e.agent, e.pct]), [['custom', 'paul', 5]]);
    await page.getByRole('button', { name: 'Buchung an der Börse ansehen' }).click();
    assert.equal(await page.locator('#marketGrid [data-id="paul"] .stock-price').textContent(), '5,00 €');
    await page.locator('[data-action="market-undo"]').click();
    assert.equal((await state()).market.events.length, 0);
    await page.getByRole('button', { name: 'Eigenes Spiel', exact: true }).click();
    await page.locator('#customPicks').getByRole('button', { name: 'Paul' }).click();
    assert.equal(await page.locator('#customWinner').inputValue(), 'Paul');
    await page.locator('#customWinner').fill('Susan');
    await submit('customResult');
    assert.deepEqual((await state()).market.events.map(e => [e.agent, e.pct]), [['susan', 5]]);

    await page.getByRole('button', { name: 'Neues Spiel', exact: true }).click();
    await page.locator('#customName').fill('Kniffel');
    await page.locator('#customReward').fill('3');
    await submit('customSetup');
    await page.locator('#customPicks').getByRole('button', { name: 'Susan' }).click();
    await submit('customResult');
    assert.deepEqual((await state()).market.events.map(e => [e.agent, e.pct]), [['susan', 5], ['susan', 3]]);
    await page.getByRole('button', { name: 'Buchung an der Börse ansehen' }).click();
    assert.equal(await page.locator('#marketGrid [data-id="susan"] .stock-price').textContent(), '8,00 €');
    assert.deepEqual(errors, []);
    console.log('PASS: Eigenes Spiel eröffnen, Gewinner buchen, Reload, Rückgängig und neue Runde.');
  } finally {
    await page.close();
  }
}


async function checkPreviewBingo(browser) {
  const page = await browser.newPage();
  await skipGuests(page);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
  const go = async route => {
    await page.evaluate(route => { location.hash = route; }, route);
    await page.locator('.view[data-view="' + route + '"].active').waitFor();
  };
  const button = action => page.locator('[data-action="' + action + '"]:visible');
  const redeem = async code => { await page.locator('#marketCode').fill(code); await button('market-code').click(); };
  const closePreview = () => page.locator('#printModal button.icon-btn[data-action="close-print"]').click();

  try {
    page.on('dialog', d => d.accept());
    await page.addInitScript(() => { window.print = () => { document.documentElement.dataset.printRequested = 'yes'; }; });
    await page.clock.install({ time: new Date('2026-12-31T20:00:00+01:00') });
    await page.goto(app + '?motion=0#bingo');
    await page.locator('#btnSettings').click();
    const mode = page.locator('[data-set="previewOnly"]');
    const verifyBingo = page.locator('[data-set="bingoVerify"]');
    assert.equal(await mode.isChecked(), false);
    assert.equal(await verifyBingo.isChecked(), false);
    await page.locator('#settings [data-tab="drucker"]').click();
    await mode.check();
    await page.locator('#settings button[data-action="close-settings"]').click();
    for (const name of ['Paul', 'Susan']) {
      await page.locator('#bingoName').fill(name);
      await button('bingo-add').click();
      const frame = page.frameLocator('#printFrame');
      await frame.locator('.title span').filter({ hasText: name }).waitFor();
      assert.equal(await frame.locator('.cell').count(), 25);
      assert.ok(await button('do-print').count() === 0);
      assert.equal(await page.locator('#secretPrintFrame').getAttribute('src'), null);
      await closePreview();
    }
    await page.reload();
    assert.ok(await page.locator('#previewBadge').isVisible());
    const approve = async name => {
      await go('bingo');
      await page.locator('.bingo-player').filter({ hasText: name }).getByRole('button', { name: 'Bingo prüfen' }).click();
      for (let i=0; i<5; i++) {
        assert.ok(await button('bingo-confirm').isDisabled());
        await page.locator('[data-action="bingo-mark"][data-i="' + i + '"]').click();
      }
      await button('bingo-confirm').click();
      await go('boerse');
    };
    const first = (await state()).bingo.players;
    await go('boerse');
    await redeem(first[0].code);
    assert.equal((await state()).market.events.at(-1).pct, 4);
    assert.equal((await state()).bingo.players[0].marked.length, 0);
    await redeem(first[0].code);
    assert.equal((await state()).market.events.length, 1);
    await page.locator('#btnSettings').click();
    await page.locator('#settings [data-tab="modi"]').click();
    await verifyBingo.check();
    await page.locator('#settings button[data-action="close-settings"]').click();
    await redeem(first[1].code);
    assert.equal((await state()).market.events.length, 1);
    await approve('Susan');
    await redeem(first[1].code);
    assert.equal((await state()).market.events.at(-1).pct, 3);
    await go('bingo');
    await button('bingo-reset').click();
    await page.clock.fastForward(6 * 60000);
    const second = (await state()).bingo.players;
    await approve('Paul');
    await redeem(second[0].code);
    await approve('Susan');
    await redeem(second[1].code);
    await button('market-undo').click();
    assert.deepEqual((await state()).bingo.players.map(p => p.place), [1, 0]);
    assert.equal((await state()).market.events.find(e => e.code === second[0].code).pct, 4);
    await go('templates');
    await page.locator('.tpl').filter({ has: page.getByRole('heading', { name: 'Börsen-Siegerurkunde', exact: true }) }).getByRole('button', { name: 'Vorschau' }).click();
    assert.equal(await page.frameLocator('#printFrame').locator('#points').textContent(), '127,40');
    await closePreview();
    await page.locator('#btnSettings').click();
    await page.locator('#settings [data-tab="drucker"]').click();
    await mode.uncheck();
    await page.locator('#settings button[data-action="close-settings"]').click();
    await go('bingo');
    await page.locator('#bingoName').fill('Mara');
    await button('bingo-add').click();
    await page.frameLocator('#secretPrintFrame').locator('html[data-print-requested=yes]').waitFor();
    assert.ok(await page.locator('#printModal').isHidden());
    console.log('PASS: Nur-Vorschau ohne Druckdialog, normaler Druckpfad, Vertrauensregel und optionale Bingo-Prüfung, aktuelle Ränge und Urkundenvorlage.');
  } finally {
    await page.close();
  }
}

/* Einstellungsseite: Bereiche, Abhängigkeiten, Strafen, Modi und Töne wirken wirklich. */
async function checkSettings(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  const page = await context.newPage();
  await skipGuests(page);
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.settings')));
  const rules = () => page.evaluate(() => ({ ...PP_ENGINE.RULES }));
  const row = key => page.locator(`#settings label:has([data-set="${key}"])`);
  const tab = async key => { await page.locator(`#settings [data-tab="${key}"]`).click(); await page.locator(`#settings [data-pane="${key}"]`).waitFor(); };
  /* Zählt, wie viele Töne die Web-Audio-Schnittstelle wirklich startet. */
  await context.addInitScript(() => {
    window.tones = 0; const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { window.tones++; return start.apply(this, a); };
  });
  const tones = async act => { const n = await page.evaluate(() => window.tones); await act(); return await page.evaluate(() => window.tones) - n; };
  try {
    await page.goto(app + '?motion=0#menu');
    assert.equal(await page.locator('.brand-mini .app-version').textContent(), require('node:fs').readFileSync(path.join(__dirname, '../WindowsHost/PartyPrint.Windows.csproj'), 'utf8').match(/<Version>(.*?)</)[1]);
    await page.locator('#btnSettings').click();
    for (const key of ['anzeige', 'sound', 'modi', 'drucker', 'abend']) { await tab(key); assert.equal(await page.locator('#settings [data-pane]:visible').count(), 1); }
    /* Anzeige */
    await tab('anzeige');
    await row('homeCount').click(); await row('homeLive').click();
    assert.equal(await page.locator('html.no-home-count.no-home-live').count(), 1);
    /* Töne: Gruppe aus = still, Hauptschalter aus = alles still, Probe geht trotzdem */
    await tab('sound');
    const nav = page.locator('#settings [data-tab="sound"]');
    assert.ok(await tones(() => nav.click()) > 0, 'Klick hörbar');
    await row('sndClick').click();
    assert.equal(await tones(() => nav.click()), 0);
    await row('sndAlarm').click();
    assert.equal(await tones(() => page.evaluate(() => PP_SOUND.play('gong'))), 0);
    assert.ok(await tones(() => page.locator('#settings [data-sound="gong"]').click()) > 0, 'Probe hörbar');
    await row('sndAlarm').click();
    assert.ok(await tones(() => page.evaluate(() => PP_SOUND.play('gong'))) > 0);
    await row('music').click();
    assert.equal(await page.evaluate(() => PP_SOUND.music), true);
    await row('sound').click();
    assert.equal(await page.evaluate(() => PP_SOUND.music), false);
    assert.equal(await tones(() => page.evaluate(() => ['cash', 'gong', 'tick', 'midnight'].forEach(x => PP_SOUND.play(x)))), 0);
    assert.ok(await page.locator('#settings [data-set="sndMidnight"]').isDisabled());
    await row('sound').click();
    /* Strafen: Standard, alle an, alle aus */
    await tab('modi');
    assert.deepEqual(await rules(), { riskLoss: true, duelLoss: true, auctionBlank: true, autoLoss: false });
    await page.locator('#penaltySeg [data-v="on"]').click();
    assert.ok(Object.values(await rules()).every(Boolean));
    await page.locator('#penaltySeg [data-v="off"]').click();
    assert.ok(Object.values(await rules()).every(v => !v));
    assert.equal((await settings()).vagWrong, false);
    assert.match(await page.locator('#penaltyState').textContent(), /Keine Strafen/);
    /* Abhängige Schalter */
    assert.ok(await page.locator('#settings [data-set="duelLoss"]').isDisabled());
    await row('extras').click();
    assert.ok(await page.locator('#settings [data-set="duelLoss"]').isEnabled());
    assert.ok(await page.locator('#settings [data-set="autoNews"]').isDisabled());
    await row('marketAuto').click();
    assert.ok(await page.locator('#settings [data-set="autoNews"]').isEnabled());
    await row('cooldown').click();
    assert.equal(await page.evaluate(() => PP_ENGINE.MARKET.cooldown), 0);
    /* Vaganten-Regeln landen im Setup und auf der Karte */
    await row('vaganten').click();
    await page.locator('#settings label:has([data-vag="risk"])').click();
    /* Modi ausblenden */
    await row('bingo').click(); await row('custom').click();
    await page.locator('#settings [data-action="close-settings"]').click();
    assert.equal(await page.locator('.bingo-only:visible, .custom-only:visible').count(), 0);
    await page.evaluate(() => { location.hash = 'bingo'; });
    await page.locator('.view[data-view="menu"].active').waitFor();
    await page.locator('.world-vag').click();
    await page.locator('.view[data-view="vag-setup"].active').waitFor();
    assert.ok(await page.locator('#vagRisk').isChecked());
    await page.reload();
    assert.equal((await settings()).bingo, false);
    /* Zurück auf Standard */
    await page.locator('#btnSettings').click(); await tab('abend');
    await page.locator('#settings [data-action="reset-settings"]').click();
    const after = await settings();
    assert.ok(after.bingo && after.custom && after.cooldown && after.sndClick && !after.extras && !after.vaganten && !after.music);
    assert.deepEqual(errors, []);
    console.log('PASS: Einstellungsseite mit fünf Bereichen, Töne, Strafen, Modi, Abhängigkeiten und Standardwerte.');
  } finally { await context.close(); }
}

/* Ruhiger Abend: Vaganten und Börsen-Extras sind aus, Classic, Bingo und Börse hängen trotzdem zusammen. */
async function checkOptional(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  const page = await context.newPage();
  await skipGuests(page);
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  await page.clock.install({ time: new Date('2026-12-31T20:00:00+01:00') });
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
  const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.settings')));
  const route = id => page.locator(`.view[data-view="${id}"].active`).waitFor();
  const go = async id => { await page.evaluate(v => { location.hash = v; }, id); await route(id); };
  const toggle = text => page.locator('.home-extras label', { hasText: text }).click();
  const redeem = async code => { await page.locator('#marketCode').fill(code); await page.locator('[data-action="market-code"]').click(); };
  try {
    await page.goto(app + '?motion=0#menu');
    await route('menu');
    /* Standard: aus und nirgends zu sehen */
    assert.equal((await settings()).vaganten, false);
    assert.equal((await settings()).extras, false);
    assert.equal(await page.locator('.vag-only:visible, .extras-only:visible').count(), 0);
    await page.evaluate(() => { location.hash = 'vag-setup'; });
    await page.waitForTimeout(100);
    await route('menu');
    /* Vaganten an, Missionen anlegen */
    await toggle('Vaganten');
    await page.locator('.world-vag').click();
    await route('vag-setup');
    for (const name of ['Mara', 'Niels']) { await page.locator('#agentName').fill(name); await page.locator('[data-action="add-vag-agent"]').click(); }
    await page.locator('[data-action="prepare-vag-start"]').click();
    await page.locator('[data-action="confirm-agent"]').click();
    const packs = (await state()).vag.missions, code = packs[0].items[0].code;
    /* Aus: Missionen bleiben gespeichert, Codes zählen nicht, die Börse hat kein Ende */
    await page.locator('#btnSettings').click();
    await page.locator('#settings [data-tab="modi"]').click();
    await page.locator('#settings label', { hasText: 'Vaganten mitspielen' }).click();
    await page.locator('#settings button[data-action="close-settings"]').click();
    await route('menu');
    assert.deepEqual((await state()).vag.missions, packs);
    await go('bingo');
    for (const name of ['Mara', 'Niels']) {
      await page.locator('#bingoName').fill(name); await page.locator('[data-action="bingo-add"]').click();
    }
    await go('boerse');
    assert.equal(await page.locator('#marketClock').textContent(), 'Börse geöffnet');
    for (const sel of ['#liveStart', '#caughtBtn', '#marketTicker', '#marketArena']) assert.ok(await page.locator(sel).isHidden(), sel);
    await redeem(code);
    assert.equal((await state()).market.events.length, 0);
    assert.match(await page.locator('body').textContent(), /Vaganten ist gerade ausgeschaltet/);
    /* Bingo -> Börse */
    await redeem((await state()).bingo.players[1].code);
    assert.deepEqual((await state()).market.events.map(e => [e.type, e.agent, e.pct]), [['bingo', 'niels', 4]]);
    /* Classic -> Börse */
    await go('classic');
    await page.getByRole('button', { name: 'Einstellungen für Pantomime' }).click(); await page.locator('#guideOptions').click();
    await route('classic-setup');
    while (await page.locator('[data-edit="player"]').count() > 3) await page.locator('[data-action="del-player"]').last().click();
    for (const [i, name] of ['Mara', 'Niels', 'Lea'].entries()) await page.locator('[data-edit="player"]').nth(i).fill(name);
    await page.locator('[data-action="start-classic"]').click();
    await route('classic-play');
    await page.locator('[data-action="draw-card"]').click();
    await page.locator('[data-action="timer-toggle"]:visible').click();
    await page.locator('[data-action="answer"][data-kind="ok"]').click(); await page.locator('#pickBar .pick-none').click();
    const scored = (await state()).market.events.filter(e => e.type === 'classic');
    assert.deepEqual(scored.map(e => [e.agent, e.pct]), [['mara', 1]]);
    /* Startseite zeigt denselben Stand */
    await go('menu');
    assert.match(await page.locator('#homeLive li').first().textContent(), /Niels.*4,00/);
    /* Nach 30 Minuten ist ohne Extras nichts von selbst passiert */
    await page.clock.runFor(30 * 60000);
    assert.equal((await state()).market.events.length, 2);
    /* Extras an: Duell und Auktion sind da, auch nach Neuladen */
    await toggle('Börsen-Extras');
    await page.reload();
    await go('boerse');
    assert.ok(await page.locator('#liveStart').isVisible());
    await page.locator('[data-action="live-duel"]').click();
    await page.locator('#marketArena.duel').waitFor();
    await page.locator('[data-action="duel-accept"]').click();
    await page.locator('[data-action="duel-win"]').first().click();
    assert.ok((await state()).market.events.some(e => e.type === 'duel'));
    /* Vaganten wieder an: gleiche Missionen, Code zählt */
    await go('menu'); await toggle('Vaganten'); await go('boerse');
    assert.match(await page.locator('#marketClock').textContent(), /Börsenschluss in/);
    await redeem(code);
    assert.ok((await state()).market.events.some(e => e.code === code));
    /* Feuerwerk-Fläche schläft, wenn nichts fliegt */
    assert.equal(await page.locator('#fx').evaluate(el => el.style.display), 'none');
    assert.deepEqual(errors, []);
    console.log('PASS: Vaganten und Börsen-Extras zuschaltbar, Classic und Bingo buchen an der Börse, ausgeschaltet passiert nichts von selbst.');
  } finally { await context.close(); }
}

/* Wer spielt mit? Fragt beim leeren Start einmal nach allen Namen und trägt sie überall ein. */
async function checkGuests(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  try {
    const page = await context.newPage(), errors = [], shot = async n => process.env.PARTYPRINT_SHOTS && page.screenshot({ path: path.join(process.env.PARTYPRINT_SHOTS, n + '.png') });
    page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')));
    const click = a => page.locator(`[data-action="${a}"]:visible`).first().click();
    const isOpen = () => page.locator('#guests.open').count();
    await page.clock.install({ time: new Date('2026-12-31T19:00:00+01:00') });
    await page.goto(app + '?motion=0#menu');
    await page.locator('#guests.open').waitFor();
    assert.ok(await page.locator('#guestSave').isDisabled());
    const field = page.locator('#guestName');
    for (const n of names) { await field.fill(n); await field.press('Enter'); }
    await field.fill('mara'); await field.press('Enter'); assert.equal(await page.locator('#guestList li b').count(), 5, 'kein Name doppelt');
    await field.fill('Ben, Lisa'); await field.press('Enter'); assert.equal(await page.locator('#guestList li b').count(), 7);
    await page.locator('[data-action="guest-del"]').last().click(); await shot('guests');
    await click('guests-save');
    const all = [...names, 'Ben']; let s = await state();
    assert.deepEqual(s.guests, all); assert.deepEqual(s.classic.players.map(p => p.name), all); assert.deepEqual(s.vag.roster, all);
    assert.deepEqual(s.classic.teams.flatMap(t => t.members).sort(), [...all].sort()); assert.deepEqual(s.market.stocks.map(x => x.name), all);
    await shot('guests-home');
    await page.reload(); await page.waitForTimeout(300); assert.equal(await isOpen(), 0, 'fragt nicht noch einmal');
    /* Später ändern: Ben geht, Eva kommt */
    await click('guests-open'); await page.locator('[data-action="guest-del"]').last().click(); await field.fill('Eva'); await click('guests-save');
    s = await state(); assert.deepEqual(s.guests, [...names, 'Eva']); assert.deepEqual(s.market.stocks.map(x => x.name), [...names, 'Eva']);
    /* Bingo: alle Karten in einem Druck, danach ist der Knopf weg */
    await page.locator('.home-extras label', { hasText: 'Vaganten' }).click();
    await page.evaluate(() => { const v = JSON.parse(localStorage.getItem('pp.settings') || '{}'); localStorage.setItem('pp.settings', JSON.stringify({ ...v, previewOnly: true })); });
    await page.goto(app + '?motion=0#bingo'); await page.reload();
    await shot('guests-bingo'); await click('bingo-all');
    s = await state(); assert.deepEqual(s.bingo.players.map(p => p.name), [...names, 'Eva']); assert.equal(new Set(s.bingo.players.map(p => p.code)).size, 6);
    const frame = page.frameLocator('#printModal iframe'); assert.equal(await frame.locator('.label').count(), 6);
    for (const p of s.bingo.players) assert.ok((await frame.locator('.label', { hasText: p.code }).textContent()).includes(p.name));
    await page.keyboard.press('Escape'); assert.ok(await page.locator('#bingoAll').isHidden());
    /* Vaganten: Liste steht, Start ist frei */
    await page.evaluate(() => { location.hash = 'vag-setup'; }); await page.locator('#vagNames > summary').click(); await page.locator('#agentList .agent-roster-row').first().waitFor();
    assert.equal(await page.locator('#agentList .agent-roster-row').count(), 6); assert.ok(await page.locator('[data-action="prepare-vag-start"]').isEnabled()); await shot('guests-vag');
    /* Laufende Spiele behalten ihre Liste */
    await click('prepare-vag-start'); await click('confirm-agent'); const packs = (await state()).vag.missions.map(p => p.name);
    await page.evaluate(() => { location.hash = 'menu'; }); await click('guests-open'); await field.fill('Zoe'); await click('guests-save');
    s = await state(); assert.deepEqual(s.vag.missions.map(p => p.name), packs); assert.equal(s.guests.length, 7);
    /* Zurücksetzen: fragt wieder, „Später“ merkt sich das */
    await click('open-settings'); await page.locator('#settings [data-tab="abend"]').click(); await click('reset-app');
    await page.locator('#guests.open').waitFor(); assert.equal(await page.locator('#guestList li b').count(), 0);
    await click('guests-later'); await page.reload(); await page.waitForTimeout(300); assert.equal(await isOpen(), 0);
    s = await state(); assert.deepEqual(s.guests, []); assert.equal(s.market.stocks.length, 0);
    /* Der Fernseher fragt nie */
    const tv = await context.newPage(); await tv.goto(app + '?tv=1#boerse'); await tv.waitForTimeout(300); assert.equal(await tv.locator('#guests.open').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS: Namensabfrage beim Start und nach dem Zurücksetzen, Namen in Classic, Teams, Vaganten, Bingo und Börse, alle Bingokarten in einem Druck.');
  } finally { await context.close(); }
}

/* Der einfache Weg: alles Seltene bleibt zugeklappt, der große Knopf führt durch den Abend. */
async function checkSimple(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  try {
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.clock.install({ time: new Date('2026-12-31T20:00:00+01:00') });
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3'))), settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.settings')));
    const click = a => page.locator(`[data-action="${a}"]:visible`).first().click(), seen = s => page.locator(s).isVisible();
    const go = async v => { await page.evaluate(x => { location.hash = x; }, v); await page.locator(`.view[data-view="${v}"].active`).waitFor(); };
    const fits = v => page.evaluate(x => { const el = document.querySelector(`.view[data-view="${x}"]`); return el.scrollHeight <= el.clientHeight + 1; }, v);
    await page.addInitScript(() => { if (!localStorage.getItem('pp.settings')) localStorage.setItem('pp.settings', JSON.stringify({ previewOnly: true })); });
    await page.goto(app + '?motion=0#menu');
    /* Getippte Namen zählen ohne Enter */
    await page.locator('#guestName').fill('Mara'); assert.ok(await page.locator('#guestSave').isDisabled());
    await page.locator('#guestName').fill('Mara, mara'); assert.ok(await page.locator('#guestSave').isDisabled(), 'derselbe Name zählt nur einmal');
    await page.locator('#guestName').fill('Mara, Niels, Tim, Eva, Ben'); assert.match(await page.locator('#guestSaveText').textContent(), /5 Spielern/);
    await click('guests-save'); assert.equal((await state()).guests.length, 5);
    /* Vorlagen */
    const preset = async v => { await click('open-settings'); await page.locator('#settings [data-tab="modi"]').click(); assert.equal(await page.locator('#settings [data-set="autoNews"]').isVisible(), false);
      await page.locator(`[data-action="preset"][data-v="${v}"]`).click(); assert.equal(await page.locator('#presetRow [aria-pressed="true"]').getAttribute('data-v'), v); await page.locator('button[data-action="close-settings"]').first().click(); return settings(); };
    let st = await preset('normal'); assert.ok(st.extras && !st.vaganten && !st.marketAuto);
    const penalties = s => [s.vagWrong, s.riskLoss, s.duelLoss, s.auctionBlank, s.autoLoss].join(), before = penalties(st);
    st = await preset('voll'); assert.ok(st.extras && st.vaganten && st.marketAuto); assert.equal(penalties(st), before, 'Strafen bleiben');
    st = await preset('ruhig'); assert.ok(!st.extras && !st.vaganten && !st.marketAuto && st.bingo && st.classicMarket);
    await preset('voll');
    /* Classic: überraschen, Anleitung mit Einstellungen, Zug mit einem großen Knopf */
    await go('classic'); assert.equal(await page.locator('.game-choice .icon-btn').count(), 15);
    await click('surprise'); await page.locator('.view[data-view="classic-setup"].active').waitFor(); assert.ok(!['random'].includes((await state()).classic.gameId));
    await go('classic'); await page.getByRole('button', { name: 'Einstellungen für Pantomime' }).click(); await click('guide-options');
    await page.locator('#classicSeconds').waitFor(); assert.ok(await page.locator('#classicSeconds').evaluate(el => el === document.activeElement));
    await go('classic'); await page.locator('.tile[data-id="erklaer"]').click(); await page.locator('.view[data-view="classic-setup"].active').waitFor();
    assert.equal(await seen('[data-edit="player"] >> nth=0'), false); assert.equal(await seen('#classicSeconds'), false);
    assert.deepEqual(await page.locator('#classicNamesSum i').allTextContents(), ['Mara', 'Niels', 'Tim', 'Eva', 'Ben']); assert.ok(await fits('classic-setup'));
    await page.locator('#classicNames > summary').click(); await page.locator('[data-edit="player"]').first().waitFor(); await page.locator('#classicNames > summary').click();
    await click('start-classic'); await page.locator('.view[data-view="classic-play"].active').waitFor(); assert.ok(await fits('classic-play'), 'Zug ohne Scrollen');
    const phase = () => page.locator('#playBar').getAttribute('data-phase'), box = s => page.locator(s).boundingBox();
    assert.equal(await phase(), 'draw'); const drawBox = await box('[data-action="draw-card"]');
    await click('draw-card'); await page.locator('#printModal [data-action="close-print"]').last().click(); assert.equal(await phase(), 'start');
    const startBox = await box('#btnStart'); assert.ok(Math.abs(startBox.x - drawBox.x) < 2 && Math.abs(startBox.y - drawBox.y) < 2, 'gleiche Stelle');
    await page.locator('#btnStart').dblclick(); assert.equal(await phase(), 'answer'); assert.equal((await state()).classic.turnIdx, 0, 'Doppelklick wertet nicht');
    await page.clock.runFor(1500);
    await click('timer-toggle'); assert.equal(await page.locator('#btnTimer').textContent(), 'Weiter'); await click('timer-toggle');
    await click('reprint-card'); await page.locator('#printModal.open').waitFor(); await page.locator('#printModal [data-action="close-print"]').last().click();
    await page.locator('[data-kind="ok"]').dblclick(); assert.equal(await phase(), 'pick', 'Doppelklick wählt niemanden'); assert.ok(await fits('classic-play')); await page.locator('#pickBar .pick-none').click(); assert.equal(await phase(), 'draw'); let s = await state(); assert.equal(s.classic.turnIdx, 1); assert.equal(s.classic.scores.p0, 1);
    /* Ohne Zeitlimit entfällt der Schritt „Zeit starten“ */
    await page.evaluate(() => { const k = 'pp.session.v3', x = JSON.parse(localStorage.getItem(k)); x.classic.untimed = true; localStorage.setItem(k, JSON.stringify(x)); });
    await page.reload(); await page.locator('#playBar').waitFor(); await click('draw-card'); await page.locator('#printModal [data-action="close-print"]').last().click(); assert.equal(await phase(), 'answer'); await click('end-turn');
    /* Vaganten: ein Knopf */
    await go('vag-setup'); assert.equal(await seen('#agentName'), false); assert.equal(await seen('#vagMissionCount'), false); assert.ok(await page.locator('#btnDash').isHidden());
    await click('prepare-vag-start'); await click('confirm-agent'); s = await state(); assert.equal(s.vag.missions.length, 5); assert.ok(s.vag.missions.every(p => p.items.length === 10)); assert.ok(await page.locator('#btnDash').isVisible());
    /* Bingo: ein Knopf */
    await go('bingo'); assert.equal(await seen('#bingoName'), false); await click('bingo-all'); await page.keyboard.press('Escape'); assert.equal((await state()).bingo.players.length, 5);
    await page.locator('#bingoSingle > summary').click(); await page.locator('#bingoName').fill('Zoe'); await click('bingo-add'); await page.keyboard.press('Escape'); assert.equal((await state()).bingo.players.length, 6);
    /* Börse: Seltenes unter „Mehr“, vor Mitternacht vorne */
    await go('boerse'); for (const a of ['live-duel', 'live-auction', 'oracle-open', 'market-ceremony', 'merge-open']) assert.equal(await seen(`[data-action="${a}"]`), false, a);
    assert.ok(await seen('#marketCode') && await seen('[data-action="market-tv"]') && await seen('#caughtBtn') && await seen('[data-action="market-undo"]'));
    await page.locator('#marketMore > summary').click(); for (const a of ['live-duel', 'live-auction', 'oracle-open', 'market-ceremony', 'merge-open']) assert.ok(await seen(`[data-action="${a}"]`), a);
    await page.locator('#marketMore > summary').click();
    await page.clock.setFixedTime(new Date('2026-12-31T23:40:00+01:00')); await page.clock.runFor(3000);
    await page.locator('.market-buttons [data-action="oracle-open"]').waitFor(); assert.ok(await seen('.market-buttons [data-action="market-ceremony"]'));
    assert.deepEqual(errors, []);
    console.log('PASS: Einfacher Weg: Namen, Vorlagen, Classic-Zug ohne Scrollen mit einem großen Knopf, Vaganten und Bingo mit einem Knopf, Börse mit „Mehr“.');
  } finally { await context.close(); }
}

async function checkRaffle(browser) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  try {
    const page = await context.newPage(), errors = [], shot = n => process.env.PARTYPRINT_SHOTS && page.screenshot({ path: `${process.env.PARTYPRINT_SHOTS}/${n}.png` });
    page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.clock.install({ time: new Date('2026-12-31T20:00:00+01:00') });
    const market = () => page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')).market), click = a => page.locator(`[data-action="${a}"]:visible`).first().click();
    /* Die Uhr springt vor, statt jede Sekunde einzeln abzuspielen. */
    const jump = async ms => { await page.clock.fastForward(ms); await page.clock.runFor(2500); };
    const chip = n => page.locator('.raffle-chip', { hasText: n }), go = async v => { await page.evaluate(x => { location.hash = x; }, v); await page.locator(`.view[data-view="${v}"].active`).waitFor(); };
    const start = async () => { if (!await page.locator('[data-action="live-raffle"]').isVisible()) await page.locator('#marketMore > summary').click(); await click('live-raffle'); await page.locator('.market-arena.raffle').waitFor(); };
    await page.addInitScript(() => { if (!localStorage.getItem('pp.settings')) localStorage.setItem('pp.settings', JSON.stringify({ previewOnly: true })); });
    await page.goto(app + '?motion=0#menu'); await page.locator('#guestName').fill('Mara, Niels, Tim, Eva, Ben, Paul'); await click('guests-save'); assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('pp.settings')))).raffle, false, 'ab Werk aus');
    await page.locator('.view[data-view="menu"] [data-set="raffle"]').click(); await go('boerse');
    await page.evaluate(() => { const k = 'pp.session.v3', s = JSON.parse(localStorage.getItem(k)), at = Date.now(); s.market.stocks.forEach(x => { x.joined = at - 1000; }); s.market.events.push({ at, type: 'classic', agent: 'mara', pct: 10, text: 'Start' }, { at, type: 'classic', agent: 'niels', pct: 2, text: 'Start' }); localStorage.setItem(k, JSON.stringify(s)); window.onbeforeunload = null; Storage.prototype.setItem = () => {}; });
    await page.reload(); await page.locator('.view[data-view="boerse"].active').waitFor(); assert.equal((await market()).events.length, 2);
    /* Lose per Tipp, Chancen, Freilos, Reload mitten im Verkauf */
    await start(); assert.ok(await page.locator('[data-action="raffle-draw"]').isDisabled());
    for (let i = 0; i < 3; i++) await chip('Mara').click(); await chip('Niels').click(); await chip('Tim').click();
    assert.match(await chip('Mara').textContent(), /3 Lose · 60 %/); assert.match(await chip('Niels').textContent(), /1 Los · 20 %/); assert.match(await chip('Tim').textContent(), /Freilos · 20 %/);
    assert.equal((await market()).events.length, 2, 'vor der Ziehung wird nichts gebucht'); await page.reload(); await page.locator('.raffle-chip.on').first().waitFor(); assert.equal(await page.locator('.raffle-chip.on').count(), 3); await shot('verkauf');
    const tv = await context.newPage(); tv.on('pageerror', e => errors.push('TV ' + e.message)); await tv.setViewportSize({ width: 1920, height: 1080 }); await tv.goto(app + '?tv=1&motion=0#boerse'); await tv.locator('.raffle-chip').first().waitFor();
    assert.equal(await tv.locator('button.raffle-chip:visible, [data-action="raffle-draw"]:visible').count(), 0, 'Fernseher zeigt nur an'); if (process.env.PARTYPRINT_SHOTS) await tv.screenshot({ path: process.env.PARTYPRINT_SHOTS + '/tv.png' }); await tv.close();
    /* Ziehung */
    await click('raffle-draw'); await page.locator('#raffleName').waitFor(); await shot('ziehung'); assert.equal((await market()).events.length, 2);
    await page.clock.runFor(6000); await page.locator('.market-alert').waitFor(); await shot('ergebnis');
    let m = await market(), ev = m.events.filter(e => e.type === 'raffle'), win = ev.find(e => e.lead); assert.equal(m.live, null); assert.equal(ev.length, 3);
    for (const e of ev) assert.equal(e.pct, (e === win ? win.value : 0) - { mara: 3, niels: 1, tim: 0 }[e.agent]);
    assert.equal(await page.locator('#marketKind').textContent(), 'Tombola'); assert.match(await page.locator('#marketNews').textContent(), /wird gezogen/);
    await click('market-undo'); assert.equal((await market()).events.length, 2, 'Rücknahme nimmt alle Buchungen zurück');
    /* Abbruch und zu wenige Teilnehmer kosten nichts */
    await start(); await chip('Mara').click(); await chip('Niels').click(); await click('live-cancel'); m = await market(); assert.equal(m.live, null); assert.equal(m.events.length, 2);
    await start(); await chip('Mara').click(); await jump(10 * 60000); m = await market(); assert.equal(m.live, null); assert.equal(m.events.length, 2);
    /* Von selbst, auch in einer anderen Ansicht, und am Ende des Verkaufs zieht die App */
    await go('classic'); for (let i = 0; i < 45 && !(await market()).live; i++) await jump(60000); assert.equal((await market()).live?.kind, 'raffle'); assert.match(await page.locator('#marketShortcut').textContent(), /Tombola/);
    await go('boerse'); await chip('Mara').click(); await chip('Niels').click(); await go('classic'); await jump(10 * 60000); await page.clock.runFor(6000); m = await market(); assert.equal(m.live, null); assert.equal(m.events.length, 4);
    /* Ausschalten beendet die Tombola, ohne dass jemand zahlt */
    await go('boerse'); await start(); await chip('Mara').click(); await click('open-settings'); await page.locator('#settings [data-tab="modi"]').click(); await page.locator('#modiMore > summary').click(); await shot('einstellungen');
    await page.locator('#settings [data-set="raffle"]').click(); assert.ok(await page.locator('#settings [data-set="raffleAuto"]').isDisabled()); await page.locator('button[data-action="close-settings"]').first().click(); await page.clock.runFor(2000);
    m = await market(); assert.equal(m.live, null); assert.equal(m.events.length, 4); assert.equal(await page.locator('[data-action="live-raffle"]').isVisible(), false); await jump(60 * 60000); assert.equal((await market()).live, null);
    assert.deepEqual(errors, []);
    console.log('PASS: Tombola: Lose per Tipp, Chancen, Freilos, Ziehung, Rücknahme, Abbruch, Automatik, Fernseher und Abschalten.');
  } finally { await context.close(); }
}

/* Classic: Wer druckt für wen, Punkte für alle, Zufallschaos mit Ansage, Teams und Schalter. */
async function checkTogether(browser, teams = false) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Europe/Berlin' });
  try {
    const page = await context.newPage(), errors = [], names = ['Nils', 'Paul', 'Mara', 'Eva'], shots = process.env.PARTYPRINT_SHOTS;
    page.setDefaultTimeout(8000); page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    const state = async () => (await page.evaluate(() => JSON.parse(localStorage.getItem('pp.session.v3')))), click = a => page.locator('[data-action="' + a + '"]:visible').first().click();
    const phase = () => page.locator('#playBar').getAttribute('data-phase'), call = () => page.locator('#playCall').innerText(), shot = n => shots && page.screenshot({ path: shots + '/' + n + '.png' });
    const go = async v => { await page.evaluate(x => { location.hash = x; }, v); await page.locator('.view[data-view="' + v + '"].active').waitFor(); };
    const start = async id => { await go('classic'); await page.locator('.tile[data-id="' + id + '"]').click(); if (teams) await page.locator('[data-action="mode"]:visible').nth(1).click(); await click('start-classic'); await page.locator('.view[data-view="classic-play"].active').waitFor(); };
    const draw = async () => { await click('draw-card'); await page.locator('#printModal.open').waitFor(); await page.locator('#printModal [data-action="close-print"]').last().click(); await page.locator('#printModal.open').waitFor({ state: 'hidden' }); assert.equal(await phase(), 'start'); await page.locator('#btnStart').click(); };
    const say = kind => page.locator('[data-action="answer"][data-kind="' + kind + '"]').click(), chips = () => page.locator('#pickBar button').allTextContents(), pick = n => page.locator('#pickBar button', { hasText: n }).click();
    await page.addInitScript(() => { if (!localStorage.getItem('pp.settings')) localStorage.setItem('pp.settings', JSON.stringify({ previewOnly: true })); });
    await page.goto(app + '?motion=0#menu'); await page.locator('#guestName').fill(names.join(', ')); await page.locator('#guestSave').click();
    /* Teams: kein Zwischenschritt */
    if (teams) { await start('panto'); await draw(); await say('ok'); assert.equal(await phase(), 'draw'); assert.deepEqual(errors, []); return; }
    /* Ratespiel: Erklärer und Erratende bekommen je einen Punkt, gemeinsam zurücknehmbar */
    await start('panto'); assert.match(await call(), /Nils druckt selbst[\s\S]*schauen weg/); await draw(); await say('ok');
    assert.equal(await phase(), 'pick'); assert.deepEqual(await chips(), ['Paul', 'Mara', 'Eva', 'Weiß nicht']); await shot('pick');
    await page.reload(); await page.locator('#pickBar button').first().waitFor(); await pick('Mara');
    let c = (await state()).classic; assert.deepEqual(c.scores, { p0: 1, p2: 1 }); assert.equal(c.turnIdx, 1); assert.equal(c.pick, null);
    await go('boerse'); await click('market-undo'); const s = await state(); assert.deepEqual(s.classic.scores, { p0: 0, p2: 0 }); assert.equal(s.market.events.filter(e => e.type === 'classic').length, 0);
    /* Fragespiele: Die nächste Person druckt. Bei „Falsch“ dürfen alle außer ihr ran */
    for (const id of ['quiz', 'merkduell', 'rueckwaerts']) {
      await start(id); assert.match(await call(), /Paul druckt für Nils[\s\S]*Nils schaut weg/); if (id === 'quiz') await shot('draw'); await draw(); assert.match(await call(), /Paul liest vor/); await say('bad');
      assert.deepEqual(await chips(), ['Mara', 'Eva', 'Niemand']); await pick('Eva'); c = (await state()).classic; assert.deepEqual(c.scores, { p3: 1 }); assert.match(await call(), /Mara druckt für Paul/);
      await draw(); await say('bad'); await pick('Niemand'); assert.deepEqual((await state()).classic.scores, { p3: 1 });
      await draw(); await say('ok'); assert.equal(await phase(), 'draw'); assert.equal((await state()).classic.scores.p2, 1); assert.match(await call(), /Nils druckt für Eva/);
    }
    for (const id of ['challenge', 'reim', 'drei']) { await start(id); assert.match(await call(), /Nils druckt selbst[\s\S]*alle hören/); await draw(); await say('bad'); assert.deepEqual(await chips(), ['Paul', 'Mara', 'Eva', 'Niemand']); await pick('Paul'); }
    /* Zufallschaos: Spiel und Druckperson stehen vor dem Drucken fest, auch nach Neuladen */
    await go('classic'); await page.locator('.tile[data-id="random"]').click(); await page.locator('.view[data-view="classic-play"].active').waitFor(); await shot('chaos'); const secret = ['quiz', 'merkduell', 'rueckwaerts', 'werbin'], met = new Set();
    for (let i = 0; i < 11; i++) {
      const before = (await state()).classic, me = names[i % 4], next = names[(i + 1) % 4]; if (i === 2) { await page.reload(); await page.locator('#playCall b').waitFor(); assert.equal((await state()).classic.upcoming, before.upcoming); }
      assert.ok((await call()).startsWith(secret.includes(before.upcoming) ? next + ' druckt für ' + me : me + ' druckt selbst')); met.add(before.upcoming);
      await click('draw-card'); assert.equal((await state()).classic.card.gameId, before.upcoming); await page.locator('#printModal.open').waitFor(); await page.locator('#printModal [data-action="close-print"]').last().click(); await page.locator('#printModal.open').waitFor({ state: 'hidden' });
      await say('skip');
    }
    assert.ok(met.size >= 4);
    /* Ausgeschaltet: kein Zwischenschritt */
    await page.evaluate(() => { const x = JSON.parse(localStorage.getItem('pp.settings')); x.classicJoin = false; localStorage.setItem('pp.settings', JSON.stringify(x)); }); await page.reload();
    await start('quiz'); await draw(); await say('bad'); assert.equal(await phase(), 'draw'); assert.equal((await state()).classic.turnIdx, 1);
    assert.deepEqual(errors, []); await checkTogether(browser, true);
    console.log('PASS: Classic gemeinsam: Wer druckt für wen, Punkte fürs Erraten und Übernehmen, Zufallschaos mit Ansage, Teams, Schalter.');
  } finally { await context.close(); }
}
/* PARTYPRINT_ONLY=night|bingo|custom|market|optional|settings|guests|simple|raffle|together startet nur einen Teil, damit die Teile gleichzeitig laufen können. */
const PARTS = { bingo: checkPreviewBingo, custom: checkCustomGame, market: checkMarketControls, optional: checkOptional, settings: checkSettings, guests: checkGuests, simple: checkSimple, raffle: checkRaffle, together: checkTogether, night: checkNight };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM, headless: true });
  try {
    const only = process.env.PARTYPRINT_ONLY;
    if (only && !PARTS[only]) throw new Error('Unbekannter Testteil: ' + only);
    for (const [name, check] of Object.entries(PARTS)) {
      if (only ? only !== name : process.env.PARTYPRINT_MARKET_ONLY === '1' && name === 'night') continue;
      await check(browser);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
