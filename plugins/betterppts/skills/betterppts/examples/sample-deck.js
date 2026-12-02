// Reference deck that exercises every component. Also used to render the template previews.
//   node examples/sample-deck.js [template] [palette] [out.pptx]
// Run from the skill folder (paths below are relative to this file).
const path = require('path');
const ck = require('../engine/lib/casekit');
const { R, cols, rows, take, takeBottom, inset } = ck;
const A = f => path.join(__dirname, 'assets', f);

const template = process.argv[2] || 'classic';
const palette = process.argv[3] || 'maroon';
const out = process.argv[4] || path.join(__dirname, 'out', `sample-${template}-${palette}.pptx`);

(async () => {
  const deck = ck.createDeck({
    template, palette, font: { face: 'Open Sans', size: 12 },
    sections: ['Market Analysis', 'Diagnosis', 'Strategy', 'Roadmap & Risks', 'Financials', 'Appendix'],
    logo: A('client-logo.png'), cacheDir: path.join(__dirname, 'out', '.cache', 'icons'),
    title: 'FitFuel - Case 360 Final Round',
  });

  deck.titleSlide({
    event: 'CASE 360 | NATIONAL FINALS', subtitle: 'Scaling FitFuel beyond Delhi NCR', team: 'Team Strategic Sprinters',
    members: [{ name: 'Aarav Mehta' }, { name: 'Diya Sharma' }, { name: 'Kabir Rao' }, { name: 'Ishita Jain' }],
    logos: [A('college-logo.png'), A('event-logo.png'), A('client-logo.png')], background: A('background.jpg'), icon: 'sr:chart-line-up',
  });

  // 1 ---------------------------------------------------------------- market dashboard
  let s = deck.contentSlide({ title: 'Decoding the Indian sports nutrition market', subtitle: 'A fast-growing category where FitFuel is still a Delhi-only brand', section: 'Market Analysis', source: 'Source: IMARC 2025, Statista, team survey (n=312)' });
  let [kpi, body] = take(s.area, 0.78, 0.1);
  s.kpiStrip(kpi, [
    { value: '$1.9 Bn', label: 'India sports nutrition market (2025)' }, { value: '14.2%', label: 'CAGR 2025-30' },
    { value: '₹16,200 Cr', label: 'Fitness industry size (2024)' }, { value: '68%', label: 'Buyers aged 18-34' },
    { value: '3%', label: 'FitFuel recall outside NCR' }, { value: '₹2,000', label: 'Current blended CAC' },
  ]);
  let [c1, c2, c3] = cols(body, [1.15, 1, 1], 0.15);
  let r = s.sectionBar(c1, 'Issue tree: why growth has stalled');
  s.issueTree(r, { root: 'Revenue stuck at ₹45 Cr', branches: [
    { title: 'Low awareness', items: ['Only 3% recall outside NCR', 'No offline touchpoints'] },
    { title: 'Weak positioning', items: ['Seen as "gym only"', 'Competes on price with 40+ brands'] },
    { title: 'High CAC', items: ['₹2,000 per customer', '72% spend on paid digital'] },
  ] });
  r = s.sectionBar(c2, 'Target persona');
  s.persona(r, { name: 'Rohan, 24', meta: ['Software engineer, Bengaluru', 'Plays pickleball twice a week'], quote: 'I want to stay fit, not become a bodybuilder.', pains: ['Supplements feel "hardcore"', 'Too many choices'], needs: ['Simple, tasty products', 'Community to play with'] });
  r = s.sectionBar(c3, 'Where the demand is');
  let [mapR, barsR] = rows(r, [1.6, 1], 0.08);
  const [mapImg, mapKey] = cols(mapR, [1.5, 1], 0.05);
  // Map coloured with the deck palette (local renderer; for the real deck use mapchart.net, see reference/assets.md)
  const P = deck.ctx.pal, mapPng = path.join(path.dirname(out), `.map-${palette}.png`), mapJson = mapPng.replace(/png$/, 'json');
  require('fs').writeFileSync(mapJson, JSON.stringify({ legend: false, default: '#D9D9D9', borders: '#FFFFFF', groups: [
    { label: 'Phase 1', color: P.primary, states: ['Maharashtra', 'Karnataka', 'Delhi'] },
    { label: 'Phase 2', color: P.mid, states: ['Tamil Nadu', 'Telangana', 'Gujarat', 'West Bengal'] }] }));
  require('child_process').execFileSync('node', [path.join(__dirname, '..', 'engine', 'tools', 'india-map.js'), mapJson, '--out', mapPng]);
  s.image(mapImg, mapPng);
  s.legend(R(mapKey.x, mapKey.y + mapKey.h - 0.5, mapKey.w, 0.5), [{ label: 'Phase 1 cities', color: P.primary }, { label: 'Phase 2 cities', color: P.mid }]);
  s.progressBars(barsR, [
    { label: 'Bengaluru', value: 0.82, display: '82' }, { label: 'Mumbai', value: 0.74, display: '74' }, { label: 'Hyderabad', value: 0.61, display: '61' },
  ]);

  // 2 ---------------------------------------------------------------- diagnosis
  s = deck.contentSlide({ title: 'Clear white space for a community-first brand', subtitle: 'No competitor combines everyday fitness positioning with offline community', section: 'Diagnosis' });
  [c1, c2] = cols(s.area, [1.1, 1], 0.25);
  r = s.sectionBar(c1, 'Competitive positioning', { num: 1 });
  s.matrix2x2(r, {
    x: { label: 'Community engagement', low: 'Low', high: 'High' }, y: { label: 'Everyday positioning', low: 'Low', high: 'High' },
    quadrants: [{ title: 'Lifestyle brands' }, { title: 'White space', icon: 'sr:bullseye' }, { title: 'Hardcore gym brands' }, { title: 'Clubs / apps' }],
    points: [{ label: 'MuscleBlaze', x: 0.2, y: 0.25 }, { label: 'Optimum Nutrition', x: 0.3, y: 0.15 }, { label: 'HealthKart', x: 0.35, y: 0.55 }, { label: 'FitFuel (target)', x: 0.8, y: 0.8, highlight: true }],
  });
  r = s.sectionBar(c2, 'Gap identification', { num: 2 });
  let [gl, call] = takeBottom(r, 0.55, 0.12);
  s.iconList(gl, [
    { icon: 'store-alt', title: 'Distribution', text: '0 offline touchpoints; no presence where people play' },
    { icon: 'users-alt', title: 'Community', text: '2.1L followers but no in-person engagement or events' },
    { icon: 'marker', title: 'Geography', text: 'Under 3% recall outside Delhi NCR; revenue concentrated in one market' },
    { icon: 'tags', title: 'Pricing', text: '==₹1,650/month== average spend; trial packs missing' },
  ]);
  s.callout(call, 'FitFuel must become the "friend who keeps fitness real" - easy, social and everyday.', { icon: 'sr:bulb' });

  // 3 ---------------------------------------------------------------- strategy pillars
  s = deck.contentSlide({ title: 'The PLAY framework: three pillars of growth', subtitle: 'Acquire through courts, scale through creators, retain through community', section: 'Strategy' });
  const pillars = [
    { t: 'Courts as channels', q: 'Be where people already play', items: [
      { icon: 'basketball', title: 'FitFuel Courts', text: 'Partner 120 pickleball & badminton venues; sachets at every booking' },
      { icon: 'handshake', title: 'City ambassadors', text: '3 local organisers per city run weekly rallies' },
      { icon: 'shop', title: 'Gym consignment', text: 'Shelf space in 400 gyms; staff earn 30% margin' }] },
    { t: 'Creator flywheel', q: 'Trust travels through people', items: [
      { icon: 'video-camera-alt', title: '60-second explainers', text: 'Micro-creators decode labels and myths' },
      { icon: 'trophy', title: 'Weekly challenges', text: 'Strava-style leaderboards with product rewards' },
      { icon: 'comment-alt', title: 'Reviews loop', text: 'UGC from rallies feeds paid creatives' }] },
    { t: 'Community retention', q: 'Make FitFuel part of the routine', items: [
      { icon: 'calendar', title: 'Subscriptions', text: '==₹499/month== starter box with 2 flavours' },
      { icon: 'medal', title: 'FitFuel League', text: 'Monthly city leagues; top 10 win gear' },
      { icon: 'chart-line-up', title: 'Habit tracker', text: 'App streaks unlock discounts' }] },
  ];
  cols(s.area, 3, 0.18).forEach((c, i) => {
    const p = pillars[i];
    let rr = s.sectionBar(c, p.t, { num: i + 1 });
    let [qr, rest] = take(rr, 0.3, 0.08);
    s.subBar(qr, p.q);                       // pillar tagline: styled by the template skin
    let [lst, imp] = takeBottom(rest, 0.5, 0.08);
    s.panel(lst);
    s.iconList(inset(lst, 0.12), p.items, { rowH: 0.75, gap: 0.2 });
    s.box(imp, `**Impact:** ${['+38% reach in 3 cities', '2.4x organic reach', '55% repeat rate'][i]}`, { align: 'center' });
  });

  // 4 ---------------------------------------------------------------- assessment
  s = deck.contentSlide({ title: 'Prioritising initiatives on feasibility and impact', subtitle: 'Courts and creator challenges come first; leagues follow once demand is proven', section: 'Strategy' });
  s.assessment(s.area, {
    criteria: [{ name: 'Feasibility', type: 'bars' }, { name: 'Impact on current operations', type: 'level' }, { name: 'Implementation time', type: 'text' }, { name: 'Risk', type: 'harvey' }, { name: 'Overall attractiveness', type: 'gauge', separate: true }],
    rows: [
      { name: 'FitFuel Courts', values: [5, 'High', '**1st Phase**', 0.25, 0.9] },
      { name: 'Creator challenges', values: [4, 'High', '**1st Phase**', 0.25, 0.8] },
      { name: 'Gym consignment', values: [3, 'Medium', '**2nd Phase**', 0.5, 0.6] },
      { name: 'Subscriptions', values: [4, 'Medium', '**2nd Phase**', 0.5, 0.65] },
      { name: 'FitFuel League', values: [2, 'High', '**3rd Phase**', 0.75, 0.45] },
    ],
  });

  // process band: statRow + strip are the standard density fillers
  s = deck.contentSlide({ title: 'How a customer moves from court to subscription', subtitle: 'Five steps, each with an owner and a metric', section: 'Strategy' });
  let [stats, bands] = take(s.area, 0.85, 0.15);
  s.statRow(stats, [{ icon: 'users-alt', value: '1.2 L', label: 'Members by FY27' }, { icon: 'bullseye', value: '₹560', label: 'Target CAC' }, { icon: 'refresh', value: '55%', label: 'Repeat rate' }, { icon: 'flag', value: 'M19', label: 'Break-even' }]);
  const [band1, band2, creditR] = rows(bands, [1, 1.2, 0.5], 0.2);
  r = s.sectionBar(band1, 'Acquisition path', { icon: 'route' });
  const path5 = [['Discover', 'Court posters and creator clips', 'megaphone'], ['Try', 'Free sachet at booking', 'heart'], ['Buy', 'Starter box online', 'wallet'], ['Repeat', 'Monthly subscription', 'refresh'], ['Refer', 'League invites', 'handshake']].map(([title, text, icon]) => ({ title, text, icon }));
  s.strip(r, path5);
  r = s.sectionBar(band2, 'Same path, stacked icons', { icon: 'settings' });
  s.strip(r, path5, { stack: true });
  s.links(creditR, [deck.iconCredit()]);

  // 5 ---------------------------------------------------------------- roadmap
  s = deck.contentSlide({ title: '24-month roadmap and phase-wise budget', subtitle: 'Each phase is funded only after the previous one hits its gate metric', section: 'Roadmap & Risks' });
  [c1, c2] = rows(s.area, [1.55, 1], 0.2);
  s.roadmap(c1, {
    periods: ['Q1-Q2 FY26', 'Q3-Q4 FY26', 'Q1-Q2 FY27', 'Q3-Q4 FY27'], sub: 3,
    items: [
      { label: 'FitFuel Courts (Bengaluru)', start: 0, end: 1 }, { label: 'Creator challenges', start: 0.33, end: 1.33 },
      { label: 'Mumbai launch', start: 1, end: 2 }, { label: 'Gym consignment', start: 1.33, end: 2.33 },
      { label: 'Subscriptions', start: 2, end: 3 }, { label: 'FitFuel League', start: 2.67, end: 4, ongoing: false },
    ],
  });
  s.chevrons(c2, [
    { title: 'Phase 1 · ₹55 L', text: ['Court partnerships', '20+ sessions/month in 3 cities'] },
    { title: 'Phase 2 · ₹70 L', text: ['Mumbai entry', 'Creator flywheel at scale'] },
    { title: 'Phase 3 · ₹65 L', text: ['Gym consignment', 'Subscriptions launch'] },
    { title: 'Phase 4 · ₹45 L', text: ['City leagues', 'New SKU R&D'] },
  ]);

  // 6 ---------------------------------------------------------------- risks
  s = deck.contentSlide({ title: 'Risks and mitigation', subtitle: 'The biggest risk is slow venue adoption; we de-risk it with revenue-share pilots', section: 'Roadmap & Risks' });
  [c1, c2] = cols(s.area, [1.7, 1], 0.3);
  s.riskTable(c1, [
    { risk: 'Slow venue adoption', icon: 'building', mitigation: 'Revenue-share pilots in 10 venues before scaling', impact: 4 },
    { risk: 'Creator fatigue', icon: 'video-camera-alt', mitigation: 'Rotate 40+ micro-creators; cap posts per creator', impact: 2 },
    { risk: 'Price war from incumbents', icon: 'tags', mitigation: 'Compete on community, not discounts; bundle value', impact: 3 },
    { risk: 'Supply constraints', icon: 'truck-side', mitigation: 'Second co-packer contracted from month 6', impact: 3 },
  ]);
  r = s.sectionBar(c2, 'Risk heatmap');
  s.heatmap(r, { n: 5, points: [{ n: 1, x: 0.75, y: 0.8 }, { n: 2, x: 0.35, y: 0.35 }, { n: 3, x: 0.6, y: 0.55 }, { n: 4, x: 0.25, y: 0.62 }] });

  // 7 ---------------------------------------------------------------- financials
  s = deck.contentSlide({ title: 'Financials: break-even in month 19', subtitle: 'Revenue grows to ₹28 Cr by FY28 at a blended CAC of ₹560', section: 'Financials' });
  [c1, c2, c3] = cols(s.area, [1.2, 1, 0.9], 0.2);
  r = s.sectionBar(c1, 'Revenue and EBITDA (₹ Cr)');
  s.chart(r, { type: 'column', labels: ['FY25', 'FY26', 'FY27', 'FY28'], series: [{ name: 'Revenue', values: [4.5, 9.8, 17.2, 28.0] }, { name: 'EBITDA', values: [-1.2, -0.4, 1.9, 4.6] }] });
  r = s.sectionBar(c2, 'Market sizing');
  s.tamSamSom(r, { tam: { value: '$1.9 Bn', note: 'India sports nutrition' }, sam: { value: '$420 Mn', note: 'Urban 18-34, top 8 cities' }, som: { value: '$21 Mn', note: '5% of SAM by FY28' } });
  r = s.sectionBar(c3, 'Unit economics');
  let [t1, d1] = rows(r, [1.3, 1], 0.12);
  s.table(t1, { header: ['Metric', 'Today', 'FY28'], rows: [['CAC', '₹2,000', '₹560'], ['AOV', '₹1,250', '₹1,480'], ['Repeat rate', '22%', '55%'], ['LTV/CAC', '1.4x', '4.1x']], colW: [1.2, 1, 1] });
  const [d1a, d1b] = cols(d1, 2, 0.1);
  s.donutStat(d1a, 0.55, 'Repeat purchase rate');
  s.donutStat(d1b, 0.31, 'Gross margin uplift', { color: deck.ctx.pal.accent });

  // 8 ---------------------------------------------------------------- impact
  s = deck.contentSlide({ title: 'Impact and KPIs', subtitle: 'What success looks like at each stage', section: 'Financials' });
  [c1, c2] = rows(s.area, [1, 1.15], 0.18);
  r = s.sectionBar(c1, 'Key performance indicators');
  s.iconTiles(r, [
    { icon: 'users-alt', label: 'Monthly active members', text: '1.2 L by FY27' }, { icon: 'shopping-cart', label: 'Repeat purchase rate', text: '22% → 55%' },
    { icon: 'indian-rupee-sign', label: 'Blended CAC', text: '₹2,000 → ₹560' }, { icon: 'marker', label: 'Cities live', text: '1 → 8' },
    { icon: 'star', label: 'NPS', text: '+18 → +45' },
  ]);
  [c1, c3] = cols(c2, [1.8, 1], 0.25);
  r = s.sectionBar(c1, 'Milestones');
  s.timeline(r, [
    { date: 'M3', title: 'Pilot live', text: '10 venues in Bengaluru' }, { date: 'M9', title: 'Mumbai launch', text: '40 venues, 25 creators' },
    { date: 'M19', title: 'Break-even', text: 'EBITDA positive' }, { date: 'M24', title: '8 cities', text: '₹28 Cr run-rate' },
  ]);
  r = s.sectionBar(c3, 'SDG alignment');
  s.sdgTiles(r, [3, 8, 11], { cols: 3 });

  // 9 ---------------------------------------------------------------- appendix
  s = deck.contentSlide({ title: 'Appendix: assumptions and sources', section: 'Appendix' });
  [c1, c2, c3] = cols(s.area, [1.3, 1, 1], 0.2);
  r = s.sectionBar(c1, 'Key assumptions');
  s.table(r, { header: ['Assumption', 'Value', 'Basis'], rows: [
    ['Urban 18-34 population (top 8 cities)', '4.1 Cr', 'Census 2011 + growth'], ['Share exercising weekly', '24%', 'Team survey, n=312'],
    ['Monthly spend per buyer', '₹1,650', 'Survey median'], ['Venue conversion', '6%', 'Pilot benchmarks'], ['Creator CPM', '₹180', 'Agency quotes'],
  ], colW: [2, 0.9, 1.4], zebra: true });
  r = s.sectionBar(c2, 'Marketing funnel');
  s.funnel(r, [{ label: 'Know', text: 'Courts + creators' }, { label: 'Try', text: 'Free sachets' }, { label: 'Buy', text: 'Starter box' }, { label: 'Repeat', text: 'Subscription' }, { label: 'Refer', text: 'League invites' }]);
  r = s.sectionBar(c3, 'Sources');
  s.links(r, [{ text: 'IMARC: India sports nutrition market 2025', url: 'https://www.imarcgroup.com' }, { text: 'Statista: fitness industry India', url: 'https://www.statista.com' }, { text: 'Detailed financial model (Excel)', url: 'https://example.com/model.xlsx' }, deck.iconCredit()]);

  deck.closingSlide({});
  await deck.save(out);
})().catch(e => { console.error(e); process.exit(1); });
