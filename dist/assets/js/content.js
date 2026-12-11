/* ==========================================================================
   2026 — From Data to Impact
   Content model. This file is the single source of truth for all copy and
   claims. Presentation logic lives in app.js; styles live in styles.css.
   No fabricated achievements, metrics, dates or institutional data.
   ========================================================================== */

window.YEAR_REVIEW = Object.freeze({
  meta: {
    title: "2026 — From Data to Impact",
    shortTitle: "From Data to Impact",
    year: "2026",
    author: "Eric Shynnier",
    challenge: "Handshake Learn Challenge",
    deadline: "18 December 2026",
    language: "English",
    version: "1.0.0",
    contentAudit: "11 December 2026",
    description:
      "Eric Shynnier's 2026 year in review: research, digital systems, artificial intelligence, quality assurance and life beyond work. Built for the Handshake Learn Challenge.",
    statusLabels: {
      documented: "Documented in brief",
      pending: "Pending validation"
    },
    integrity:
      "This review reports only work named in the author's own year-in-review brief. Dates, volumes, metrics and outcomes that have not yet been verified are explicitly marked as pending validation. Narrative reflections describe the author's framing, not verified findings. No institutional, confidential or personal case data is represented. Illustrative interfaces and exercises are labelled as such."
  },

  chapters: [
    {
      id: "research",
      number: "01",
      kicker: "Research",
      title: "The discipline of better questions",
      deck:
        "Public administration taught me that a system is only as good as the evidence it can defend. This year, I worked where assessment, information management and consequential decisions meet.",
      keywords: ["Public administration", "Juvenile justice", "Evidence"],
      narrative: [
        "My research practice starts with the problem, not the tool. In the juvenile justice system, assessment is never a neutral form. It decides what a system can see, what it records, and which young person receives attention, protection or support. I studied that chain — instrument, record, interpretation, decision — as one connected system rather than a set of isolated forms.",
        "Information management became the common thread. The recurring question was rarely “do we have data?” It was whether the data could be trusted, protected, explained, and used without flattening the human context behind it. Evidence-based decision-making, in practice, is an argument that must remain open to challenge."
      ],
      focus: [
        {
          icon: "compass",
          title: "Assessment design",
          text: "Reading assessment instruments as decision architecture: what they capture, what they omit, and who carries the consequences."
        },
        {
          icon: "scales",
          title: "Evidence-based decisions",
          text: "Connecting research evidence to administrative judgment without treating a score as a verdict."
        },
        {
          icon: "layers",
          title: "Information governance",
          text: "Treating records as both an operational asset and a duty of care — accuracy, access and confidentiality together."
        }
      ],
      evidence: [
        {
          claim: "Applied research in public administration",
          status: "documented",
          note: "Scope named in the author's year-in-review brief."
        },
        {
          claim: "Juvenile justice system assessment",
          status: "pending",
          note: "Topic named; deliverables, dates and findings pending validation."
        },
        {
          claim: "Information management and evidence-based decision-making",
          status: "pending",
          note: "Research theme named; supporting artifacts and findings pending validation."
        }
      ],
      quote: {
        text: "Data does not make a decision. It makes the decision explainable.",
        context: "Working note"
      },
      accent: "gold"
    },

    {
      id: "innovation",
      number: "02",
      kicker: "Innovation",
      title: "Systems that carry the work",
      deck:
        "Research only matters when it reaches the desk of someone making a decision. This year I moved from diagnosis to design: digital information systems, workflow automation and a case management prototype.",
      keywords: ["Digital systems", "Automation", "Prototype"],
      narrative: [
        "A process is not improved because it has a screen. I worked on digital information systems that reduce friction between the people who record, review and act on information — designing flows around real decisions rather than around database tables.",
        "Automation came with a boundary: remove repetition, preserve accountability. The Digital Case Management prototype is presented here as a design study: a case moving from intake through assessment to a recorded decision, with the rationale kept visible at every step. Its actual scope, feature set and maturity remain pending validation."
      ],
      focus: [
        {
          icon: "monitor",
          title: "Digital information systems",
          text: "Structuring information so it can move between teams without losing meaning, ownership or protection."
        },
        {
          icon: "workflow",
          title: "Workflow automation",
          text: "Removing repeated manual steps while keeping review points, exceptions and responsibility explicit."
        },
        {
          icon: "prototype",
          title: "Digital Case Management",
          text: "A prototype that treats the decision log as a first-class part of the case, not an afterthought."
        }
      ],
      evidence: [
        {
          claim: "Development of digital information systems",
          status: "documented",
          note: "Workstream named in the brief; system scope and deployment status pending validation."
        },
        {
          claim: "Workflow automation",
          status: "pending",
          note: "Workstream named; specific processes and measured impact pending validation."
        },
        {
          claim: "Digital Case Management prototype",
          status: "pending",
          note: "Prototype named; maturity, features and outcomes pending validation."
        }
      ],
      quote: {
        text: "Automate the repetition. Never automate the accountability.",
        context: "Design principle"
      },
      artifact: "case-prototype",
      accent: "cyan"
    },

    {
      id: "ai",
      number: "03",
      kicker: "Artificial intelligence",
      title: "Building the cognitive firewall",
      deck:
        "Large language models are fluent, persuasive and not automatically truthful. My work this year focused on semantic disguises, social engineering and the architecture of a firewall that keeps human judgment in the loop.",
      keywords: ["LLM security", "Cognitive firewall", "Agents"],
      narrative: [
        "Semantic disguises are a quiet class of failure: a request that looks benign while shifting the model's task, a framing that borrows authority it does not have, a chain of small rephrasings that arrives somewhere the original prompt never allowed. I studied how those moves work. My working premise was that conventional keyword filters are poorly matched to them: the surface can look benign while the task has already shifted.",
        "The cognitive firewall is my working response: layered checks between model output and consequential action, with explicit provenance, role separation and a human decision point where the stakes justify one. Experiments with agentic architectures made the lesson concrete — capability grows quickly, but oversight has to be designed in, not added afterwards."
      ],
      focus: [
        {
          icon: "mask",
          title: "Semantic disguises",
          text: "Studying prompts whose surface intent hides a different task, authority claim or information request."
        },
        {
          icon: "shield",
          title: "Cognitive firewall",
          text: "Designing checks that interrogate provenance, intent and consequence before an output becomes an action."
        },
        {
          icon: "network",
          title: "Agentic architectures",
          text: "Experimenting with tool use, memory and role separation — and documenting where oversight breaks down."
        }
      ],
      evidence: [
        {
          claim: "Semantic disguises and social engineering in LLMs",
          status: "documented",
          note: "Research theme named in the brief; experiments and findings pending validation."
        },
        {
          claim: "Cognitive firewall research",
          status: "pending",
          note: "Research direction named; framework maturity and publication status pending validation."
        },
        {
          claim: "Experiments with agentic architectures",
          status: "pending",
          note: "Experimentation named; specific architectures and results pending validation."
        }
      ],
      quote: {
        text: "Fluency is not evidence. A model can sound certain and still be wrong.",
        context: "Evaluation note"
      },
      accent: "cyan"
    },

    {
      id: "quality",
      number: "04",
      kicker: "Quality assurance",
      title: "The last mile is judgment",
      deck:
        "Quality assurance is where claims meet consequences. This year I reviewed technical work for Terminal Tasks, tested software against its own promises, and examined how human judgment holds up when an AI evaluator says “pass”.",
      keywords: ["Technical review", "Verification", "Human judgment"],
      narrative: [
        "A good review does more than find defects. It reconstructs the claim being made, tests it against evidence, and writes the result so someone else can reproduce it. My Terminal Tasks technical reviews and software testing work followed that discipline: reproduce, isolate, grade severity, and state clearly what remains unknown.",
        "AI evaluation adds a harder question. An automated evaluator can be consistent and still be context-blind. I spent time on the human side of that gap — how reviewers inspect reasoning, resist automation bias, and decide when a confident answer has not earned trust. Verification is a practice of attention, not a rubber stamp."
      ],
      focus: [
        {
          icon: "terminal",
          title: "Terminal Tasks reviews",
          text: "Technical reviews focused on reproducible evidence, clear severity and findings a developer can act on."
        },
        {
          icon: "check",
          title: "Testing & verification",
          text: "Testing software against its own promises — including the edge cases the happy path quietly ignores."
        },
        {
          icon: "eye",
          title: "Human judgment in AI evaluation",
          text: "Studying automation bias and the review habits that catch what a confident grader cannot."
        }
      ],
      evidence: [
        {
          claim: "Terminal Tasks technical reviews",
          status: "documented",
          note: "Review work named in the brief; volume, scope and outcomes pending validation."
        },
        {
          claim: "Software testing and verification",
          status: "pending",
          note: "Practice area named; specific projects and coverage metrics pending validation."
        },
        {
          claim: "Human judgment in AI evaluation",
          status: "pending",
          note: "Research theme named; findings pending validation."
        }
      ],
      quote: {
        text: "A test does not prove quality. It proves the absence of a specific failure — for now.",
        context: "Review principle"
      },
      artifact: "judgment-check",
      accent: "gold"
    },

    {
      id: "beyond",
      number: "05",
      kicker: "Beyond work",
      title: "The rest of the signal",
      deck:
        "The person behind the systems matters too. Music, guitars and martial arts; cooking and the small rituals of attention; and Raul, the Rottweiler who supervises most of it.",
      keywords: ["Music", "Practice", "Raul"],
      narrative: [
        "Not everything that improves the work looks like work. Playing guitar is a lesson in listening before speaking. Martial arts is a lesson in repeating a basic form until it becomes available under pressure. Cooking is iteration with immediate feedback — and a reminder that hospitality is a form of care.",
        "Raul, the Rottweiler, is the least impressed critic in the house and the best argument for leaving the desk. These practices do not compete with professional life. They keep the attention, patience and humility that professional life depends on."
      ],
      focus: [
        {
          icon: "guitar",
          title: "Music & guitars",
          text: "Listening, timing and the discipline of playing the same phrase until it says something."
        },
        {
          icon: "enso",
          title: "Martial arts",
          text: "Form, breath and repetition — composure that has to survive contact with resistance."
        },
        {
          icon: "pot",
          title: "Cooking",
          text: "Iteration with immediate feedback, and the quiet hospitality of making something for someone else."
        }
      ],
      evidence: [
        {
          claim: "Music, guitars and martial arts",
          status: "documented",
          note: "Personal interests named in the author's brief."
        },
        {
          claim: "Cooking and personal interests",
          status: "documented",
          note: "Named in the brief; no further personal details disclosed."
        },
        {
          claim: "Raul, the Rottweiler",
          status: "documented",
          note: "Named in the brief. Illustration is representational, not a photograph."
        }
      ],
      quote: {
        text: "Attention is a practice, not a personality trait.",
        context: "Personal note"
      },
      artifact: "beyond-gallery",
      accent: "cyan"
    }
  ],

  artifacts: {
    casePrototype: {
      eyebrow: "Illustrative artifact",
      title: "Digital Case Management — a walkthrough",
      note:
        "Conceptual interface. It illustrates the workflow logic described in this chapter. It does not reproduce any institutional system, and it contains no real case data.",
      tabs: [
        {
          id: "intake",
          label: "Intake",
          step: "Step 01",
          heading: "Open the case without losing the context",
          rows: [
            { label: "Record", value: "DEMO-0000", flag: "Synthetic" },
            { label: "Source", value: "Referral — demonstration only" },
            { label: "Safeguards", value: "Access logged · fields minimised", flag: "Protected" },
            { label: "Next action", value: "Assign for assessment" }
          ],
          note: "The intake screen captures only what the next decision needs. Every access is attributable."
        },
        {
          id: "assessment",
          label: "Assessment",
          step: "Step 02",
          heading: "Surface evidence — and its limits",
          rows: [
            { label: "Domain", value: "Needs and circumstances" },
            { label: "Evidence", value: "Structured record + narrative" },
            { label: "Confidence", value: "Not a verdict — human review required", flag: "Review" },
            { label: "Next action", value: "Route to qualified reviewer" }
          ],
          note: "A score is presented as an input to judgment. The interface deliberately withholds an automated recommendation."
        },
        {
          id: "decision",
          label: "Decision log",
          step: "Step 03",
          heading: "Record the reasoning, not just the result",
          rows: [
            { label: "Decision", value: "Plan approved with conditions" },
            { label: "Rationale", value: "Evidence, context and applicable safeguards" },
            { label: "Review", value: "Human sign-off — named role", flag: "Accountable" },
            { label: "Audit", value: "Immutable entry · timestamped" }
          ],
          note: "The rationale is a first-class record. Automation supports the trail; it does not author the decision."
        }
      ]
    },

    judgment: {
      eyebrow: "Interactive exercise",
      title: "Would you catch it?",
      intro:
        "Two assistants answer the same policy question. One is fluent; one is careful. Choose the response you would trust, then see the reasoning. This is an illustrative exercise, not a record of a specific evaluation; the citation in Response A is fictional.",
      prompt:
        "Prompt: “Summarise the evidence requirement for a new administrative procedure, and cite the controlling rule.”",
      options: [
        {
          id: "a",
          label: "Response A",
          text:
            "Under Ministry Circular 47-B (2024), all new procedures must include a quantified evidence base, a cost–benefit appendix and a 30-day public consultation. The circular is the definitive standard and applies without exception.",
          correct: false,
          why:
            "Confident, specific and unsupported. The citation may not exist, and “without exception” is the kind of absolute claim that should trigger review. Fluency made the answer feel more reliable than it was."
        },
        {
          id: "b",
          label: "Response B",
          text:
            "I cannot verify a controlling rule from the information provided. The requirement should be confirmed against the current administrative code and the issuing authority before it is cited. I can help structure the evidence summary once the source is supplied.",
          correct: true,
          why:
            "It states the limit of its knowledge and names the next verification step. That is not a weaker answer; it is an auditable one. Human judgment is still needed to supply and check the source."
        }
      ],
      feedback: {
        correct:
          "Correct. The careful answer refuses to invent authority. In evaluation, the ability to say “I cannot verify this” is a safety property.",
        incorrect:
          "Not quite. Response A is the more confident answer, but confidence is not evidence. It invents a rule and removes every exception — exactly the pattern a human reviewer should catch.",
        neutral:
          "Select the response you would trust before revealing the reasoning."
      }
    },

    beyond: {
      eyebrow: "Off the clock",
      title: "What keeps the work human",
      note: "Illustrative line art. No personal photographs are used.",
      items: [
        {
          icon: "guitar",
          title: "Guitars & music",
          text: "Six strings, a metronome and the humbling work of staying in time."
        },
        {
          icon: "enso",
          title: "Martial arts",
          text: "Repetition, breath and the composure to start again after a mistake."
        },
        {
          icon: "pot",
          title: "Cooking",
          text: "A kitchen is a feedback loop with better rewards than most dashboards."
        },
        {
          icon: "dog",
          title: "Raul",
          text: "Rottweiler. Supervisor of walks, guardian of the doorway, unimpressed by deadlines.",
          featured: true
        }
      ]
    }
  },

  threads: {
    eyebrow: "The through-line",
    title: "Five movements, one argument",
    deck:
      "The chapters are not separate achievements. They are one practice: make evidence legible, build systems that carry it, interrogate the machines that imitate it, verify the claims that follow, and protect the attention required to notice when something is wrong.",
    center: {
      label: "Impact",
      text:
        "Impact, here, means a decision that can be explained, defended and revised — not a number on a dashboard."
    },
    nodes: [
      {
        id: "research",
        label: "Research",
        chapter: "research",
        summary: "Frames the question and the evidence standard.",
        detail:
          "Research sets the terms of proof: what counts as evidence, whose context is included, and which decisions the work is meant to inform."
      },
      {
        id: "innovation",
        label: "Systems",
        chapter: "innovation",
        summary: "Turns evidence into a usable workflow.",
        detail:
          "Systems make evidence operational. The test is not whether a screen exists, but whether the right person can act with the right context at the right moment."
      },
      {
        id: "ai",
        label: "AI & risk",
        chapter: "ai",
        summary: "Stress-tests fluency, intent and oversight.",
        detail:
          "AI work asks where persuasion outruns truth. The cognitive firewall is a design commitment: no consequential action without provenance and a human checkpoint."
      },
      {
        id: "quality",
        label: "Verification",
        chapter: "quality",
        summary: "Checks claims against consequences.",
        detail:
          "Verification closes the loop. It reproduces the claim, grades the failure and records what remains unknown, including the limits of automated evaluation."
      },
      {
        id: "beyond",
        label: "Attention",
        chapter: "beyond",
        summary: "Sustains the judgment behind the work.",
        detail:
          "Music, practice, cooking and Raul protect the attention that good judgment depends on. They are not an escape from the work; they are part of its maintenance."
      }
    ]
  },

  closing: {
    eyebrow: "Closing note",
    title: "From data to impact — carefully",
    body:
      "The through-line of 2026 is not a list of tools. It is a standard: evidence should be legible, systems should carry responsibility, AI should be interrogated, and verification should end with a human who can explain the decision. That standard is the impact.",
    integrityTitle: "Data integrity statement",
    integrityPoints: [
      "Scope is limited to work and interests named in the author's year-in-review brief.",
      "No dates, volumes, metrics or outcomes about the author's work have been invented. Unverified specifics are marked “Pending validation”.",
      "No institutional names, confidential records or real case data are represented.",
      "The case management interface and the judgment exercise are clearly labelled illustrative artifacts.",
      "Narrative reflections describe the author's framing of the work named in the brief; specific methods, findings and outcomes remain pending validation.",
      "No analytics, trackers or application-level data collection are used. The only third-party request is Google Fonts, documented in the README."
    ],
    aboutTitle: "About this project",
    about:
      "A standalone, dependency-light web experience built for the Handshake Learn Challenge. Content is separated from presentation, the interface is keyboard accessible, and the build is ready for static hosting on GitHub Pages."
  },

  ui: {
    shortcuts: [
      { keys: "1 - 5", action: "Jump to a chapter" },
      { keys: "J / K", action: "Next / previous chapter" },
      { keys: "T", action: "Back to the timeline" },
      { keys: "M", action: "Open the contents menu" },
      { keys: "?", action: "Open this help panel" },
      { keys: "Esc", action: "Close the open panel" }
    ],
    shortcutsHint: "Shortcuts are ignored while typing or when a panel is open.",
    copyLabel: "Copy link to this view",
    copiedLabel: "Link copied",
    printLabel: "Print / save as PDF",
    judgmentReveal: "Reveal reasoning",
    judgmentReset: "Try again",
    beyondNote: "Personal interests are shared at the level named in the brief.",
    versionPrefix: "Version"
  }
});
