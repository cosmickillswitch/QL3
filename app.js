/* Boot: load saved data, build the tab bar, pick up any running session and draw the first view. */
'use strict';
(() => {
  Q.load();
  // Rooms were renamed when the house got more rooms: carry old plans, sessions and posts across.
  const fix = o => { if (!o || !o.place) return; if (o.place === 'home' && o.act === 'sleep') { o.place = 'bedroom'; return; } const was = o.place; o.place = Q.P.ALIAS[o.place] || o.place; if (!Q.P.PLACES[o.place]) { o.place = ''; return; } const aa = Q.P.ACT_ALIAS[o.place] || {}; if (o.act && aa[o.act]) o.act = aa[o.act]; if (was === 'home' && o.act === 'sleep') o.place = 'bedroom'; if (o.act && !Q.P.PLACES[o.place].acts[o.act]) o.act = Object.keys(Q.P.PLACES[o.place].acts)[0]; };
  [...Q.S.tasks, ...Q.S.sessions, ...(Q.S.thoughts || [])].forEach(fix); fix(Q.S.focus);
  Q.applyTheme();
  Q.fit();
  let tab = 'home'; try { tab = localStorage.getItem('questlog.tab') || 'home'; } catch (e) { }
  Q.go(tab);
  if (Q.S.medRun) Q.openMed();
  else if (Q.S.focus) Q.openFocus();
  else if (Q.S.active && tab === 'train') Q.openWorkout();
  if (Q.firstRun) setTimeout(() => {
    Q.sheet(`<div class="levelup"><h2>Welcome to Questlog</h2>
      <p>Your planner, diary, food log and training log, with a little adventurer who levels up as you do, in 8-bit or anime.</p>
      <div class="stack" style="text-align:left;gap:8px;margin:6px 0">
        <div class="row nowrap"><span style="font-size:22px">👕</span><span>Make the avatar look like you, then flip between 8-bit and anime.</span></div>
        <div class="row nowrap"><span style="font-size:22px">📚</span><span>Send them to the library, gym or studio for a timed focus session.</span></div>
        <div class="row nowrap"><span style="font-size:22px">✦</span><span>Earn XP and unlock stars in your skill constellations.</span></div></div>
      <p class="small">A sample day is already in the planner. Edit or delete anything.</p>
      <div class="row end"><button class="btn" data-a="closeSheet">Look around</button><button class="btn primary" data-a="welcomeAvatar">Create my avatar</button></div></div>`, { cls: 'center' });
    Q.saveNow();
  }, 300);
  Q.A.welcomeAvatar = () => { Q.closeSheet(); Q.A.wardrobe(); };
  // Keep "today" fresh: redraw the home and plan tabs every minute, and when the app comes back into view.
  let lastDay = Q.today();
  const refresh = () => {
    if (Q._drag || Q.stack.length || document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (Q.today() !== lastDay) { lastDay = Q.today(); Q.planDate = null; Q.foodDate = null; }
    Q.applyTheme(); if (Q.tab === 'home' || Q.tab === 'plan') Q.render();
  };
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
})();
