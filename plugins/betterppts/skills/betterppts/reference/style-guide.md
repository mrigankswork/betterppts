# House style: what makes these decks look like the winning ones

These notes are distilled from a set of strong case-competition decks and two 180DC guides:
- Decks: Case 180 MCE 2025 (Rank 1), Macromania '24 (Rank 1), Conquonomics 2025 (Rank 3), BeCon IIT Delhi, MarkIIT, MarkOn, Pain & Company × dot., Policy Knights, Jesters & Knights.
- Guides: CCG 2.0 and the Case Competition Guide.

## Look

**Density.** A content slide carries 4–7 blocks and often 150–300 words. Judges read the slides; they are not speaker props. Fill the whole `s.area`: whitespace comes only from even gaps (0.07–0.18 in). Every content slide has at least one diagram (process strip, flow, funnel, tree, matrix, roadmap or chart).

**Block anatomy.** Every block follows the same pattern:
- A **section bar** in CAPS with an icon (light with the colour icon set), optionally with a number badge.
- Content underneath: a bordered box, tinted panel, table, chart or icon list.
- Sub-blocks use **tinted sub-bars**.

**Header.**
- The **action title** states the takeaway, in CAPS or sentence case depending on the template.
- An optional subtitle carries the "so what".
- The client or company logo sits top-right, with a rule under the header.

**Runner (bottom navigation).**
- The same 4–7 sections appear on every content slide, with the current one highlighted. The guide calls this essential.
- Page number, when the template has one.

**Colour.**
- One primary colour dominates: bars, table headers, icons, title.
- Use tints for panels and the accent sparingly: the active marker, a key callout, one highlighted point on a chart.
- Use red, amber and green only for ratings and status.

**Type.**
- Open Sans throughout. Body 10–12, never below 9; captions and sources 7.5–8.
- Bold and colour the key phrases inside sentences: `==₹1,650/month==`, `==3% recall==`. This is the most recognisable trait of these decks.

**Icons.**
- One family per deck: the bundled multicolour navy-outline set, drawn bare (no disc, box or tint circle behind).
- An icon on every section bar, list item, headline card, process step and risk row.
- Section bars are light (`tint2` with primary text) so the outlines read. Table headers stay primary.
- Line icons (`iconSet: 'line'`) only when the user asks.

**Maps.** India maps come from mapchart.net:
- Grey `#D9D9D9` default states, white borders, the palette's primary/mid/tint2 for the groups.
- A legend or callouts next to the map.

**Charts.**
- Native PowerPoint charts in palette colours, with data labels on.
- Hide the gridlines where you can, and name the unit in the block title, e.g. "Revenue (₹ Cr)".

**Tables.**
- Primary header row in white bold text.
- Bold first column, thin grey borders, zebra or tint for the highlighted row.
- Ratings drawn with dots, harvey balls, bars or gauges rather than words.

**Title slide.**
- A full-bleed photo with a colour overlay, or an image split.
- A logos row: college, competition, client.
- Competition and round name, the case title, the team name, and member names (photos optional).

**Closing.** A "Thank you" slide in the same style as the title slide.

**Appendix.**
- The same chrome, with the runner on "Appendix".
- Assumptions tables, calculations and survey details.
- Hyperlinks to sources and to the Excel model ("Detailed calculations - Excel").
- Credits: `deck.iconCredit()` for icons, "Map: mapchart.net".

## Content rules (from the guides)

1. **Start from the crux** of the problem, then the solution. Prove practicality with facts and figures.
2. **Data everywhere.** Market sizes, growth rates, survey numbers, benchmarks. Give a `source:` on every data slide, and label estimates "Team estimate / analysis".
3. **Customised frameworks** beat textbook ones. Name the framework and keep reusing its pillars.
4. **Implementation:**
   - phases with timelines (Gantt)
   - an owner or partner for each initiative
   - a budget per phase
5. **Risks with mitigation** and an impact rating; a likelihood × impact heatmap is a bonus.
6. **Measure impact through KPIs**: baseline → target, by phase. Add SDG alignment for social and policy cases.
7. **Financials:** revenue and cost build-up, unit economics (CAC, LTV, payback), break-even. Put the full working in the appendix.
8. **Mockups** of app screens, campaigns or packaging make solutions concrete. Frame them in a device or card.
9. **Legibility:** font ≥ 9–10, consistent colours, a light background, a runner, subheadings for every block.

## Writing style on slides

- Use fragments, not sentences: "Partner 120 pickleball venues; sachets at every booking".
- Lead with the number: "==68%== of buyers are 18–34".
- Parallel structure inside a block: every bullet starts with a verb, or every bullet is a noun phrase.
- No filler ("In today's world..."), and no em-dash-heavy prose.
- Use Indian number formats where the case is Indian: ₹ Cr, ₹ L, Lakh, Crore. Use `$ Bn` or `$ Mn` for global figures.

## QA checklist (run on the rendered sheets)

- [ ] Every slide has an action title, a section highlighted in the runner, and the logo.
- [ ] No text overflows, is clipped, or overlaps. No build warnings remain.
- [ ] No block is more than about 20% empty, and nothing is crammed under 9pt (8.5 at the very least for captions).
- [ ] Every content slide has a diagram, and every block has an icon.
- [ ] Colours come from one palette, with one icon style.
- [ ] Numbers are consistent across slides (the same market size everywhere).
- [ ] Data slides have source lines, and the appendix has links and credits.
- [ ] Title and closing slides show the logos, team and members. Placeholders are listed for the user.
- [ ] The slide count meets the rules, and the PDF was exported.
