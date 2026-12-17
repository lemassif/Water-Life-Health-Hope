/* GWC public site: shared header, footer, data helpers. Author: Rick Sebastian. */
(function(){
const C = window.GWC_CONFIG || {};
const page = document.body.dataset.page || '';

/* ---------- Header and footer ---------- */
const NAV = [
  ['index.html','Home','home'],
  ['findings.html','Findings','findings'],
  ['communities.html','Communities','communities'],
  ['updates.html','Updates','updates'],
  ['about.html','About','about'],
  ['get-involved.html','Get involved','involved']
];
function header(){
  const h = document.createElement('div');
  const sample = usingSample();
  h.innerHTML =
    '<a class="skip" href="#main">Skip to content</a>' +
    (sample ? '<div class="sample-bar">Sample data. The numbers on this site are made up to show how it works. Real results appear once field data is loaded.</div>' : '') +
    '<header class="site-head"><div class="wrap">' +
      '<a class="logo" href="index.html"><img src="assets/icon.svg" alt="">' +
        '<span>' + esc(C.short_name || 'GWC') + '<small>' + esc(C.tagline || '') + '</small></span></a>' +
      '<button class="menu-btn" aria-expanded="false" aria-controls="siteNav">Menu</button>' +
      '<nav class="nav" id="siteNav" aria-label="Main">' +
        NAV.map(([href,label,key]) => '<a href="'+href+'"'+(key===page?' aria-current="page"':'')+'>'+label+'</a>').join('') +
        '<a class="cta" href="'+esc(C.field_app_url || '#')+'">Field app</a>' +
      '</nav>' +
    '</div></header>';
  document.body.prepend(h);
  const btn = h.querySelector('.menu-btn'), nav = h.querySelector('.nav');
  btn.onclick = () => { const open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', open); };
}
function footer(){
  const f = document.createElement('footer');
  f.className = 'site-foot';
  f.innerHTML = '<div class="wrap"><div class="foot-grid">' +
    '<div><h4>' + esc(C.full_name || 'GWC') + '</h4><p style="margin:0;max-width:380px">' + esc(C.mission || '') + '</p></div>' +
    '<div><h4>Explore</h4><ul>' +
      '<li><a href="findings.html">Findings</a></li><li><a href="communities.html">Communities</a></li>' +
      '<li><a href="updates.html">Field updates</a></li><li><a href="about.html#faq">Questions</a></li></ul></div>' +
    '<div><h4>Take part</h4><ul>' +
      '<li><a href="get-involved.html">Volunteer or partner</a></li>' +
      '<li><a href="get-involved.html#signup">Get updates by email</a></li>' +
      '<li><a href="' + esc(C.field_app_url || '#') + '">Open the field app</a></li></ul></div>' +
    '</div><div class="foot-bottom">&copy; ' + new Date().getFullYear() + ' ' + esc(C.full_name || 'GWC') +
    '. This site shows community totals only. No household names, phone numbers, or locations are published.</div></div>';
  document.body.appendChild(f);
}

/* ---------- Helpers ---------- */
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function usingSample(){
  return C.data_source !== 'live' || !(window.GWC_ASSESSMENTS || []).length;
}
/* Keep only finished interviews where the person agreed to take part. */
function clean(list){
  return (list || []).filter(r => r && r.data && r.status !== 'draft' && r.data.consent === 'Yes');
}
function records(){
  return clean(usingSample() ? window.GWC_SAMPLE : window.GWC_ASSESSMENTS);
}
const srcs = d => Array.isArray(d.primary_source) ? d.primary_source : (d.primary_source ? [d.primary_source] : []);
const mainSrc = d => srcs(d)[0];
const num = v => typeof v === 'number' && isFinite(v) ? v : null;
function median(arr){
  const a = arr.filter(v => v != null).sort((x,y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m-1] + a[m]) / 2;
}
/* Share of households where pred is true, among households where base is true. */
function share(recs, pred, base){
  const pool = recs.filter(r => !base || base(r.data));
  if (!pool.length) return {pct:null, n:0, k:0};
  const k = pool.filter(r => pred(r.data)).length;
  return {pct: Math.round(k / pool.length * 100), n: pool.length, k};
}
const IMPROVED = ['Piped into home','Piped to yard or plot','Public tap or standpipe','Borehole or tubewell','Rainwater','Bottled or sachet water'];
const NO_TOILET = ['No toilet (bush or field)','Pit latrine without slab (open pit)','Bucket'];
function summary(recs){
  const comms = new Set(), countries = new Set();
  let people = 0, kids = 0;
  recs.forEach(r => {
    const d = r.data;
    if (d.community_name) comms.add(d.community_name.trim());
    if (d.country) countries.add(d.country.trim());
    people += num(d.household_size) || 0;
    kids += num(d.children_0_12) || 0;
  });
  return {households: recs.length, people, kids, communities: comms.size, countries: countries.size, countryList: [...countries].sort()};
}
function byCommunity(recs){
  const map = {};
  recs.forEach(r => {
    const name = (r.data.community_name || 'Unnamed').trim();
    (map[name] = map[name] || {name, country: r.data.country || '', recs: []}).recs.push(r);
  });
  return Object.values(map).map(g => {
    const s = summary(g.recs);
    const srcCount = {};
    g.recs.forEach(r => { const m = mainSrc(r.data); if (m) srcCount[m] = (srcCount[m] || 0) + 1; });
    const top = Object.entries(srcCount).sort((a,b) => b[1] - a[1])[0];
    const dates = g.recs.map(r => r.data.interview_date || (r.created_at || '').slice(0,10)).filter(Boolean).sort();
    return {
      name: g.name, country: g.country, households: s.households, people: s.people,
      topSource: top ? top[0] : '',
      shortWater: share(g.recs, d => d.water_sufficient === 'Yes, at least once').pct,
      improved: share(g.recs, d => IMPROVED.includes(mainSrc(d)), d => !!mainSrc(d)).pct,
      noToilet: share(g.recs, d => NO_TOILET.includes(d.latrine), d => !!d.latrine).pct,
      treats: share(g.recs, d => d.treat_freq === 'Always' || d.treat_freq === 'Sometimes', d => !!d.treat_freq).pct,
      walk: median(g.recs.map(r => num(r.data.collection_minutes))),
      lastDate: dates[dates.length - 1] || ''
    };
  }).sort((a,b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));
}
function fmtDate(s){
  if (!s) return '';
  const d = new Date(s + 'T12:00:00');
  return isNaN(d) ? s : d.toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'});
}
function countUp(el, target){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)){ el.textContent = target.toLocaleString('en-US'); return; }
  el.textContent = '0';
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const t0 = performance.now(), dur = 1200;
    (function tick(t){
      const p = Math.min(1, (t - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), {threshold: .3});
  io.observe(el);
}
/* Email sign-up forms: any form with data-signup. */
function wireSignup(){
  document.querySelectorAll('form[data-signup]').forEach(f => {
    const msg = f.parentElement.querySelector('.form-msg');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.querySelector('input[type=email]').value.trim();
      if (!C.signup_url){ msg.textContent = 'Email sign-up is not connected yet. Please check back soon.'; return; }
      msg.textContent = 'Signing you up...';
      try {
        await fetch(C.signup_url, {method:'POST', mode:'no-cors', body: new URLSearchParams({email})});
        msg.textContent = 'You are signed up. Watch your inbox for the next update.';
        f.reset();
      } catch (err) { msg.textContent = 'That did not go through. Check your connection and try again.'; }
    });
  });
}
function storyCard(u){
  return '<a class="card story" href="updates.html#' + slug(u.title) + '">' +
    '<span class="tag">' + esc(u.tag || 'Update') + '</span> <span class="date">' + fmtDate(u.date) + '</span>' +
    '<h3>' + esc(u.title) + '</h3><p>' + esc(u.summary) + '</p><span class="more">Read more</span></a>';
}
function slug(s){ return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }

window.GWC = {C, esc, records, clean, usingSample, summary, byCommunity, share, median, num, srcs, mainSrc,
  IMPROVED, NO_TOILET, fmtDate, countUp, storyCard, slug};

header();
footer();
wireSignup();
})();
