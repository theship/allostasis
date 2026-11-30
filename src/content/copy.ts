// src/content/copy.ts
// Single source of truth for all site copy + per-route metadata.
//
// Positioning spine (build spec v2.1 — "the field-guide inversion"):
//   the vision gap / data objects / data contracts.
// The canonical long-form artifact is the Agent-Readiness Field Guide at
// /agent-readiness — three layers in process order, seven experiments. The homepage
// router: name the reader, state the thesis, point at the guide and the audit.
//
// Built routes: / (home), /agent-readiness (Field Guide), /about, /contact.

// ---------- Destinations ----------
export const routes = {
  home: "/",
  fieldGuide: "/agent-readiness",
  about: "/about",
  contact: "/contact",
};

// External destinations only. Nothing on the site links out to the Ghost blog
// any more: the "point of view" destination is the on-domain Field Guide
// (routes.fieldGuide), and the Writing nav item has been retired.
// NOTE: the /methods 301 in next.config.mjs still targets the Ghost Applied AI
// tag; see docs/ARCHITECTURE_DEVELOPMENT.md if that should move on-domain too.
export const links = {
  linkedin: "https://www.linkedin.com/in/jburdekin/",
};

// ---------- CTAs ----------
export const cta = {
  primaryLabel: "Request an Agent-Readiness Audit",
  auditShortLabel: "Request an Audit",
  fieldGuideLabel: "Read the Field Guide",
};

// ---------- Navigation ----------
// `external` items render with target="_blank" + rel="noopener noreferrer" + an affordance.
export const nav = [
  { label: "Home", href: routes.home, external: false },
  { label: "Field Guide", href: routes.fieldGuide, external: false },
  { label: "About", href: routes.about, external: false },
  { label: "Contact", href: routes.contact, external: false },
];

// ---------- Metadata (per built route) ----------
export const meta = {
  siteTitle: "Allostasis AI",
  // Search-snippet descriptions: kept under ~160 chars so Google doesn't truncate,
  // value proposition front-loaded, no em-dashes.
  siteDescription:
    "Your agents act on your data objects, and only on those. Where the objects don't carry your vision, agents guess. We find the vision gap and close it.",
  pages: {
    home: {
      title:
        "Allostasis · Agent-readiness for organizations that run agents on themselves",
      description:
        "For CTOs, platform leads, and founders running AI agents on their own org: where your data objects don't carry your vision, agents guess. We close that gap.",
    },
    about: {
      title: "About Julee Burdekin · Allostasis",
      description:
        "I find where a company's meaning breaks. I fix it, so the business can trust its own answers. Now its AI depends on the same thing.",
    },
    contact: {
      title: "Contact · Allostasis",
      description:
        "The first step toward an Agent-Readiness Audit: a fixed-scope diagnostic that shows you where your agents are guessing.",
    },
  },
};

// ---------- Engagement offers (SINGLE SOURCE OF TRUTH) ----------
// Rendered identically by the homepage (§4.3) and the Field Guide (§3.2 "How to
// work with us"). Do not fork this copy into either page.
export const offers = [
  {
    kicker: "01 · DIAGNOSTIC",
    name: "The Agent-Readiness Audit",
    body:
      "A fixed-scope, fixed-price diagnostic. You get: a scored map of all three layers against our rubric; the term diff run across your actual systems, with every divergence documented; a rescue-count baseline on named workflows; a map of which steps in those workflows are deterministic and currently left to agent judgment; and three data contracts your leadership needs to ratify to unblock the program. The fastest way to know where you stand.",
    // TODO(operator, P2): add duration ("N weeks") to this meta line when decided — do not invent.
    meta: "Fixed scope, fixed price",
  },
  {
    kicker: "02 · BUILD",
    name: "The Legibility Build",
    body:
      "A defined project to close the gaps the audit found: principles written to be cited, the vocabulary contracted and the domain model ratified and kept live as a control surface for agent reasoning, the deterministic boundary drawn and encoded as machinery, workflows rebuilt as execution surfaces from observed runs, and judgment ownership made explicit in the architecture. It integrates with whatever platform you run, and your team owns it after we leave. The project is scoped from the audit, and we bring in senior specialists as the work requires.",
    meta: "Defined project, scoped from the audit",
  },
  {
    kicker: "03 · RETAINER",
    name: "Fractional Knowledge Engineering",
    body:
      "Ongoing senior partnership for organizations scaling agent use, where the living ontology needs continuous architecture, governance, and evals.",
    meta: "Monthly retainer",
  },
];

// ---------- Home ----------
// Compresses to roughly two screens: hero → thesis → engage → closing CTA.
export const home = {
  hero: {
    headline: "An agent with a vision performs better",
    subhead:
      "Every agent builds a picture of how your organization works from the data objects it can reach. Where those objects don't carry your vision, the agent fills the gap with confident guesses, at scale. We map where your vision is leaking out of the objects your agents read, and what it takes to close the gap.",
    primaryCta: { label: cta.fieldGuideLabel, href: routes.fieldGuide },
    secondaryCta: { label: cta.primaryLabel, href: routes.contact },
  },

  thesis: {
    heading: "The vision gap",
    paragraphs: [
      "Everything valuable in your company begins as leadership vision. Bringing that vision to life generates data all over the org: specs, code, pipelines, CRM records, internal messages, support threads. Almost none of that data were designed to carry the vision along: the same entity is named three ways, definitions go stale at different rates in different systems, reasoning stays in someone's head while only the procedural steps are recorded. The data drift away from the original intent.",
      "Humans absorb drifts in judgment. Agents can't. They act on the data objects literally, at scale, and carry ambiguity downstream into further reasoning and tasks. We call the distance between what leadership means and what the objects say the vision gap. Closing it is architecture work, not transcription work. And it's the part of agent-readiness that no one in the org chart currently owns.",
      "Use the Field Guide tests this week to find where in your own organization you're confusing your agents.",
    ],
    link: {
      label: "Read: How to Confuse Your Agents",
      href: routes.fieldGuide,
    },
  },

  engage: {
    heading: "How we engage",
  },

  closingCta: {
    heading: "Find out how much of your vision your agents read.",
    body:
      "We run a fixed-scope and fixed-price audit similar to the tests in the Field Guide, and tell you where your agents are guessing.",
    cta: { label: cta.primaryLabel, href: routes.contact },
  },
};

// ---------- Field Guide types ----------
export type LayerBlock = {
  /** Sub-block heading: "Failure pattern" / the probe name / "Passing the bar". */
  label: string;
  body: string;
};

export type LayerId = "content" | "domain" | "operations";

/** One of the seven experiments. Numbered 1-7 across the whole guide, flat. */
export type Experiment = {
  number: "1" | "2" | "3" | "4" | "5" | "6" | "7";
  /** What the experiment is about, e.g. "Vision & principles". */
  name: string;
  tagline?: string;
  intro: string;
  failurePattern: LayerBlock;
  /** The experiment itself; `label` is the probe name. */
  procedure: LayerBlock;
  good: LayerBlock;
};

/** One of the three layers. Each carries its own experiments. */
export type Layer = {
  id: LayerId;
  number: "01" | "02" | "03";
  name: string;
  tagline: string;
  intro: string;
  experiments: Experiment[];
};

/** One entry in the Evidence section: real-world corroboration, by kind. */
export type EvidenceItem = {
  kind: "citation" | "case" | "quote" | "testimonial";
  /** Verbatim words (for quote/testimonial) or the claim (citation/case). */
  claim: string;
  /** Who: name, title, organization. */
  source: string;
  /** Where it appeared; rendered as the link text. */
  venue: string;
  href: string;
  date?: string;
  /** Qualifier shown with the venue, e.g. a sponsored-content disclosure. */
  note?: string;
};

// ---------- Field Guide (/agent-readiness) ----------
// The canonical long-form artifact. Three layers in process order: content,
// domain of interest, operations. Seven experiments, numbered 1-7, flat.
export const fieldGuide = {
  meta: {
    title:
      "How to Confuse Your Agents",
    description:
      "Organizational-legibility experiments you can run in-house: where agent assumptions come from, where context breaks, and how to test for it.",
    ogTitle: "How to Confuse Your Agents: Organizational Legibility Experiments",
    ogDescription: "Field Guide · Allostasis",
  },

  kicker: "Field Guide",
  title: "How to Confuse Your Agents",
  subtitle:
    "Can your agents read your organization? Where does legibility fail? Let's test for some weak areas: where generative agents might elaborate on an organization that simply isn't yours. You can run every experiment here in-house, with the tools and access you already have.",

  // Maintained by hand; bump on edits. `updatedISO` backs the JSON-LD dateModified.
  // updated: "November 2026",
  updatedISO: "2026-11-29",
  // Computed from the guide's rendered body (~3,000 words @ 225wpm); recompute on edits.
  // readingTimeMinutes: 13,

  opening: {
    paragraphs: [
      "An agent builds its picture of your company from data objects: schemas, records, code, docs, tickets, half-written conventions. Where those objects are thin or contradictory, it may not stop to ask. It fills the gap with a statistically plausible guess. The guess compounds downstream. This guide covers where that gap comes from, how to measure it, and what closing it actually consists of.",
    ],
  },

  reframe: {
    heading: "Agent-readiness is not a prompting problem.",
    paragraphs: [
      "\"We documented everything and the agent still guesses\" is such a common report.",
      "Humans execute based on the world they perceive and on the information they have access to. Their execution begins with someone's vision: a founder's thesis, a product lead's read on the customer. Execution on that vision generates work product. But it also produces artifacts all over the org that were most likely not designed to carry the vision that inspired them. So foundational meaning drifts: the same entity is named different ways, a definition current in one system is stale in another, someone's rationale for a workflow is stuck in their head while they record only the operational procedures.",
      "Discovering the difference between data and vision takes forensics. Humans' agility allows them to absorb the delta between an ocean of data and a foundational vision. How do AI agents handle the gap? They can burrow deep into the data pool. But it's stunning how literally they act against their assumed knowledge. As they iterate, create their own artifacts and hand them off, foundational context dies. And because agents are scaling capacity, the consequences can be catastrophic.",
      "We call the distance between what leadership means and what the data say the vision gap. Agent-readiness is the work of closing it: architecture work, not transcription work. That distinction drives everything that follows.",
    ],
  },

  layersIntro: {
    heading: "Three layers, in process order with seven experiments",
    body:
      "An agent-ready organization is built in order of process: you give the agents content, then you bind them to constraints, then you test the output. Each layer below carries its own experiments. Each experiment has a failure pattern, a procedure, and what \"Passing the bar\" looks like. Run all seven without specialized tooling to get a working map of where you stand.",
  },

  // Exactly 3 layers, in process order. Experiments are numbered 1-7 across
  // the whole guide, so the numbering is flat even though they nest here.
  layers: [
    {
      id: "content",
      number: "01",
      name: "Content: the information your agent actually needs",
      tagline:
        "The data objects you expose to an agent: declarations, interfaces and contracts, and human-qualified vocabulary.",
      intro:
        "Two kinds of meaning have to survive the pipeline: what your terms denote and how decisions are made. Miss the first and agents reason like a generic company. Miss the second and they reason precisely about entities that don't quite exist.",
      experiments: [
        {
          number: "1",
          name: "Vision & principles",
          intro:
            "Every organization runs on a set of positions its leadership treats as settled: what to optimize, what to refuse, which tradeoffs are already decided. Very little of that is usually written anywhere an agent can retrieve it. When an agent hits a genuine tradeoff, it should be reasoning from your positions, not from the median opinion of its training data.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "The vision exists in comms channels, in pitch decks, and all-hands recordings. The agent consumes all of it and flattens it into a probability mass. So when it hits a real tradeoff, if the vision is stuck in the visionary's head, the resolution is the internet's average answer, not yours.",
          },
          procedure: {
            label: "The tradeoff probe",
            body:
              "Pick one decision your leadership would consider obvious, one where \"it depends\" is the wrong answer. Give an agent only your written surfaces and pose the decision. If it hedges, or decides the way a generic company would, this part of the substrate is missing.",
          },
          good: {
            label: "Passing the bar",
            body:
              "A short, ratified principles document that states positions, not values-poster abstractions. Written horizons, values, and principles are something an agent can cite mid-reasoning. Version it like code.",
          },
        },
        {
          number: "2",
          name: "Vocabulary & contracts",
          intro:
            "Your organization has almost certainly stated everything an agent needs. The problem is that each fact is stated five times, in four places, and three of those are stale. Humans route around this on social signals: ask in the channel, someone points at the real source, the group self-corrects in thirty seconds. An agent retrieves what ranks well. What ranks well is often what was written most confidently, longest ago.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "The same term means different things in different systems. \"Customer\" in Salesforce is not \"customer\" in the billing schema is not \"customer\" in the support macros. Each object is locally correct. A human reconciles the three without noticing. An agent silently picks one. Or worse, it collapses them into a lowest-common-denominator merge. Every downstream decision inherits the pick.",
          },
          procedure: {
            label: "The ten-term diff",
            body:
              "List the ten terms your business runs on — the ones in every contract, dashboard, and handoff. Pull their working definitions from three systems, for example: schema, CRM, docs, and then diff them. Every divergence is a place your agents are already choosing a meaning for you. Budget an afternoon, and expect the diff to be uncomfortable.",
          },
          good: {
            label: "Passing the bar",
            body:
              "Data contracts: explicit, owned, versioned agreements about what an object means and guarantees, between the team that produces it and the teams that consume it. Enforce them at the object, not on a wiki page.",
          },
        },
      ],
    },
    {
      id: "domain",
      number: "02",
      name: "Domain of interest",
      tagline:
        "A dynamic knowledge graph that bounds what your agents may investigate.",
      // TODO(operator, P2): layer intro seeded from the retired group headings and
      // layer copy — rewrite in your own words.
      intro:
        "Content fixes what your terms mean. This layer fixes how they relate, and how far an agent may roam.",
      experiments: [
        {
          number: "3",
          name: "The knowledge graph as domain bounds",
          tagline:
            "The KG as the control plane that defines your agents' domain of interest.",
          intro:
            "Left to raw tables and prose, an agent infers your domain's structure statistically, and it will invent relationships that don't exist in your business. The fix is not locking your domain experts in a room to ratify a graph preemptively — that's a fool's errand: inefficient, and the results are short-lived. The fix is a dynamic graph, grown from your objects and corrected by the people who know, versioned like code. It gives the agent something to check against. Done properly, the graph isn't something the agent consults. It's the surface the agent navigates.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "The agent's answer cites a causal chain nobody in the org recognizes. It may be plausible-sounding, statistically derived. But it's wrong about how the business actually works. Nobody can point to the relationship it violated, because the relationships were never objects.",
          },
          procedure: {
            label: "The traversal probe",
            body:
              "Pick a real symptom from last quarter: a metric that moved. Ask an agent, with only your written surfaces, to lay out the plausible causes and how it would check each one. Compare its causal map to the one your best analyst carries in their head. Every relationship the agent missed or invented is an edge you never ratified.",
          },
          good: {
            label: "Passing the bar",
            body:
              "An explicit domain model of entities, relationships, and metric dependencies — grown from your objects, corrected by your experts as it's used, versioned, and wired in as the boundary of agent investigation rather than background reading.",
          },
        },
      ],
    },
    {
      id: "operations",
      number: "03",
      name: "Operations",
      tagline:
        "An instrumented, auditable process.",
      // TODO(operator, P2): layer intro seeded from the retired group headings and
      // layer copy — rewrite in your own words.
      intro:
        "What runs as machinery rather than judgment, what the documented workflow actually is, who owns the call, and how you know any of it is working. These look like engineering choices, but they are human-auditable properties of your organization. An org can fail every one of them before a single agent is deployed.",
      experiments: [
        {
          number: "4",
          name: "The deterministic boundary",
          tagline:
            "Someone has decided what is not an AI task.",
          intro:
            "Every real process has deterministic parts and judgment parts, and the most expensive mistake in agent deployment is paying a model to do unreliably what a pipeline does perfectly. Statistics and machinery should run before any agent is pulled in: detecting that a threshold was crossed or a number moved. Whether your organization has drawn this boundary anywhere, and written it down, is a fact about your org's auditability today, agents or no agents.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "An agent is deciding what counts as a signal. Sometimes it applies a method; sometimes it barely looks at the data. Sometimes it's a real signal; sometimes it's noise dressed as insight. Nobody can say which, because nobody decided which questions were ever the agent's to answer.",
          },
          procedure: {
            label: "The misallocation inventory",
            body:
              "List every step your agents (or your agent plans) currently assign to model judgment. Mark each one: could a pipeline with a threshold do this? Every \"yes\" is a reliability hole you're paying token prices for. If nobody can produce the list, the boundary doesn't exist.",
          },
          good: {
            label: "Passing the bar",
            body:
              "A written boundary: detection, gating, and prioritization run as tested, versioned machinery; agents are invoked downstream of it, on a queue of things worth investigating. The boundary itself is an object you can argue with.",
          },
        },
        {
          number: "5",
          name: "Workflows from observation",
          tagline:
            "The documented workflow describes what the work actually is, not who used to do it.",
          intro:
            "There's at least one person in your org whose undocumented knowledge is what keeps a process running, and that knowledge is real. But there's a trap in transcribing it directly. The workflow a human runs is shaped by human role boundaries. A pipeline that mimics those roles inherits their seams. Context dies in the handoff. The durable property to audit is whether your documented workflows were ever validated against observation. Did anyone watch the work being attempted by a capable person outside the group, or by an agent? Is the wiki org-chart folklore?",
          failurePattern: {
            label: "Failure pattern",
            body:
              "The wiki says what the workflow is about. A description written for a human who can fill gaps is not an execution surface for an agent that can't. The gaps are invisible until something without tribal knowledge attempts the work.",
          },
          procedure: {
            label: "The cold-start run",
            body:
              "Give an agent a real (safe) instance of a documented workflow and only the documentation. Count the human rescues every time someone steps in with context that wasn't in the objects. More than zero rescues means the workflow is described, not executable. The rescue count is your metric: it trends, and it's hard to argue with.",
          },
          good: {
            label: "Passing the bar",
            body:
              "Workflows written as execution surfaces. Inputs are named. Outputs are specified. Edge cases are documented in advance. Stated boundaries make clear where the agent must stop and ask. Boundaries are derived from watching the work run. Every rescue folded back into the object that failed to prevent it.",
          },
        },
        {
          number: "6",
          name: "A single owner of judgment",
          tagline:
            "Sub-tasks return results. They never return reasoning.",
          intro:
            "The principle is older than agents: judgment needs a single accountable owner. Distribute a decision across a committee, with human or agent members, and every member can be locally right while the outcome is incoherent: correct cause identified, disconnected action recommended, an outlook that follows from neither. The current architectural expression of the principle is one agent that owns the reasoning end to end; it may delegate focused investigations to sub-agents and machinery, but delegations return results, never conclusions. In most orgs nobody owns judgment outright — but people do own decisions. Chart who decides what, and judgment becomes something an agent can locate.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "Each step in the chain is defensible and the whole is incoherent. The diagnosis names the real cause; the recommendation addresses a different one; the forecast assumes the recommendation worked. No single mind, whether human or agent, ever held the end-to-end picture, so nobody notices the seams. Coherence failures are the hardest kind to catch, because every component passes its own review.",
          },
          procedure: {
            label: "The coherence probe",
            body:
              "Take a recent multi-step output from an agent pipeline, or from your human process. Read only the conclusion chain: does the recommended action actually address the identified cause? Does the projected outcome follow from the action? Then ask the sharper question: who owned this end to end? If the answer is a list of names, the answer is nobody.",
          },
          good: {
            label: "Passing the bar",
            body:
              "One named owner for each decision class, human and agent alike. In agent architecture: a single reasoning agent holding the full context, with sub-agents scoped to investigations whose results, not whose judgments, flow back. The delegation boundary is written down, like everything else in this guide.",
          },
        },
        {
          number: "7",
          name: "Evals & feedback",
          tagline:
            "Every layer above feeds this one. This one points back at the layer that failed.",
          intro:
            "Most teams discover their agent was wrong the way they discover a roof leak: from underneath, during a storm, in front of a customer. But notice what well-built agent systems already do at runtime: pull a hypothesis, test it against real data, mark it supported or contradicted, move on. That loop is why they work. This layer runs the same loop over the whole stack. The payoff of process order is that failures become addressable: a wrong tradeoff points at experiment 1, an invented relationship at 3, noise-chasing at 4, a rescue at 5, an incoherent chain at 6. Every failure becomes a graded case; the case points at the object that caused it; the eval set grows from your operations instead of someone's imagination.",
          failurePattern: {
            label: "Failure pattern",
            body:
              "\"The agent seems better lately.\" With no baseline or metric, you have no way to distinguish improvement from luck. So the program can't defend its budget, and quietly dies. Meanwhile regressions are invisible: an agent that got worse at one edge case looks identical to one that didn't, until the edge case ships.",
          },
          procedure: {
            label: "The silent-failure probe",
            body:
              "Take a real agent mistake from the last month and ask one question: how did you find out? If the answer is a customer, an escalation, or someone happening to notice, you don't have a feedback loop. You have an incident process. Then ask the harder version: how many like it are running right now that nobody has caught?",
          },
          good: {
            label: "Passing the bar",
            body:
              "A graded set of real cases with known-good answers: rescues from experiment 5, divergences from experiment 2, coherence failures from experiment 6. Rerun whenever the surfaces beneath them change. Someone owns the number. Report regularly. Track the direction of change. And with each failing case, trace to the specific layer and object that caused it. That traceability is the whole reason to structure the layers this way.",
          },
        },
      ],
    },
  ] as Layer[],

  midCta: {
    body: "The audit is the scored, full-coverage version of these seven experiments.",
    buttonLabel: cta.primaryLabel,
    href: routes.contact,
  },

  movingTarget: {
    heading: "Aiming for a moving target",
    paragraphs: [
      "Agent-readiness has no mature measurement standard. The benchmarks the field publishes measure model capability, not organizational legibility. No public benchmark tells you whether your company, specifically, can be read. The semantic-platform vendors are right about the problem and sell tooling for the last 20% of it. The other 80% has no product category: the ontology, the governed vocabulary, the reasoning carried into objects, the boundaries and ownership the middle layers describe. That is why it has no owner inside most org charts.",
      // TODO(operator, P3): optional strengthening citation on AI-program measurement
      // immaturity (verify current McKinsey State of AI ROI-measurement figures before
      // citing). Section ships fine without it.
      "We don't claim a certification that doesn't exist. We conduct experiments like the ones above. We discuss our work. We deliver a rubric of measurable, auditable criteria.",
    ],
  },

  // Verbatim quotes only, verified at the linked source (research register:
  // alee/research_notes/evidence-quotes-verified-2026-11-24.md). Handling rule:
  // talks and press are quote-and-tell; personal posts are ask-first.
  evidence: {
    heading: "You don't have to take our word for it",
    intro:
      "People running agent programs at scale keep arriving at the same place: the model is not the constraint, the organization's legibility is.",
    items: [
      {
        kind: "quote",
        claim: "Your AI is only ever as good as what it has to work with.",
        source: "Ryan McGrew, VP of Product (AI Agents & Knowledge), Zendesk",
        venue: "Zendesk blog",
        href: "https://www.zendesk.com/blog/zendesk-insights/expertise/getting-ai-right-starts-with-knowledge-a-guide-for-service-leaders/",
      },
      {
        kind: "quote",
        claim:
          "The model provides the reasoning, but the knowledge dictates the outcome.",
        source: "Hannah Deveney, Senior Director of Product Management, Zendesk",
        venue: "CX Today",
        href: "https://www.cxtoday.com/ai-automation-in-cx/zendesk-your-ai-is-only-as-good-as-your-knowledge-zendesk-cs-0064/",
        date: "August 2026",
        note: "sponsored Zendesk content",
      },
      {
        kind: "quote",
        claim:
          "We can take the information received from different devices, collect enough signals and integrate them through an orchestrated AI layer to infer intent and give more context.",
        source: "Gilles Drieu, SVP & CTO, ADT",
        venue: "ADT Newsroom",
        href: "https://news.adt.com/innovations/the-shift-from-smart-to-intelligent-how-adt-is-redefining-the-future-of-home-security",
        date: "January 2026",
      },
      {
        kind: "quote",
        claim: "You need data about your data, right?",
        source: "Christophe Coenraets, SVP, Salesforce",
        venue: "Stack Overflow podcast",
        href: "https://stackoverflow.blog/2025/05/16/salesforce-wants-to-do-for-agentic-ai-what-they-did-for-saas/",
        date: "May 2025",
      },
      {
        kind: "quote",
        claim: "Your agents are only as useful as the context they can access.",
        source: "Alan Braun, Head of Product, Ecosystem, Atlassian",
        venue: "Atlassian blog",
        href: "https://www.atlassian.com/blog/company-news/closing-the-ai-context-gap",
        date: "July 2026",
      },
      // TODO(operator, P2): Rebecca Hauck (Sr TPM, PayPal) — "Metadata in a
      // structured format provides extra context that lets agents do more than
      // just poke around blindly" — The New Stack, June 2025. The site blocks
      // bots, so the wording is search-index-verified only: click-verify at
      // https://thenewstack.io/paypal-on-how-to-prepare-apis-for-agentic-ai-future/
      // then add it here.
    ] as EvidenceItem[],
  },

  pullQuote: {
    quote:
      "Agent-readiness is a vision-fidelity problem, not a documentation problem. Write more docs and agents keep guessing. Carry the vision into the objects, and agents stop needing to.",
    attribution: "The argument this guide rests on.",
  },

  offersSection: {
    heading: "How to work with us",
    intro:
      "Each engagement starts from whichever layer the experiments say you're stuck in.",
    cta: { label: cta.auditShortLabel, href: routes.contact },
  },

  bioBlock: {
    name: "Julee Burdekin",
    title: "founder of Allostasis",
    body: "Thirty years making information mean the same thing everywhere: Adobe (content strategy, W3C steward), Planet Labs (Head of Developer Relations, Planet SDK for Python), Macromedia, RSA. Founder, Allostasis." as string | null,
  },

  closingCta: {
    heading: "If you've run the experiments, we're happy to look at the results with you.",
    body:
      "A 30-minute conversation is usually enough to tell whether it's worth going further. Bring the result that surprised you.",
    buttonLabel: cta.primaryLabel,
    href: routes.contact,
  },
};

// ---------- About ----------
export const about = {
  heading: "I find where a company's meaning breaks.",
  paragraphs: [
    "I'm Julee Burdekin. I have spent my career across data-rich companies doing one thing: making their information mean the same thing everywhere, so the business can trust its own answers. Now their AI depends on the same thing.",
    "At Adobe, I built multi-axis metadata so a customer could land on exactly the right API for their language and their tools. At Planet, I designed a naming convention that kept satellite imagery identifiable from the ground station all the way to the analyst's workbench, so the critical insights the founders knew were magical survived the trip. At Geospan, and elsewhere, the same work.",
    "It is not a tooling purchase. It is not a cleanup project. It is recovering what your organization means, and making it legible to your AI. I am technical. I work in your real systems, from your CRM to your code. I bring in a small bench of senior specialists where the work calls for them. What starts as my experience is delivered as a team.",
    "The AI acts on what you give it. Whatever your data does not say clearly, the AI will say for you. Allostasis is the practice of keeping your meaning stable while everything around it changes.",
  ],
  links: [
    { label: "Read the Field Guide", href: routes.fieldGuide, external: false },
    { label: "Get in touch", href: routes.contact, external: false },
  ],
};

// ---------- Contact ----------
// Field schema + API contract preserved exactly. Untouched by this pass.
export const contact = {
  headline: "See where your systems disagree.",
  intro:
    "Tell us about your AI project and where it is going wrong. Or let's connect just to chat about how you'd like to see your next project develop.",
  form: {
    fields: {
      name: { label: "Name", placeholder: "Your name", required: true },
      email: { label: "Email", placeholder: "you@company.com", required: true },
      phone: { label: "Phone", placeholder: "Optional", required: false },
      company: { label: "Company", placeholder: "Company name", required: false },
      role: { label: "Role", placeholder: "Your role", required: false },

    },
    submitButton: cta.auditShortLabel,
    requiredNote: "* Required fields",
  },
  // The agent path: a structured endpoint behind a published contract, with
  // email confirmation by the human principal before anything is delivered.
  agents: {
    prompt: "Not a human?",
    linkLabel: "Agents welcome",
    href: "/.well-known/agent-contact.json",
  },
  success: {
    title: "Request received",
    message:
      "Thanks for reaching out. I'll review it and get back to you, usually within 24–48 hours.",
    emailNote: "📧 A confirmation email has been sent to your address.",
  },
  error: {
    title: "Something went wrong",
  },
};

// ---------- Footer ----------
export const footer = {
  tagline: "allostasis: stability through change",
  copyright: "© 2026 Allostasis AI",
  links: [
    { label: "Field Guide", href: routes.fieldGuide },
    { label: "Contact", href: routes.contact },
  ],
};

export type Copy = {
  routes: typeof routes;
  links: typeof links;
  cta: typeof cta;
  nav: typeof nav;
  meta: typeof meta;
  offers: typeof offers;
  home: typeof home;
  fieldGuide: typeof fieldGuide;
  about: typeof about;
  contact: typeof contact;
  footer: typeof footer;
};

const siteCopy: Copy = {
  routes,
  links,
  cta,
  nav,
  meta,
  offers,
  home,
  fieldGuide,
  about,
  contact,
  footer,
};

export default siteCopy;
