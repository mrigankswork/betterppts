# Custom design plans

The user picks between **design plans made for their case**, not between templates. A template and palette are only the skin. The plan is the argument and the diagrams that carry it.

## 1. Find the shape of the case

Write these down before designing anything:

| Question | Note |
|---|---|
| What single decision or claim must the judges accept? | |
| What are the moving things? | People, money, applications, data, goods |
| Where do they get stuck, split, loop or fail? | |
| Which rules, thresholds or deadlines come from the case or the law? | |
| Who gains, who pays, who can block? | |
| What must be compared, and on which criteria? | |
| What does the brief require us to show? | |

## 2. Match each shape to a drawing

| The logic is... | Draw it as | Start from |
|---|---|---|
| a sequence with exits | gates with a drop from each, or a journey with leak points | `gateTest`, `strip` |
| a rule with several limbs | verdict rows with a decisive arrow | `testSteps` |
| conditions that must all hold | badged chain, ring or lock-and-key | `conditionChain` |
| sorting into treatments | tier table or decision tree | `tierTable`, `issueTree` |
| a loop that feeds itself | flywheel or cycle | custom (`shape('circularArrow')`, ellipses) |
| flows between parties | hub-and-spoke, swimlane, money and data flow | custom (`rect`, `line`, `icon`) |
| layers that build on each other | stack, pyramid, temple with pillars | custom |
| a trade-off between two things | positioning map, balance scale | `matrix2x2`, custom |
| change over time | precedent path, roadmap, cumulative curve | `strip`, `roadmap`, `chart` |
| a gap between two states | before/after bridge, waterfall | custom, `chart` |
| geography | map with phases or heat | mapchart.net |

If nothing fits, invent one. Draw it with `rect`, `shape`, `line`, `text` and `icon` inside a rect, so it can move around the layout. If it is likely to be useful again, offer to add it to the engine.

## 3. Write three plans that really differ

Vary the **argument**, not the decoration. Useful contrasts:
- test-led (prove the problem passes or fails, then fix it)
- journey-led (follow one person or item end to end)
- system-led (show the ecosystem, flows and loop)
- decision-led (verdict first, then the screen that produced it)
- economics-led (the money engine, then what feeds it)

For each plan give: name and framework acronym; the argument in one line; each main slide's action title and signature diagram with real labels; a hero-slide sketch; strength; cost or risk.

Checks before showing them:
- Could the plan be pasted onto a different case unchanged? If so, it is generic: redo it.
- Do the diagram labels come from the brief or research? No `Step 1 / Step 2`.
- Does every brief requirement land on a slide, within the slide limit?
- Can every number and rule shown be sourced, or is it labelled a team assumption or view?
- Does each slide have a different signature drawing?

## 4. Show them in the question

Put the full plan in each option's `preview`, in plain ASCII, narrow enough to read (about 60 columns). Shape of a preview:

```
GATE → SERVE → PROVE   (framework: ...)
Argument: <one line, about this case>

1 <action title>        [diagram: ... → ... → ...]
2 <action title>        [diagram: ...]
...

Hero slide (3):
 [entry]>(A1)>(A2)>(A3)> pass
          no|   no|   no|
 [B1]->[B2]->[B3]->[B4]          | tiers

Strong: <why a judge scores it>
Costs:  <what it gives up>
```

## Example of the difference

| Generic (don't) | Custom (do) |
|---|---|
| "Investor pitch storyline" | "A complaint's 90 days: follow one woman from incident to verdict, and price each point where the venture catches her" |
| "Add a flowchart" | "Slide 2: six stages from remark to resignation, each with the reason she drops off" |
| "Policy template with framework" | "Slide 3: four-question gate each sector must pass before facial ID is allowed, with the exit shown under each" |
