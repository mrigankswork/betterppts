// Decision-diagram templates: sequential gate test + condition chain + tiered application, and a four-step test.
//   node examples/diagram-templates.js [template] [palette] [out.pptx]
// Copy a slide block into a deck and replace the placeholder text.
const path = require('path');
const ck = require('../engine/lib/casekit');
const { cols, rows, take, takeBottom } = ck;

const template = process.argv[2] || 'classic';
const palette = process.argv[3] || 'navy';
const out = process.argv[4] || path.join(__dirname, 'out', `diagrams-${template}-${palette}.pptx`);

(async () => {
  const deck = ck.createDeck({ template, palette, sections: ['Context', 'Challenges', 'Policy approach', 'Recommendations'], cacheDir: path.join(__dirname, 'out', '.cache', 'icons') });

  // A ---------------------------------------------------------------- gates + conditions + tiers
  let s = deck.contentSlide({ title: 'Recommended policy approach', subtitle: 'Gate, condition, then tier every application', section: 'Policy approach' });
  let [pre, body] = take(s.area, 0.72, 0.12);
  const [lead, ...four] = cols(pre, [1.2, 1.5, 1.5, 1.5, 1.5], 0.08);
  s.text(lead, 'Before authorisation', { size: 11, bold: true, caps: true, color: 'FFFFFF', fill: deck.ctx.pal.primary, align: 'center', valign: 'middle' });
  s.iconList(four[0], [{ icon: 'building', title: 'Statutory basis', text: 'Clear legal authority' }], { size: 9.5 });
  s.iconList(four[1], [{ icon: 'lock', title: 'Safeguards', text: 'Privacy and security' }], { size: 9.5 });
  s.iconList(four[2], [{ icon: 'gavel', title: 'Supervision', text: 'Regulatory oversight' }], { size: 9.5 });
  s.iconList(four[3], [{ icon: 'document', title: 'Consent', text: 'Voluntary and informed' }], { size: 9.5 });
  const [left, right] = cols(body, [1.55, 1], 0.18);
  const [ga, gb] = rows(left, [1.35, 1], 0.12);
  let r = s.sectionBar(ga, 'Sequential gating test (Gate A)', { icon: 'sign-out-alt' });
  s.gateTest(r, { entry: 'Application for expansion', failLabel: 'Application ends', pass: 'Passes all 4: go to Gate B', gates: [
    { id: 'A1', text: 'Is there an existing legal duty to do this?' }, { id: 'A2', text: 'Is the tool expressly notified for this sector?' },
    { id: 'A3', text: 'Does it replace an existing method?' }, { id: 'A4', text: 'Is the alternative insufficient on total data exposure?' }] });
  r = s.sectionBar(gb, 'Gate B: conditions (all apply continuously)', { icon: 'refresh' });
  s.conditionChain(r, [
    { id: 'B1', title: 'Result only', text: 'No attribute transfer or retention' }, { id: 'B2', title: 'Parity channel', text: 'Equal cost, time and service' },
    { id: 'B3', title: 'Per-use consent', text: 'As easy to revoke as to grant' }, { id: 'B4', title: 'No linkage', text: 'No joining across sectors' },
    { id: 'B5', title: 'Published reasons', text: 'Public can follow the call' }, { id: 'B6', title: '3-year review', text: 'Renewal against set metrics' }], { size: 8.5 });
  r = s.sectionBar(right, 'Tiered application (after Gate B)', { icon: 'apps' });
  s.tierTable(r, { tiers: [
    { name: 'Tier 1', action: 'Authorise', status: 'pass', description: 'High-need, regulated relationships', examples: [{ icon: 'building', label: 'Hotels' }, { icon: 'wallet', label: 'Bank KYC' }], treatment: ['**Eligible under Gate A**', 'Gate B at maximum stringency'] },
    { name: 'Tier 2', action: 'Restrict', status: 'caution', description: 'Safety-adjacent or emerging use', examples: [{ icon: 'marker', label: 'Rentals' }, { icon: 'route', label: 'Gig work' }], treatment: ['**Case by case**', 'Published reasoning; shorter terms'] },
    { name: 'Tier 3', action: 'Prohibit', status: 'fail', description: 'Commercial convenience or profiling', examples: [{ icon: 'bullseye', label: 'Targeting' }, { icon: 'users-alt', label: 'Profiling' }], treatment: ['**Prohibited**', 'Needs a change in law'] }] });

  // B ---------------------------------------------------------------- four-step test
  s = deck.contentSlide({ title: 'The proposal fails a four-step test', subtitle: 'Failure at any one limb is enough', section: 'Challenges' });
  const [upper, prec] = takeBottom(s.area, 1.4, 0.14);
  r = s.sectionBar(prec, 'Legal precedent so far', { icon: 'route' });
  s.strip(r, [
    { title: 'Year 1', text: 'Court recognises the underlying right', icon: 'gavel' }, { title: 'Year 2', text: 'Private use struck down', icon: 'cross-circle' },
    { title: 'Year 3', text: 'Amendment allows use by contract only', icon: 'document' }, { title: 'Year 4', text: 'New data law leaves a gap', icon: 'triangle-warning' },
    { title: 'Today', text: 'No notification authorises expansion', icon: 'flag' }]);
  const [t, k] = cols(upper, [1.35, 1], 0.22);
  r = s.sectionBar(t, 'Four-step proportionality test', { icon: 'scale' });
  s.testSteps(r, { verdict: 'Failure at any limb is decisive', steps: [
    { title: 'Legality', status: 'fail', text: 'No statute authorises this use.' }, { title: 'Suitability', status: 'caution', text: 'Matching is probabilistic; errors cause real harm.' },
    { title: 'Necessity', status: 'fail', text: 'Convenience does not meet the legal threshold.' }, { title: 'Procedural guarantees', status: 'fail', text: 'No independent reviewer handles redress.' }] });
  r = s.sectionBar(k, 'Key issues', { icon: 'triangle-warning' });
  s.iconList(r, [
    { icon: 'shield-check', title: 'Regulatory gap', text: 'No dedicated law, accuracy standard or retention limit' },
    { icon: 'building', title: 'Governance', text: 'The operator controls its own expansion' },
    { icon: 'users-alt', title: 'Unequal failure', text: 'False rejections fall hardest on the disadvantaged' },
    { icon: 'lock', title: 'Irreversibility', text: 'A leaked face cannot be reissued' }]);

  await deck.save(out);
})().catch(e => { console.error(e); process.exit(1); });
