#!/usr/bin/env node
// Field Guide graphics generator.
//
// Dependency-free: `node docs/graphics/build-field-guide-graphics.mjs`
// writes every SVG in public/field-guide/ and the preview gallery next to
// this file. The SVGs are plain hand-laid markup (real <text>, no outlined
// type), so they can also be edited directly, but this script is the source
// of truth: change a string in LABELS below, re-run, and look at the preview.
//
// Nothing here reads src/content/copy.ts. On-graphic text is deliberately
// shorter than the copy, so every string is typed once in LABELS with a note
// of the copy.ts field it was taken from (see README.md for the manifest).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "public", "field-guide");

// ---------------------------------------------------------------------------
// 1. Text. Line breaks are manual (SVG does not wrap): one array item per line.
// ---------------------------------------------------------------------------

const LABELS = {
  layers: [
    {
      id: "content",
      number: "01", // layers[0].number
      name: "Content", // layers[0].name
      descriptor: "Objects agents access", // owner's sketch; not in copy.ts yet
      descriptorCol: ["Objects agents access"],
      // layers[0].tagline, shortened
      tagline: ["object declarations,", "interfaces & contracts,", "human-qualified vocabulary"],
      taglineLine: "object declarations, interfaces & contracts, human-qualified vocabulary",
      taglineNarrow: ["object declarations,", "interfaces & contracts,", "human-qualified vocabulary"],
    },
    {
      id: "domain",
      number: "02", // layers[1].number
      name: "Domain", // layers[1].name is "Domain of interest"; shortened
      descriptor: "Domain of interest", // layers[1].name
      descriptorCol: ["Domain of", "interest"],
      tagline: ["dynamic", "domain", "model"], // layers[1].tagline, shortened
      taglineLine: "dynamic domain model",
      taglineNarrow: ["dynamic domain model"],
    },
    {
      id: "operations",
      number: "03", // layers[2].number
      name: "Operations", // layers[2].name
      descriptor: "Envisioned output", // owner's sketch; not in copy.ts yet
      descriptorCol: ["Envisioned output"],
      tagline: ["instrumented, auditable process"], // layers[2].tagline
      taglineLine: "instrumented, auditable process",
      taglineNarrow: ["instrumented, auditable process"],
    },
  ],

  // Per experiment: .name, .procedure.label, and three short captions cut from
  // .failurePattern.body / .procedure.body / .good.body. `question` is the
  // matching clause of the parent layer's intro. `pointsBack` is the clause
  // of experiment 7's intro that names this experiment.
  experiments: [
    {
      n: 1, layer: 0,
      name: "Vision & principles",
      nameLines: ["Vision & principles"],
      colName: ["Vision &", "principles"],
      probe: "The tradeoff probe",
      probeLines: ["The tradeoff probe"],
      colProbe: ["Tradeoff", "probe"],
      question: ["how your leadership decides"],
      pointsBack: ["a wrong", "tradeoff"],
      pointsBackLine: "a wrong tradeoff",
      failure: ["Vision lives in decks and heads.", "The agent flattens it into the", "internet's average answer."],
      procedure: ["Give an agent only your written", "surfaces. Pose one decision your", "leadership finds obvious."],
      good: ["A short principles document", "that takes clear positions.", "Version it like code."],
    },
    {
      n: 2, layer: 0,
      name: "Vocabulary & contracts",
      nameLines: ["Vocabulary & contracts"],
      colName: ["Vocabulary", "& contracts"],
      probe: "The ten-term diff",
      probeLines: ["The ten-term diff"],
      colProbe: ["Ten-term", "diff"],
      question: ["what your terms denote"],
      pointsBack: null,
      failure: ["One term, three systems, three", "meanings. An agent silently", "picks one."],
      procedure: ["The ten terms the business runs", "on, defined in three systems.", "Diff and mark every divergence."],
      good: ["Data contracts: explicit, owned,", "versioned, and enforced at the", "object itself."],
    },
    {
      n: 3, layer: 1,
      name: "The domain model as a boundary",
      nameLines: ["The domain model", "as a boundary"],
      colName: ["Domain", "model"],
      probe: "The traversal probe",
      probeLines: ["The traversal probe"],
      colProbe: ["Traversal", "probe"],
      question: ["how your terms relate, and how far an agent may roam"],
      questionNarrow: ["how your terms relate, and", "how far an agent may roam"],
      pointsBack: ["an invented", "relationship"],
      pointsBackLine: "an invented relationship",
      failure: ["The answer cites a causal chain", "nobody recognizes. Relationships", "were never objects."],
      procedure: ["A metric moved. Compare the", "agent's causal map with your", "best analyst's."],
      good: ["A versioned domain model your", "experts correct, wired in as the", "boundary of agent investigation."],
    },
    {
      n: 4, layer: 2,
      name: "The deterministic boundary",
      nameLines: ["The deterministic", "boundary"],
      colName: ["Deterministic", "boundary"],
      probe: "The misallocation inventory",
      probeLines: ["The misallocation", "inventory"],
      colProbe: ["Misallocation", "inventory"],
      question: ["what runs in a", "deterministic pipeline"],
      pointsBack: ["noise-chasing"],
      pointsBackLine: "noise-chasing",
      failure: ["An agent decides what counts", "as a signal. Nobody can tell", "real changes from noise."],
      procedure: ["List each step left to an AI", "model. Could a deterministic", "pipeline do it instead?"],
      good: ["The boundary is written down.", "A deterministic pipeline runs", "first. Agents work its queue."],
    },
    {
      n: 5, layer: 2,
      name: "Workflows from observation",
      nameLines: ["Workflows from", "observation"],
      colName: ["Workflows", "from", "observation"],
      probe: "The cold-start run",
      probeLines: ["The cold-start run"],
      colProbe: ["Cold-start", "run"],
      question: ["what the documented", "workflow actually is"],
      pointsBack: ["a rescue"],
      pointsBackLine: "a rescue",
      failure: ["Docs written for people who can", "fill the gaps. An agent cannot,", "and the gaps stay invisible."],
      procedure: ["Run a real, safe instance from", "the docs alone. Count every", "human rescue."],
      good: ["Named inputs, specified outputs,", "stated stop points. Each rescue", "is folded back into the object."],
    },
    {
      n: 6, layer: 2,
      name: "A single owner of judgment",
      nameLines: ["A single owner", "of judgment"],
      colName: ["Single owner", "of judgment"],
      probe: "The coherence probe",
      probeLines: ["The coherence probe"],
      colProbe: ["Coherence", "probe"],
      question: ["who owns the call"],
      pointsBack: ["an incoherent", "chain"],
      pointsBackLine: "an incoherent chain",
      failure: ["Each step is defensible and the", "whole is incoherent. Every part", "passes its own review."],
      procedure: ["Read only the conclusion chain.", "Does each link follow? Who owned", "it end to end?"],
      good: ["One named owner per decision", "class. Delegations return", "results, never conclusions."],
    },
    {
      n: 7, layer: 2,
      name: "Evals & feedback",
      nameLines: ["Evals & feedback"],
      colName: ["Evals &", "feedback"],
      probe: "The silent-failure probe",
      probeLines: ["The silent-failure", "probe"],
      colProbe: ["Silent-failure", "probe"],
      question: ["how you know any of it", "is working"],
      pointsBack: null,
      failure: ["“The agent seems better lately.”", "No baseline, no metric: nothing", "separates improvement from luck."],
      procedure: ["Take one real mistake. How did", "you find out? If a customer told", "you, that's an incident process."],
      good: ["A graded set of real cases, rerun", "on change. Each failure traces", "to the layer and object behind it."],
    },
  ],

  failureLabel: "Failure pattern", // experiments[n].failurePattern.label
  goodLabel: "Passing the bar", // experiments[n].good.label
  experimentWord: "Experiment", // LayerCard.tsx prefix
  // experiments[6].tagline + intro, shortened
  loopNote: "Evals point back at the experiment that failed",
  loopSource: ["each failure", "points back"],
  loopSourceLine: "each failure points back",
  overviewNote: "Seven experiments, in process order", // layersIntro.heading, shortened
  pointsHere: "points here",

  // Words inside the small schematics (body italic). Each is a noun from that
  // experiment's copy; see README.md.
  s: {
    average: "average", yours: "yours", writtenSurfaces: "written surfaces", oneDecision: "one decision",
    positions: "positions", customer: "customer", crm: "CRM", billing: "billing", support: "support",
    schema: "schema", docs: "docs", contract: "contract", producer: "producer", consumers: "consumers",
    invented: "invented", agent: "agent", analyst: "analyst", notLegal: "not legal",
    signal: "signal", noise: "noise", deterministic: "deterministic", judgment: "judgment",
    boundary: "boundary", detPipeline: ["deterministic", "pipeline"], queue: "queue", gap: "gap",
    rescue: "rescue", count: "count", docsOnly: "docs only", inp: "in", out: "out",
    stopAsk: "stop, ask", foldBack: "fold back", cause: "cause", action: "action", outcome: "outcome",
    owner: "owner", ownerQ: "owner?", results: "results", noBaseline: "no baseline",
    escalation: "escalation", noticed: "noticed", feedbackLoop: "feedback loop",
    gradedCases: "graded cases", traced: "traced",
  },
};

// ---------------------------------------------------------------------------
// 2. Themes. "ink" = cream line work on the dark page (transparent ground).
//    "cream" = ivory plate set into the dark page, ink and deep-red line work.
// ---------------------------------------------------------------------------

const THEMES = {
  ink: {
    ground: null,
    t1: "#f7f3ec", t2: "#ece6da", t3: "#d9d1c1", // cream text, strongest first
    line: "#ece6da", hairOpacity: 0.3, washOpacity: 0.055,
    nodeFill: "#f7f3ec", nodeText: "#14120f",
    focus: "#c0445c", focusText: "#ffffff",
    accentText: "#e68a9b",
    layer: ["#b05563", "#cf8590", "#e3b3ba"], // brand-mark roses, deep to light
    green: "#a9b07a", // sage, on the yellow side of green (hue about 68 degrees)
  },
  cream: {
    ground: "#ece6da",
    t1: "#14120f", t2: "#272320", t3: "#383229",
    line: "#272320", hairOpacity: 0.3, washOpacity: 0.06,
    nodeFill: "#14120f", nodeText: "#f7f3ec",
    focus: "#c0445c", focusText: "#ffffff",
    accentText: "#9a0d1b", // carmine: the site accent is too light for text on cream
    layer: ["#b05563", "#9a0d1b", "#6a040f"], // rose, carmine, rosewood
    green: "#535c2b", // moss: same hue as the sage, deep enough for text on cream
  },
};

// ---------------------------------------------------------------------------
// 3. Geometry and type scale, per variant.
// ---------------------------------------------------------------------------

function geometry(W, x1, x2, gap, r) {
  const d = (x2 - x1 - 2 * gap) / 7; // node pitch inside a bracket
  const b0 = [x1, x1 + 2 * d];
  const b1 = [b0[1] + gap, b0[1] + gap + d];
  const b2 = [b1[1] + gap, x2];
  const nodes = [b0[0] + d / 2, b0[0] + 1.5 * d, b1[0] + d / 2, b2[0] + d / 2, b2[0] + 1.5 * d, b2[0] + 2.5 * d, b2[0] + 3.5 * d];
  return { W, x1, x2, d, r, brackets: [b0, b1, b2], nodes, layerOf: [0, 0, 1, 2, 2, 2, 2] };
}

const V = {
  wide: {
    name: "wide",
    geo: geometry(960, 44, 916, 16, 17),
    // d = display, b = body, m = mono. Nothing in a wide graphic is below 16.
    z: { d1: 28, d2: 23, d3: 19, d4: 16, bL: 19, b: 17, bS: 16, m: 16 },
    lh: 22,
    arm: 10,
    ring: 5,
  },
  narrow: {
    name: "narrow",
    geo: geometry(340, 12, 328, 8, 12),
    // Nothing in a narrow graphic is below 12.5.
    z: { d1: 24, d2: 20, d3: 17, d4: 16, bL: 16, b: 14.5, bS: 14, m: 12.5 },
    lh: 19,
    arm: 7,
    ring: 4,
  },
};

// ---------------------------------------------------------------------------
// 4. Primitives. One stroke system: 2 = structure, 1.5 = drawing, 1 = hairline.
//    Dashed = feedback. Dotted = absent or invented. Corners are square.
// ---------------------------------------------------------------------------

const n2 = (v) => (Math.round(v * 100) / 100).toString();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const DOT = "0.1 5";
const DASH = "5 4";

function mk(theme, v) {
  const C = theme, z = v.z;
  const p = {};

  p.text = (x, y, s, o = {}) =>
    `<text x="${n2(x)}" y="${n2(y)}" class="${o.c || "fg-b"}" font-size="${o.z || z.b}" fill="${o.f || C.t2}"${o.a ? ` text-anchor="${o.a}"` : ""}>${esc(s)}</text>`;

  p.lines = (x, y, arr, o = {}) => {
    const lh = o.lh || v.lh;
    return `<text x="${n2(x)}" y="${n2(y)}" class="${o.c || "fg-b"}" font-size="${o.z || z.b}" fill="${o.f || C.t2}"${o.a ? ` text-anchor="${o.a}"` : ""}>` +
      arr.map((l, i) => `<tspan x="${n2(x)}"${i ? ` dy="${n2(lh)}"` : ""}>${esc(l)}</tspan>`).join("") + `</text>`;
  };

  // annotation inside schematics: body italic, the smallest size in the scale
  p.lab = (x, y, s, a, f) => p.text(x, y, s, { c: "fg-b fg-i", z: z.bS, f: f || C.t3, a });
  p.labMid = z.bS * 0.3; // baseline offset that centers an annotation on a y

  const strokeAttrs = (o) =>
    ` stroke="${o.s || C.line}" stroke-width="${o.w || 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.dash === DOT ? ` stroke-linecap="round"` : ""}${o.o ? ` stroke-opacity="${o.o}"` : ""}`;

  p.ln = (x1, y1, x2, y2, o = {}) => `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" fill="none"${strokeAttrs(o)}/>`;

  p.path = (d, o = {}) => `<path d="${d}" fill="${o.fill || "none"}"${o.s === null ? "" : strokeAttrs(o)}/>`;

  p.hair = (x1, y1, x2, y2) => p.ln(x1, y1, x2, y2, { w: 1, o: C.hairOpacity });

  p.rect = (x, y, w, h, o = {}) =>
    `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${o.fill || "none"}"${o.fo ? ` fill-opacity="${o.fo}"` : ""}${o.s === null ? "" : strokeAttrs(o)}/>`;

  p.bar = (x, y, w, h, fill, fo) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${fill || C.line}"${fo ? ` fill-opacity="${fo}"` : ""}/>`;

  p.circ = (cx, cy, r, o = {}) =>
    `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${r}" fill="${o.fill || "none"}"${o.s === null ? "" : strokeAttrs(o)}/>`;

  // solid arrowhead, tip at (x, y)
  p.head = (x, y, dir, fill, s = 7) => {
    const h = s * 0.6;
    const pts = {
      r: [[x, y], [x - s, y - h], [x - s, y + h]],
      l: [[x, y], [x + s, y - h], [x + s, y + h]],
      u: [[x, y], [x - h, y + s], [x + h, y + s]],
      d: [[x, y], [x - h, y - s], [x + h, y - s]],
    }[dir];
    return `<path d="M${pts.map((q) => `${n2(q[0])} ${n2(q[1])}`).join("L")}Z" fill="${fill || C.line}"/>`;
  };

  // axis-aligned arrow = line + head
  p.arrow = (x1, y1, x2, y2, o = {}) => {
    const dir = Math.abs(x2 - x1) >= Math.abs(y2 - y1) ? (x2 > x1 ? "r" : "l") : (y2 > y1 ? "d" : "u");
    const back = 5;
    const ex = dir === "r" ? x2 - back : dir === "l" ? x2 + back : x2;
    const ey = dir === "d" ? y2 - back : dir === "u" ? y2 + back : y2;
    return p.ln(x1, y1, ex, ey, o) + p.head(x2, y2, dir, o.s || C.line);
  };

  // line between two points, trimmed by r at both ends (graph edges)
  p.edge = (a, b, r, o = {}) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    return p.ln(a[0] + (dx / L) * r, a[1] + (dy / L) * r, b[0] - (dx / L) * r, b[1] - (dy / L) * r, o);
  };

  // layer bracket pair
  p.bracket = (xa, xb, ya, yb, color, w = 2, arm = v.arm) =>
    `<path d="M${n2(xa + arm)} ${n2(ya)}H${n2(xa)}V${n2(yb)}H${n2(xa + arm)}M${n2(xb - arm)} ${n2(ya)}H${n2(xb)}V${n2(yb)}H${n2(xb - arm)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="square"/>`;

  // experiment node: solid (present), ghost (context), focus (you are here)
  p.node = (cx, cy, n, state = "solid", r = v.geo.r) => {
    const ty = cy + z.m * 0.36;
    if (state === "focus")
      return p.circ(cx, cy, r + v.ring, { s: C.focus, w: 1.5 }) + p.circ(cx, cy, r, { fill: C.focus, s: null }) + p.text(cx, ty, n, { c: "fg-m", z: z.m, f: C.focusText, a: "middle" });
    if (state === "ghost")
      return p.circ(cx, cy, r - 0.75, { s: C.t3, w: 1.5 }) + p.text(cx, ty, n, { c: "fg-m", z: z.m, f: C.t3, a: "middle" });
    return p.circ(cx, cy, r, { fill: C.nodeFill, s: null }) + p.text(cx, ty, n, { c: "fg-m", z: z.m, f: C.nodeText, a: "middle" });
  };

  p.check = (x, y, color, w = 1.5) => p.path(`M${n2(x)} ${n2(y)}L${n2(x + 4)} ${n2(y + 4.5)}L${n2(x + 11)} ${n2(y - 5)}`, { s: color || C.t3, w });
  p.cross = (x, y, color, w = 1.5) => p.path(`M${n2(x)} ${n2(y - 5)}L${n2(x + 10)} ${n2(y + 5)}M${n2(x + 10)} ${n2(y - 5)}L${n2(x)} ${n2(y + 5)}`, { s: color || C.t3, w });
  p.diamond = (x, y) => `<path d="M${n2(x + 5)} ${n2(y - 6)}L${n2(x + 11)} ${n2(y)}L${n2(x + 5)} ${n2(y + 6)}L${n2(x - 1)} ${n2(y)}Z" fill="${C.focus}"/>`;

  // panel markers: cross = failure, diamond = probe, check = passing
  p.marker = (kind, x, y) => (kind === "cross" ? p.cross(x, y) : kind === "diamond" ? p.diamond(x, y) : p.check(x, y, C.green, 2));

  p.g = (x, y, inner) => `<g transform="translate(${n2(x)} ${n2(y)})">${inner}</g>`;
  p.C = C; p.z = z; p.v = v;
  return p;
}

// ---------------------------------------------------------------------------
// 5. The track: three brackets, seven nodes, the dashed return. This is the
//    one element that appears in every graphic.
// ---------------------------------------------------------------------------

// o: { top, bottom (bracket y), nodeY, returnY, state(n), heavy: layer|null,
//      tapEnd, from7 (y overrides for the tall systems view), loopStrong }
function track(p, o) {
  const { C, v } = p, G = v.geo, wide = v.name === "wide";
  let s = "";
  const y = o.nodeY, rr = G.r + 3;
  // forward axis, drawn between node edges, with a head in each bracket gap
  for (let i = 0; i < 6; i++) {
    const a = G.nodes[i] + rr + (o.state(i + 1) === "focus" ? v.ring : 0);
    const b = G.nodes[i + 1] - rr - (o.state(i + 2) === "focus" ? v.ring : 0);
    s += p.ln(a, y, b, y, { s: C.t3 });
    if (G.layerOf[i] !== G.layerOf[i + 1]) {
      const mid = (G.brackets[G.layerOf[i]][1] + G.brackets[G.layerOf[i + 1]][0]) / 2;
      s += p.head(mid + (wide ? 4 : 3), y, "r", C.t3, wide ? 8 : 6);
    }
  }
  // brackets
  G.brackets.forEach((b, i) => {
    s += p.bracket(b[0], b[1], o.top, o.bottom, C.layer[i], o.heavy === i ? 3 : o.heavy == null ? 2 : 1.5);
  });
  // return: down from 7, back along the bottom, up into 1, 3, 4, 5, 6
  if (o.returnY) {
    const w = o.loopStrong ? 2 : 1.5;
    const x7 = G.nodes[6], x1 = G.nodes[0];
    const from7 = o.from7 != null ? o.from7 : y + G.r + (o.state(7) === "focus" ? v.ring + 2 : 2);
    s += p.path(`M${n2(x7)} ${n2(from7)}V${n2(o.returnY)}H${n2(x1)}`, { s: C.green, w, dash: DASH });
    [1, 3, 4, 5, 6].forEach((n) => {
      const x = G.nodes[n - 1];
      const end = o.tapEnd != null ? o.tapEnd : y + G.r + (o.state(n) === "focus" ? v.ring + 3 : 3);
      s += p.ln(x, o.returnY, x, end + 6, { s: C.green, w, dash: DASH }) + p.head(x, end, "u", C.green, wide ? 8 : 6.5);
    });
  }
  // nodes
  for (let n = 1; n <= 7; n++) s += p.node(G.nodes[n - 1], y, n, o.state(n));
  return s;
}

// compact locator strip used at the top of ledes and experiment details
function strip(p, y0, o) {
  const { C, v, z } = p, G = v.geo, wide = v.name === "wide";
  const labelY = y0 + (wide ? 15 : 11);
  const top = y0 + (wide ? 28 : 20), bh = wide ? 56 : 44;
  let s = "";
  LABELS.layers.forEach((L, i) => {
    const b = G.brackets[i], on = o.heavy == null || o.heavy === i;
    if (wide) {
      s += `<text x="${n2(b[0])}" y="${labelY}" class="fg-m fg-u" font-size="${z.m}" fill="${on ? C.t1 : C.t3}"><tspan fill="${C.accentText}">${L.number}</tspan> ${esc(L.name)}</text>`;
    } else {
      s += p.text((b[0] + b[1]) / 2, labelY, L.name, { c: "fg-m", z: z.m, f: on ? C.t1 : C.t3, a: "middle" });
    }
  });
  s += track(p, { top, bottom: top + bh, nodeY: top + bh / 2, returnY: top + bh + (wide ? 22 : 16), state: o.state, heavy: o.heavy, loopStrong: o.loopStrong });
  return { svg: s, h: (wide ? 28 : 20) + bh + (wide ? 26 : 20) };
}

// ---------------------------------------------------------------------------
// 6. Mini glyphs, one per experiment, 100 x 50, no text. They recur in the
//    layer ledes and in the systems view.
// ---------------------------------------------------------------------------

const GLYPH = {
  1: (p) => {
    const { C } = p;
    return p.rect(0, 10, 22, 30) + p.ln(5, 20, 17, 20, { w: 1, o: 0.6 }) + p.ln(5, 30, 17, 30, { w: 1, o: 0.6 }) +
      p.arrow(27, 25, 52, 25) + p.ln(56, 25, 87, 10) + p.ln(56, 25, 87, 40, { dash: DOT }) +
      p.circ(92, 8, 4.5, { fill: C.nodeFill, s: null }) + p.circ(92, 42, 4.5, { dash: DOT });
  },
  2: (p) => {
    const { C } = p;
    const div = new Set(["1-1", "3-2"]);
    let s = "";
    [5, 14, 23, 32, 41].forEach((y, r) => [0, 37, 74].forEach((x, c) => {
      s += div.has(`${r}-${c}`) ? p.bar(x, y, 15, 4, C.accentText) : p.bar(x, y, 26, 4, C.t3);
    }));
    return s;
  },
  3: (p) => {
    const { C } = p;
    const q = [[8, 14], [44, 6], [30, 42], [68, 30], [94, 10]];
    return [[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => p.edge(q[a], q[b], 5.5)).join("") +
      p.edge(q[3], q[4], 5.5, { dash: DOT, s: C.accentText }) +
      q.slice(0, 4).map((c) => p.circ(c[0], c[1], 4.5)).join("") + p.circ(94, 10, 4.5, { dash: DOT, s: C.accentText });
  },
  4: (p) => {
    const { C } = p;
    return [0, 18, 36].map((x) => p.rect(x, 19, 12, 12)).join("") + p.ln(12, 25, 18, 25) + p.ln(30, 25, 36, 25) +
      p.ln(48, 25, 54, 25) + p.ln(60, 4, 60, 46, { s: C.accentText, w: 2 }) + p.arrow(64, 25, 78, 25) + p.circ(88, 25, 8);
  },
  5: (p) => {
    const { C } = p;
    const xs = [6, 36, 66, 96];
    return xs.slice(0, 3).map((x, i) => p.ln(x + 5, 34, xs[i + 1] - 5, 34)).join("") +
      p.circ(6, 34, 4, { fill: C.nodeFill, s: null }) + xs.slice(1).map((x) => p.circ(x, 34, 4)).join("") +
      [21, 81].map((x) => p.path(`M${x - 5} 12H${x + 5}L${x} 25Z`, { fill: C.accentText, s: null })).join("");
  },
  6: (p) => {
    const { C } = p;
    return [0, 37, 74].map((x) => p.rect(x, 26, 26, 18)).join("") + p.ln(26, 35, 37, 35) + p.ln(63, 35, 74, 35) +
      p.path("M0 20V14H100V20") + p.ln(50, 9, 50, 14) + p.circ(50, 5, 4, { fill: C.nodeFill, s: null });
  },
  7: (p) => {
    const { C } = p;
    return [8, 25, 42].map((y) => p.bar(0, y - 3, 38, 6, C.t3)).join("") +
      p.check(46, 8) + p.cross(46, 25, C.accentText) + p.check(46, 42) +
      p.ln(64, 25, 86, 25, { s: C.green, dash: DASH }) + p.head(94, 25, "r", C.green);
  },
};

// ---------------------------------------------------------------------------
// 7. Panel schematics, 260 x 116, one per experiment and sub-block:
//    F = failure pattern, P = the probe, G = passing the bar.
// ---------------------------------------------------------------------------

const W = LABELS.s;
const sheet = (p, x, y, w, h, rows) => {
  let s = p.rect(x, y, w, h);
  for (let i = 0; i < rows; i++) {
    const yy = y + 12 + (i * (h - 24)) / Math.max(rows - 1, 1);
    s += p.ln(x + 8, yy, x + w - 8, yy, { w: 1, o: 0.6 });
  }
  return s;
};
const box = (p, x, y, w, h, label) => p.rect(x, y, w, h) + p.lab(x + w / 2, y + h / 2 + p.labMid, label, "middle");

const SCHEMA = {
  1: {
    F: (p) => {
      const { C } = p;
      return [18, 49, 80].map((y) => p.rect(4, y, 18, 18)).join("") +
        [27, 58, 89].map((y) => p.ln(22, y, 60, 58, { w: 1, o: 0.6 })).join("") + p.arrow(60, 58, 86, 58) +
        p.ln(92, 96, 252, 96, { w: 1, o: 0.5 }) + p.path("M92 96C132 96 146 30 172 30C198 30 212 96 252 96") +
        p.circ(172, 30, 5, { fill: C.nodeFill, s: null }) + p.lab(172, 114, W.average, "middle") +
        p.circ(222, 82, 5, { s: C.accentText }) + p.lab(232, 72, W.yours);
    },
    P: (p) =>
      p.path("M16 28V22H60V78H54") + sheet(p, 10, 28, 44, 56, 4) + p.arrow(66, 56, 146, 56) +
      p.ln(150, 56, 209, 29) + p.ln(150, 56, 209, 83) + p.circ(215, 26, 6) + p.circ(215, 86, 6) +
      p.lab(196, 61, "?", "middle") + p.lab(140, 14, W.oneDecision, "middle") + p.lab(4, 112, W.writtenSurfaces),
    G: (p) => {
      const { C } = p;
      return p.path("M18 12V6H106V80H100") + p.path("M12 18V12H100V86H94") + p.rect(6, 18, 88, 74) +
        [37, 55, 73].map((y) => p.bar(17, y - 3, 6, 6, C.accentText) + p.ln(30, y, 82, y, { o: 0.8 })).join("") +
        p.arrow(112, 50, 158, 50) + p.ln(162, 50, 213, 25) + p.ln(162, 50, 213, 75, { dash: DOT }) +
        p.circ(219, 22, 6, { fill: C.nodeFill, s: null }) + p.circ(219, 78, 6, { dash: DOT }) + p.lab(6, 112, W.positions);
    },
  },
  2: {
    F: (p) => {
      const { C } = p;
      return p.lab(0, 58 + p.labMid, W.customer) + p.ln(74, 55, 127, 20, { dash: DOT }) + p.ln(74, 61, 127, 96, { dash: DOT }) + p.arrow(74, 58, 128, 58) +
        p.rect(130, 4, 44, 28) + p.rect(130, 44, 44, 28, { w: 2 }) + p.rect(130, 84, 44, 28) +
        p.circ(152, 18, 7, { fill: C.line, s: null }) + p.bar(145, 51, 14, 14) + p.path("M152 90L160 105H144Z", { fill: C.line, s: null }) +
        p.lab(184, 18 + p.labMid, W.crm) + p.lab(184, 58 + p.labMid, W.billing) + p.lab(184, 98 + p.labMid, W.support);
    },
    P: (p) => {
      const { C } = p;
      const div = new Set(["0-1", "2-2", "3-1", "3-2", "6-2", "8-1"]);
      let s = p.lab(0, 12, W.schema) + p.lab(98, 12, W.crm) + p.lab(176, 12, W.docs);
      for (let r = 0; r < 10; r++) [0, 98, 176].forEach((x, c) => {
        const y = 24 + r * 9.2;
        s += div.has(`${r}-${c}`) ? p.bar(x, y, 42, 4, C.accentText) : p.bar(x, y, 70, 4, C.t3);
      });
      return s;
    },
    G: (p) => {
      const { C } = p;
      return p.rect(0, 40, 56, 36) + p.rect(96, 22, 68, 72) + p.bar(96, 22, 68, 12, C.line, 0.3) +
        [48, 60, 72].map((y) => p.ln(106, y, 154, y, { w: 1, o: 0.6 })).join("") + p.circ(152, 84, 4, { fill: C.accentText, s: null }) +
        p.rect(204, 24, 52, 28) + p.rect(204, 64, 52, 28) + p.arrow(56, 58, 94, 58) +
        p.ln(164, 58, 184, 58) + p.ln(184, 38, 184, 78) + p.arrow(184, 38, 202, 38) + p.arrow(184, 78, 202, 78) +
        p.lab(130, 12, W.contract, "middle") + p.lab(0, 96, W.producer) + p.lab(256, 110, W.consumers, "end");
    },
  },
  3: {
    F: (p) => {
      const { C } = p;
      const q = { A: [20, 30], B: [84, 16], Cc: [58, 84], D: [138, 60], E: [206, 28], F: [216, 96] };
      return [["A", "B"], ["A", "Cc"], ["B", "D"], ["Cc", "D"], ["D", "F"]].map(([a, b]) => p.edge(q[a], q[b], 7.5)).join("") +
        p.edge(q.D, q.E, 7.5, { dash: DOT, s: C.accentText, w: 2 }) +
        ["A", "B", "Cc", "D", "F"].map((k) => p.circ(q[k][0], q[k][1], 6)).join("") +
        p.circ(206, 28, 6, { dash: DOT, s: C.accentText }) + p.lab(160, 32, "?", "middle") + p.lab(258, 62, W.invented, "end");
    },
    P: (p) => {
      const { C } = p;
      const q = [[8, 30], [52, 8], [100, 34], [30, 76], [84, 80]];
      const graph = (ox, edges, extra) =>
        p.g(ox, 24, edges.map(([a, b]) => p.edge(q[a], q[b], 7)).join("") + extra + q.map((c) => p.circ(c[0], c[1], 5.5)).join(""));
      return p.lab(0, 12, W.agent) + p.lab(146, 12, W.analyst) +
        graph(0, [[0, 1], [1, 2], [0, 3], [2, 4]], p.edge(q[1], q[4], 7, { dash: DOT, s: C.accentText, w: 2 })) +
        graph(146, [[0, 1], [1, 2], [0, 3], [2, 4]], p.edge(q[3], q[4], 7, { w: 2.5 })) +
        p.lab(127, 72, "≠", "middle");
    },
    G: (p) => {
      const { C } = p;
      const q = [[26, 34], [74, 22], [50, 84], [108, 64], [132, 30]];
      return p.rect(4, 6, 150, 104, { s: C.accentText, w: 2 }) +
        [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]].map(([a, b]) => p.edge(q[a], q[b], 7)).join("") +
        q.map((c) => p.circ(c[0], c[1], 5.5)).join("") +
        p.ln(140, 30, 196, 30, { dash: DOT }) + p.circ(204, 30, 5.5, { dash: DOT }) + p.lab(166, 66, W.notLegal);
    },
  },
  4: {
    F: (p) =>
      p.path("M0 70L12 52L22 66L34 40L46 74L58 56L70 62L82 34L94 68L106 50L118 58") + p.arrow(124, 58, 145, 58) +
      p.circ(160, 58, 12) + p.lab(160, 58 + p.labMid, "?", "middle") + p.ln(171, 51, 190, 37) + p.ln(171, 65, 190, 81) +
      p.lab(196, 37, W.signal) + p.lab(196, 91, W.noise) + p.lab(150, 34, W.agent, "middle"),
    P: (p) => {
      const { C } = p;
      const kinds = ["sq", "ci", "sq", "sq", "ci"];
      let s = "";
      [12, 34, 56, 78, 100].forEach((y, i) => {
        s += p.bar(0, y - 3, 100, 6, C.t3) + p.ln(108, y, 138, y, { dash: DOT, w: 1 });
        s += kinds[i] === "sq" ? p.bar(146, y - 6, 12, 12, C.accentText) : p.circ(152, y, 6);
      });
      return s + p.lab(170, 12 + p.labMid, W.deterministic) + p.lab(170, 34 + p.labMid, W.judgment);
    },
    G: (p) => {
      const { C } = p;
      return [0, 30, 60].map((x) => p.rect(x, 48, 20, 20)).join("") + p.ln(20, 58, 30, 58) + p.ln(50, 58, 60, 58) + p.arrow(80, 58, 104, 58) +
        p.ln(110, 18, 110, 108, { s: C.accentText, w: 2 }) + p.lab(110, 11, W.boundary, "middle") +
        [124, 134, 144].map((x) => p.bar(x, 48, 5, 20, C.t3)).join("") + p.arrow(156, 58, 184, 58) + p.circ(198, 58, 12) +
        p.lab(0, 92, W.detPipeline[0]) + p.lab(0, 110, W.detPipeline[1]) + p.lab(198, 96, W.agent, "middle") + p.lab(122, 41, W.queue);
    },
  },
  5: {
    F: (p) => {
      const xs = [108, 144, 180, 216, 252];
      return p.rect(0, 14, 70, 88) + [30, 58, 86].map((y) => p.ln(10, y, 60, y, { w: 1, o: 0.6 })).join("") +
        [44, 72].map((y) => p.ln(10, y, 28, y, { w: 1, o: 0.6 }) + p.ln(34, y, 60, y, { dash: DOT, w: 1.5 })).join("") +
        p.arrow(76, 58, 98, 58) +
        xs.slice(0, 4).map((x, i) => p.ln(x + 6, 58, xs[i + 1] - 6, 58, i % 2 ? { dash: DOT } : {})).join("") +
        xs.map((x) => p.circ(x, 58, 5)).join("") + p.lab(198, 86, W.gap, "middle");
    },
    P: (p) => {
      const { C } = p;
      const xs = [8, 56, 104, 152, 200];
      return xs.slice(0, 4).map((x, i) => p.ln(x + 7, 72, xs[i + 1] - 7, 72)).join("") +
        p.circ(8, 72, 6, { fill: C.nodeFill, s: null }) + xs.slice(1).map((x) => p.circ(x, 72, 6)).join("") +
        [80, 176].map((x) => p.path(`M${x - 7} 46H${x + 7}L${x} 62Z`, { fill: C.accentText, s: null }) + p.lab(x, 36, W.rescue, "middle")).join("") +
        p.ln(232, 60, 232, 84, { w: 2 }) + p.ln(241, 60, 241, 84, { w: 2 }) + p.lab(258, 106, W.count, "end") + p.lab(0, 106, W.docsOnly);
    },
    G: (p) => {
      const { C } = p;
      const xs = [50, 98, 146, 194];
      return p.lab(0, 58 + p.labMid, W.inp) + p.arrow(26, 58, 43, 58) +
        xs.slice(0, 3).map((x, i) => p.ln(x + 6, 58, xs[i + 1] - 6, 58)).join("") + xs.map((x) => p.circ(x, 58, 5, { fill: C.nodeFill, s: null })).join("") +
        p.arrow(200, 58, 224, 58) + p.lab(258, 58 + p.labMid, W.out, "end") +
        p.ln(170, 42, 170, 74, { s: C.accentText, w: 2 }) + p.lab(170, 30, W.stopAsk, "middle") +
        p.path("M98 66V98H46", { s: C.green, dash: DASH }) + p.head(39, 98, "l", C.green) + sheet(p, 10, 84, 26, 28, 2) + p.lab(106, 108, W.foldBack);
    },
  },
  6: {
    F: (p) =>
      box(p, 0, 12, 78, 32, W.cause) + box(p, 91, 44, 78, 32, W.action) + box(p, 182, 76, 78, 32, W.outcome) +
      p.ln(78, 30, 91, 58, { dash: DOT }) + p.ln(169, 62, 182, 90, { dash: DOT }) +
      p.check(62, 6) + p.check(153, 38) + p.check(244, 70),
    P: (p) =>
      box(p, 0, 52, 72, 32, W.cause) + box(p, 94, 52, 72, 32, W.action) + box(p, 188, 52, 72, 32, W.outcome) +
      p.ln(72, 68, 94, 68) + p.ln(166, 68, 188, 68) + p.lab(83, 61, "?", "middle") + p.lab(177, 61, "?", "middle") +
      p.path("M1 44V30H259V44", { dash: DOT }) + p.lab(130, 20, W.ownerQ, "middle"),
    G: (p) => {
      const { C } = p;
      return p.circ(130, 10, 8, { fill: C.nodeFill, s: null }) + p.lab(146, 10 + p.labMid, W.owner) + p.ln(130, 18, 130, 28) + p.path("M1 38V28H259V38") +
        box(p, 0, 44, 72, 32, W.cause) + box(p, 94, 44, 72, 32, W.action) + box(p, 188, 44, 72, 32, W.outcome) +
        p.arrow(72, 60, 93, 60) + p.arrow(166, 60, 187, 60) +
        p.rect(30, 102, 12, 12) + p.rect(124, 102, 12, 12) + p.arrow(36, 102, 36, 78) + p.arrow(130, 102, 130, 78) + p.lab(146, 114, W.results);
    },
  },
  7: {
    F: (p) =>
      p.path("M6 78L34 62L56 70L88 48L114 58L144 36L174 46L204 24") + p.ln(6, 92, 214, 92, { dash: DOT }) + p.ln(6, 14, 6, 92, { dash: DOT }) +
      p.lab(232, 36, "?", "middle") + p.lab(4, 113, W.noBaseline),
    P: (p) => {
      const { C } = p;
      return p.cross(2, 58, C.accentText, 2) + p.ln(20, 58, 54, 58) +
        [14, 42, 70].map((y) => p.ln(54, 58, 106, y, { dash: DOT }) + p.circ(113, y, 5)).join("") +
        p.ln(54, 58, 106, 100) + p.circ(113, 100, 5, { fill: C.nodeFill, s: null }) +
        p.lab(126, 14 + p.labMid, W.customer) + p.lab(126, 42 + p.labMid, W.escalation) + p.lab(126, 70 + p.labMid, W.noticed) + p.lab(126, 100 + p.labMid, W.feedbackLoop);
    },
    G: (p) => {
      const { C } = p;
      return [14, 38, 62, 86].map((y, i) => p.bar(0, y - 3, 96, 6, C.t3) + (i === 2 ? p.cross(108, y, C.accentText, 2) : p.check(107, y))).join("") +
        p.ln(128, 62, 172, 62, { s: C.green, dash: DASH }) + p.head(181, 62, "r", C.green) +
        p.bracket(190, 248, 42, 82, C.accentText, 2, 7) + p.circ(219, 62, 10, { fill: C.nodeFill, s: null }) +
        p.lab(0, 114, W.gradedCases) + p.lab(219, 104, W.traced, "middle");
    },
  },
};

// ---------------------------------------------------------------------------
// 8. Compositions.
// ---------------------------------------------------------------------------

const E = LABELS.experiments;
const allSolid = () => "solid";

// ---- 8.1 Overview ----------------------------------------------------------

function overviewWide(p) {
  const { C, z, v } = p, G = v.geo;
  let s = "";
  LABELS.layers.forEach((L, i) => {
    const x = G.brackets[i][0] + 2;
    s += p.text(x, 18, L.number, { c: "fg-m", z: z.m, f: C.accentText });
    s += p.text(x, 52, L.name, { c: "fg-d", z: z.d1, f: C.t1 });
    s += p.lines(x, 82, L.descriptorCol, { c: "fg-b fg-i", z: z.bL, f: C.t2, lh: 23 });
    s += p.lines(x, 136, L.tagline, { z: z.b, f: C.t3, lh: 21 });
  });
  s += track(p, { top: 200, bottom: 264, nodeY: 232, returnY: 290, state: allSolid, heavy: null });
  s += p.text(G.x1, 324, LABELS.overviewNote, { c: "fg-b fg-i", z: z.b, f: C.t3 });
  s += p.text(G.x2, 324, LABELS.loopNote, { c: "fg-b fg-i", z: z.b, f: C.green, a: "end" });
  return { body: s, H: 334 };
}

function overviewNarrow(p) {
  const { C, z, v } = p, G = v.geo;
  const st = strip(p, 0, { state: allSolid, heavy: null });
  let s = st.svg, y = st.h + 14;
  s += p.text(G.x1, y, LABELS.loopNote, { c: "fg-b fg-i", z: z.bS, f: C.green });
  y += 22;
  LABELS.layers.forEach((L, i) => {
    const h = 86 + L.taglineNarrow.length * v.lh;
    s += p.bracket(G.x1, G.x2, y, y + h, C.layer[i], 2, 9);
    s += p.text(30, y + 24, L.number, { c: "fg-m", z: z.m, f: C.accentText });
    s += p.text(60, y + 28, L.name, { c: "fg-d", z: z.d1, f: C.t1 });
    s += p.text(30, y + 54, L.descriptor, { c: "fg-b fg-i", z: z.bL, f: C.t2 });
    s += p.lines(30, y + 77, L.taglineNarrow, { z: z.b, f: C.t3 });
    y += h;
    if (i < 2) { s += p.arrow(G.x1 + 31, y + 5, G.x1 + 31, y + 23, { s: C.t3 }); y += 28; }
  });
  return { body: s, H: y + 4 };
}

// ---- 8.2 Layer ledes -------------------------------------------------------

function ledeWide(p, li) {
  const { C, z, v } = p, G = v.geo, L = LABELS.layers[li];
  const exps = E.filter((e) => e.layer === li);
  const st = strip(p, 0, { state: (n) => (G.layerOf[n - 1] === li ? "solid" : "ghost"), heavy: li });
  let s = st.svg;
  const yb = st.h + 20, xl = 70, xr = 890;
  s += p.text(xl, yb + 40, L.number, { c: "fg-m", z: z.m, f: C.accentText });
  s += p.text(xl + 34, yb + 42, L.name, { c: "fg-d", z: z.d1, f: C.t1 });
  s += p.text(xr, yb + 42, L.descriptor, { c: "fg-b fg-i", z: z.bL, f: C.t2, a: "end" });
  s += p.text(xl, yb + 70, L.taglineLine, { z: z.b, f: C.t3 });
  const yc = yb + 88;
  s += p.hair(xl, yc, xr, yc);
  const cw = (xr - xl) / exps.length;
  let ch;
  exps.forEach((e, i) => {
    const x0 = xl + i * cw;
    if (cw > 300) {
      // wide cell: node, text to its right, glyph at the far right
      ch = 112;
      const tx = x0 + (i ? 24 : 0);
      if (i) s += p.hair(x0, yc + 18, x0, yc + ch - 6);
      s += p.node(tx + 17, yc + 44, e.n, "solid");
      s += p.text(tx + 48, yc + 40, e.name, { c: "fg-d", z: z.d3, f: C.t1 });
      s += p.text(tx + 48, yc + 66, e.question.join(" "), { c: "fg-b fg-i", z: z.b, f: C.t2 });
      s += p.diamond(tx + 49, yc + 94) + p.text(tx + 68, yc + 100, e.probe, { c: "fg-b fg-i", z: z.b, f: C.accentText });
      s += p.g(x0 + cw - 100 - (i === exps.length - 1 ? 0 : 24), yc + 34, GLYPH[e.n](p));
    } else {
      // narrow cell: node and glyph on one row, text stacked below
      ch = 268;
      const tx = x0 + (i ? 18 : 0);
      if (i) s += p.hair(x0, yc + 18, x0, yc + ch - 6);
      s += p.node(tx + 17, yc + 44, e.n, "solid");
      s += p.g(tx + 62, yc + 19, GLYPH[e.n](p));
      s += p.lines(tx, yc + 98, e.nameLines, { c: "fg-d", z: z.d3, f: C.t1, lh: 23 });
      s += p.lines(tx, yc + 174, e.question, { c: "fg-b fg-i", z: z.b, f: C.t2, lh: 21 });
      s += p.diamond(tx + 1, yc + 224) + p.lines(tx + 20, yc + 230, e.probeLines, { c: "fg-b fg-i", z: z.b, f: C.accentText, lh: 21 });
    }
  });
  const bottom = yc + ch + 10;
  s += p.bracket(G.x1, G.x2, yb, bottom, C.layer[li], 3, 14);
  return { body: s, H: bottom + 4 };
}

function ledeNarrow(p, li) {
  const { C, z, v } = p, G = v.geo, L = LABELS.layers[li];
  const exps = E.filter((e) => e.layer === li);
  const st = strip(p, 0, { state: (n) => (G.layerOf[n - 1] === li ? "solid" : "ghost"), heavy: li });
  let s = st.svg;
  const yb = st.h + 12;
  s += p.text(30, yb + 26, L.number, { c: "fg-m", z: z.m, f: C.accentText });
  s += p.text(60, yb + 30, L.name, { c: "fg-d", z: z.d1, f: C.t1 });
  s += p.text(30, yb + 56, L.descriptor, { c: "fg-b fg-i", z: z.bL, f: C.t2 });
  s += p.lines(30, yb + 79, L.taglineNarrow, { z: z.b, f: C.t3 });
  let y = yb + 79 + (L.taglineNarrow.length - 1) * v.lh + 16;
  exps.forEach((e) => {
    s += p.hair(30, y, 310, y);
    const q = e.questionNarrow || e.question;
    s += p.node(43, y + 30, e.n, "solid");
    s += p.lines(68, y + 28, e.nameLines, { c: "fg-d", z: z.d3, f: C.t1, lh: 21 });
    let yy = y + 28 + (e.nameLines.length - 1) * 21 + 22;
    s += p.lines(68, yy, q, { c: "fg-b fg-i", z: z.b, f: C.t2 });
    yy += (q.length - 1) * v.lh + 23;
    s += p.diamond(69, yy - 5) + p.text(86, yy, e.probe, { c: "fg-b fg-i", z: z.b, f: C.accentText });
    y = yy + 16;
  });
  s += p.bracket(G.x1, G.x2, yb, y + 2, C.layer[li], 3, 9);
  return { body: s, H: y + 6 };
}

// ---- 8.3 Experiment details ------------------------------------------------

const PANEL = { F: ["cross", "failureLabel", "failure"], P: ["diamond", null, "procedure"], G: ["check", "goodLabel", "good"] };

// one sub-block: marker + eyebrow, schematic, caption
function panel(p, kind, e, x, y, w, withSchematic = true) {
  const { C, z, v } = p;
  const [mark, labelKey, capKey] = PANEL[kind];
  const isProbe = kind === "P";
  const ix = isProbe ? x + 16 : x;
  const capY = withSchematic ? y + 180 : y + 44;
  const h = capY - y + (e[capKey].length - 1) * v.lh + 16;
  let s = "";
  if (isProbe) s += p.bar(x, y - 14, w, h + 14, C.line, C.washOpacity) + p.ln(x + 1, y - 14, x + 1, y + h, { s: C.focus, w: 2 });
  s += p.marker(mark, ix, y + 10);
  s += p.text(ix + 19, y + 15.5, isProbe ? e.probe : LABELS[labelKey], { c: "fg-m fg-u", z: z.m, f: isProbe ? C.accentText : kind === "G" ? C.green : C.t3 });
  if (withSchematic) s += p.g(ix, y + 36, SCHEMA[e.n][kind](p));
  s += p.lines(ix, capY, e[capKey], { z: z.b, f: C.t2 });
  return { svg: s, h };
}

function detailWide(p, e) {
  const { C, z } = p;
  const st = strip(p, 0, { state: (n) => (n === e.n ? "focus" : "ghost"), heavy: e.layer, loopStrong: e.n === 7 });
  let s = st.svg;
  const y0 = st.h + 16;
  s += p.text(44, y0 + 16, `${LABELS.experimentWord} ${e.n}`, { c: "fg-m fg-u", z: z.m, f: C.accentText });
  s += p.text(44, y0 + 46, e.name, { c: "fg-d", z: z.d2, f: C.t1 });
  s += p.hair(44, y0 + 64, 916, y0 + 64);
  const yp = y0 + 98;
  const a = panel(p, "F", e, 44, yp, 256), b = panel(p, "P", e, 316, yp, 328), c = panel(p, "G", e, 660, yp, 256);
  s += a.svg + b.svg + c.svg;
  return { body: s, H: yp + Math.max(a.h, b.h, c.h) + 4 };
}

function detailNarrow(p, e) {
  const { C, z, v } = p, G = v.geo;
  const st = strip(p, 0, { state: (n) => (n === e.n ? "focus" : "ghost"), heavy: e.layer, loopStrong: e.n === 7 });
  let s = st.svg;
  let y = st.h + 22;
  s += p.text(G.x1, y, `${LABELS.experimentWord} ${e.n}`, { c: "fg-m fg-u", z: z.m, f: C.accentText });
  s += p.lines(G.x1, y + 27, e.nameLines, { c: "fg-d", z: z.d2, f: C.t1, lh: 25 });
  y += 27 + (e.nameLines.length - 1) * 25 + 16;
  s += p.hair(G.x1, y, G.x2, y);
  y += 18;
  // On a phone only the probe keeps its schematic; the other two are text.
  const a = panel(p, "F", e, G.x1, y, 316, false); s += a.svg; y += a.h + 24;
  const b = panel(p, "P", e, G.x1, y, 316, true); s += b.svg; y += b.h + 20;
  const c = panel(p, "G", e, G.x1, y, 316, false); s += c.svg; y += c.h;
  return { body: s, H: y };
}

// ---- 8.4 Systems view ------------------------------------------------------

function systemsWide(p) {
  const { C, z, v } = p, G = v.geo;
  let s = "";
  LABELS.layers.forEach((L, i) => {
    const x = G.brackets[i][0] + 2;
    s += p.text(x, 18, L.number, { c: "fg-m", z: z.m, f: C.accentText });
    s += p.text(x, 48, L.name, { c: "fg-d", z: z.d2, f: C.t1 });
    s += p.lines(x, 74, L.descriptorCol, { c: "fg-b fg-i", z: z.b, f: C.t2, lh: 21 });
    s += p.lines(x, 124, L.tagline, { z: z.bS, f: C.t3, lh: 20 });
  });
  const top = 184, bottom = 520, nodeY = 218;
  s += track(p, { top, bottom, nodeY, returnY: 552, state: allSolid, heavy: null, tapEnd: 500, from7: 492, loopStrong: true });
  E.forEach((e) => {
    const cx = G.nodes[e.n - 1];
    s += p.lines(cx, 262, e.colName, { c: "fg-d", z: z.d4, f: C.t1, lh: 20, a: "middle" });
    s += p.g(cx - 50, 318, GLYPH[e.n](p));
    s += p.diamond(cx - 5, 390);
    s += p.lines(cx, 416, e.colProbe, { c: "fg-b fg-i", z: z.b, f: C.accentText, lh: 21, a: "middle" });
    const pb = e.n === 7 ? LABELS.loopSource : e.pointsBack;
    if (pb) s += p.lines(cx, pb.length === 1 ? 486 : 466, pb, { c: "fg-b fg-i", z: z.bS, f: C.green, lh: 20, a: "middle" });
  });
  s += p.text(G.x2, 582, LABELS.loopNote, { c: "fg-b fg-i", z: z.b, f: C.green, a: "end" });
  return { body: s, H: 592 };
}

function systemsNarrow(p) {
  const { C, z, v } = p, G = v.geo;
  const bus = 27, nx = 54, tx = 78;
  let s = "", y = 2;
  const nodeY = {};
  LABELS.layers.forEach((L, li) => {
    const yTop = y;
    s += p.text(tx, y + 24, L.number, { c: "fg-m", z: z.m, f: C.accentText });
    s += p.text(tx + 28, y + 28, L.name, { c: "fg-d", z: z.d1, f: C.t1 });
    s += p.text(tx, y + 53, L.descriptor, { c: "fg-b fg-i", z: z.bL, f: C.t2 });
    s += p.lines(tx, y + 75, L.taglineNarrow, { z: z.b, f: C.t3 });
    y += 75 + (L.taglineNarrow.length - 1) * v.lh + 14;
    E.filter((e) => e.layer === li).forEach((e) => {
      s += p.hair(tx, y, 314, y);
      nodeY[e.n] = y + 30;
      s += p.lines(tx, y + 28, e.nameLines, { c: "fg-d", z: z.d3, f: C.t1, lh: 21 });
      let yy = y + 28 + (e.nameLines.length - 1) * 21 + 22;
      s += p.diamond(tx + 1, yy - 5) + p.text(tx + 18, yy, e.probe, { c: "fg-b fg-i", z: z.b, f: C.accentText });
      const pb = e.n === 7 ? LABELS.loopSourceLine : e.pointsBackLine ? `${e.pointsBackLine} ${LABELS.pointsHere}` : null;
      if (pb) { yy += 20; s += p.text(tx, yy, pb, { c: "fg-b fg-i", z: z.bS, f: C.green }); }
      y = yy + 16;
    });
    s += p.bracket(G.x1, G.x2, yTop, y, C.layer[li], 2, 9);
    y += 26;
  });
  const H = y - 22;
  // forward axis down the node column
  for (let n = 1; n < 7; n++) {
    const a = nodeY[n] + G.r + 3, b = nodeY[n + 1] - G.r - 3;
    if (G.layerOf[n - 1] !== G.layerOf[n]) s += p.arrow(nx, a, nx, b, { s: C.t3 });
    else s += p.ln(nx, a, nx, b, { s: C.t3 });
  }
  // feedback bus: out of 7, up the left edge, into 6, 5, 4, 3 and 1
  s += p.path(`M${nx - G.r - 2} ${n2(nodeY[7])}H${bus}V${n2(nodeY[1])}`, { s: C.green, w: 2, dash: DASH });
  [1, 3, 4, 5, 6].forEach((n) => { s += p.ln(bus, nodeY[n], nx - G.r - 9, nodeY[n], { s: C.green, w: 2 }) + p.head(nx - G.r - 3, nodeY[n], "r", C.green, 7); });
  for (let n = 1; n <= 7; n++) s += p.node(nx, nodeY[n], n, "solid");
  return { body: s, H };
}

// ---------------------------------------------------------------------------
// 9. Files.
// ---------------------------------------------------------------------------

const CSS =
  ".fg-d{font-family:var(--font-display,Fraunces),Georgia,'Times New Roman',serif;font-weight:600;letter-spacing:-.02em}" +
  ".fg-b{font-family:var(--font-body,Newsreader),Georgia,'Times New Roman',serif}" +
  ".fg-i{font-style:italic}" +
  ".fg-m{font-family:var(--font-mono,'JetBrains Mono'),ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}" +
  ".fg-u{text-transform:uppercase;letter-spacing:.06em}";

function svg(slug, W_, built, title, desc, theme) {
  const pad = theme.ground ? (W_ > 500 ? 32 : 14) : 0;
  const H = Math.ceil(built.H);
  const ground = theme.ground ? `<rect x="${-pad}" y="${-pad}" width="${W_ + 2 * pad}" height="${H + 2 * pad}" fill="${theme.ground}"/>\n` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${W_ + 2 * pad} ${H + 2 * pad}" role="img" aria-labelledby="${slug}-title ${slug}-desc">
<title id="${slug}-title">${esc(title)}</title>
<desc id="${slug}-desc">${esc(desc)}</desc>
<style>${CSS}</style>
${ground}${built.body}
</svg>
`;
}

const layerList = "Content (experiments 1 and 2), Domain (experiment 3) and Operations (experiments 4 to 7)";
const loopDesc = "A dashed return line runs from experiment 7 back to experiments 1, 3, 4, 5 and 6.";

// `only` forces every graphic into one theme (used by --full-cream).
function buildAll(only) {
  const files = [];
  const add = (group, slug, variant, themeArg, fn, title, desc) => {
    const themeName = only || themeArg;
    const theme = THEMES[themeName], v = V[variant];
    const id = `fg-${slug}-${variant}${themeName === "ink" ? "" : "-" + themeName}`;
    const file = `${slug}-${variant}${themeName === "ink" ? "" : "-" + themeName}.svg`;
    files.push({ group, slug, variant, themeName, file, id, title, markup: svg(id, v.geo.W, fn(mk(theme, v)), title, desc, theme) });
  };

  const ovTitle = "Three layers of agent-readiness, in process order";
  const ovDesc = `Three bracketed layers in a row: Content, the objects agents access; Domain, the domain of interest; Operations, the envisioned output. Seven numbered experiments sit inside them: ${layerList}. ${loopDesc}`;
  for (const themeName of only ? [only] : ["ink", "cream"]) {
    add("overview", "overview", "wide", themeName, overviewWide, ovTitle, ovDesc);
    add("overview", "overview", "narrow", themeName, overviewNarrow, ovTitle, ovDesc);
  }

  LABELS.layers.forEach((L, li) => {
    const exps = E.filter((e) => e.layer === li);
    const title = `Layer ${L.number}, ${L.name}: ${L.descriptor.toLowerCase()}`;
    const desc = `Where the ${L.name} layer sits among the three layers, and the experiments it carries: ${exps.map((e) => `experiment ${e.n}, ${e.name}, tested with ${e.probe.toLowerCase()}`).join("; ")}.`;
    for (const themeName of only ? [only] : ["ink", "cream"]) {
      add("layer", `layer-${L.id}`, "wide", themeName, (p) => ledeWide(p, li), title, desc);
      add("layer", `layer-${L.id}`, "narrow", themeName, (p) => ledeNarrow(p, li), title, desc);
    }
  });

  E.forEach((e) => {
    const L = LABELS.layers[e.layer];
    const title = `Experiment ${e.n}, ${e.name}`;
    const desc = `Experiment ${e.n} of 7, in the ${L.name} layer. Failure pattern: ${e.failure.join(" ")} ${e.probe}: ${e.procedure.join(" ")} Passing the bar: ${e.good.join(" ")}`;
    for (const themeName of only ? [only] : ["ink", "cream"]) {
      add("experiment", `experiment-${e.n}`, "wide", themeName, (p) => detailWide(p, e), title, desc);
      add("experiment", `experiment-${e.n}`, "narrow", themeName, (p) => detailNarrow(p, e), title, desc);
    }
  });

  const syTitle = "The whole guide as one loop: three layers, seven experiments, one feedback path";
  const syDesc = `Process order runs through seven experiments in three layers: ${E.map((e) => `${e.n} ${e.name} (${e.probe.toLowerCase()})`).join(", ")}. Experiment 7 closes the loop: a wrong tradeoff points back at experiment 1, an invented relationship at 3, noise-chasing at 4, a rescue at 5 and an incoherent chain at 6.`;
  for (const themeName of only ? [only] : ["ink", "cream"]) {
    add("systems", "systems", "wide", themeName, systemsWide, syTitle, syDesc);
    add("systems", "systems", "narrow", themeName, systemsNarrow, syTitle, syDesc);
  }
  return files;
}

// ---- preview gallery -------------------------------------------------------

function preview(files) {
  const by = (slug, variant, themeName = "ink") => files.find((f) => f.slug === slug && f.variant === variant && f.themeName === themeName);
  const img = (f, w) => `<img src="../../public/field-guide/${f.file}" alt="${esc(f.title)}" style="width:${w}px">`;
  const shot = (name, label, w, inner) => `<figure class="shot" data-shot="${name}" style="width:${w}px"><figcaption>${label}</figcaption>${inner}</figure>`;
  const block = (slug, heading, note) => {
    const w = by(slug, "wide"), n = by(slug, "narrow");
    return `<section>
<h2>${esc(heading)}</h2>
<p class="note">${note} Files: <code>${w.file}</code>, <code>${n.file}</code>.</p>
${shot(`${slug}-1024-inline`, "Desktop column, 1024px. Inlined SVG: site fonts when this page can load them.", 1024, w.markup)}
${shot(`${slug}-725-img`, "Desktop reading measure, 725px. Loaded as an image: fallback fonts (Georgia, system mono).", 725, img(w, 725))}
<div class="pair">
${shot(`${slug}-340-inline`, "Phone, 340px. Inlined.", 340, n.markup)}
${shot(`${slug}-340-img`, "Phone, 340px. As an image, fallback fonts.", 340, img(n, 340))}
</div>
</section>`;
  };
  const ovc = by("overview", "wide", "cream"), ovcn = by("overview", "narrow", "cream");
  const sections = [
    `<section>
<h2>Two treatments of the overview</h2>
<p class="note">A: cream line work directly on the dark page (the treatment used for the whole set). B: an ivory plate set into the dark page, with ink and deep-red line work. Files: <code>${by("overview", "wide").file}</code>, <code>${ovc.file}</code>, <code>${by("overview", "narrow").file}</code>, <code>${ovcn.file}</code>.</p>
${shot("compare-a-1024", "A. On the page, 1024px.", 1024, img(by("overview", "wide"), 1024))}
${shot("compare-b-1024", "B. Ivory plate, 1024px.", 1024, ovc.markup)}
<div class="pair">
${shot("compare-a-340", "A. On the page, 340px.", 340, img(by("overview", "narrow"), 340))}
${shot("compare-b-340", "B. Ivory plate, 340px.", 340, ovcn.markup)}
</div>
</section>`,
    block("overview", "1. Overview: three layers", "Sits under the heading of the three-layers section."),
    ...LABELS.layers.map((L, i) => block(`layer-${L.id}`, `${i + 2}. Layer lede: ${L.name}`, `Leads the ${L.name} layer section.`)),
    ...E.map((e) => block(`experiment-${e.n}`, `${e.n + 4}. Experiment ${e.n}: ${e.name}`, `Sits inside experiment ${e.n}, after its intro paragraph.`)),
    block("systems", "12. Systems view: the whole thing as one loop", "Closes the three-layers section, after experiment 7."),
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Field Guide graphics preview</title>
<!-- Not deployed. Generated by build-field-guide-graphics.mjs; do not edit by hand. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=JetBrains+Mono&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap" rel="stylesheet">
<style>
  :root { --font-display: "Fraunces"; --font-body: "Newsreader"; --font-mono: "JetBrains Mono"; }
  body { margin: 0; padding: 48px 40px 120px; background: #0d0c0a; color: #ece6da; font: 17px/1.6 var(--font-body), Georgia, serif; }
  h1 { font: 600 40px/1.1 var(--font-display), Georgia, serif; color: #f7f3ec; margin: 0 0 12px; }
  h2 { font: 600 26px/1.2 var(--font-display), Georgia, serif; color: #f7f3ec; margin: 0 0 6px; }
  section { margin-top: 88px; border-top: 1px solid #272320; padding-top: 28px; }
  .note { margin: 0 0 8px; color: #d9d1c1; max-width: 80ch; }
  code { font: 14px var(--font-mono), ui-monospace, monospace; color: #e68a9b; }
  .shot { margin: 32px 0 0; padding: 0; }
  .shot figcaption { font: 12px/1.4 var(--font-mono), ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: #d9d1c1; margin-bottom: 18px; }
  .shot svg, .shot img { display: block; width: 100%; height: auto; }
  .pair { display: flex; gap: 64px; align-items: flex-start; }
</style>
</head>
<body>
<h1>Field Guide graphics</h1>
<p class="note">Every graphic at the desktop column width (1024px), the desktop reading measure (725px) and phone width (340px), on the page background #0d0c0a. The inlined copies pick up the site fonts through the CSS variables <code>--font-display</code>, <code>--font-body</code> and <code>--font-mono</code> (this page loads them from Google Fonts when online); the image copies show the fallback stack.</p>
${sections.join("\n")}
</body>
</html>
`;
}

// ---- write -----------------------------------------------------------------

const files = buildAll();
mkdirSync(OUT, { recursive: true });
for (const f of files) writeFileSync(join(OUT, f.file), f.markup);
writeFileSync(join(HERE, "field-guide-preview.html"), preview(files));
console.log(`wrote ${files.length} SVGs to public/field-guide/ and the preview gallery`);

// Optional: `--full-cream=<dir>` also writes the whole set in the ivory-plate
// treatment to <dir>, for comparison. Nothing in the repo depends on it.
const fullCream = process.argv.find((a) => a.startsWith("--full-cream="));
if (fullCream) {
  const dir = fullCream.split("=")[1];
  mkdirSync(dir, { recursive: true });
  const cream = buildAll("cream");
  for (const f of cream) writeFileSync(join(dir, f.file), f.markup);
  console.log(`wrote ${cream.length} cream-treatment SVGs to ${dir}`);
}
