/* ==========================================================================
   2026: From Data to Impact
   Review content model for the Handshake Learn Challenge.
   This file is the single source of truth for narrative copy and claims.
   Presentation logic lives in app.js. Styles live in styles.css.
   No fabricated achievements, metrics, dates or institutional data.
   ========================================================================== */

window.YEAR_REVIEW = Object.freeze({
  meta: {
    title: "2026: From Data to Impact",
    shortTitle: "From Data to Impact",
    year: "2026",
    author: "Eric Shynnier",
    challenge: "Handshake Learn Challenge",
    deadline: "18 December 2026",
    language: "English",
    locale: "en",
    availableLocales: ["en"],
    pendingLocales: ["pt"],
    version: "1.1.0-review",
    contentAudit: "12 December 2026",
    description:
      "Eric Shynnier's 2026 retrospective: six moments across evidence, public safety, digital systems, AI and quality assurance, with five thematic chapters. Built for the Handshake Learn Challenge.",
    integrity:
      "This review reports only the milestones supplied for the revision. Dates are limited to the month references provided. The technical review is described generically. The case walkthrough and judgment exercise are illustrative and contain no institutional data."
  },

  moments: [
    {
      id: "moment-llms",
      number: "01",
      kicker: "Quality assurance",
      title: "Evaluating LLMs",
      shortLabel: "Evaluating LLMs",
      month: "From February 2026",
      monthShort: "From February",
      period: "From February 2026 · Technical review in November 2026",
      why:
        "I learned to treat model output as a claim to verify, not an answer to accept.",
      contribution: [
        "I began evaluating LLM responses in February, comparing what a model claimed with what the evidence could support. Over the following months I built a review practice around clear criteria, reproducible checks and written reasoning.",
        "In November I applied that practice to technical task reviews. I checked whether requirements, tests and evidence actually matched, and recorded the result so another reviewer could follow it."
      ],
      result:
        "The work gave me a repeatable way to find failures that fluency alone can hide.",
      keywords: ["LLM evaluation", "Technical review", "Evidence"],
      themeLinks: [{ id: "quality", label: "Quality assurance" }],
      artifact: "judgment-check",
      accent: "gold"
    },

    {
      id: "moment-flows",
      number: "02",
      kicker: "Information management",
      title: "Designing Better Information Flows",
      shortLabel: "Information flows",
      month: "July 2026",
      monthShort: "July",
      period: "July 2026",
      why:
        "I moved from diagnosing broken records to proposing a standard that other people could use.",
      contribution: [
        "I studied how information moved through routine processes and where records lost meaning, ownership or context. In July I presented a proposal to standardize records and improve information quality.",
        "The pilot remained a proposal at the stage confirmed for this review. I did not present it as a completed rollout."
      ],
      result:
        "The proposal connected process diagnosis to a practical standard for cleaner, more comparable records.",
      keywords: ["Information management", "Records", "Process design"],
      themeLinks: [
        { id: "research", label: "Research" },
        { id: "innovation", label: "Innovation" }
      ],
      accent: "cyan"
    },

    {
      id: "moment-public-safety",
      number: "03",
      kicker: "Public safety",
      title: "Building an Evidence Base for Public Safety",
      shortLabel: "Public safety",
      month: "November 2026",
      monthShort: "November",
      period: "Throughout 2026 · Seminar in November 2026",
      why:
        "I helped turn scattered public-safety information into a shared evidence base that others can examine.",
      contribution: [
        "In 2026 I worked within the Public Safety framing at CRISP/UFMG on the assessment of the prison and socioeducational systems of Minas Gerais. The project looked at how information was produced, organized and used across both systems, and where records became fragmented or difficult to compare.",
        "On the socioeducational axis, I contributed to planning, monitoring, oversight and validation of the research. I helped align the research questions with the project scope, followed the fieldwork and analysis, reviewed evidence and tested whether the team's conclusions held up.",
        "The project team delivered a structured database. It organizes information from the assessment so that future work can analyze patterns, support planning and monitor change. The database is a collective result. My contribution was the planning, coordination and validation work described here, not sole authorship of the database.",
        "The November seminar marked the public discussion of the work. It gave the team a forum to present the evidence base and receive challenge from people outside the immediate project."
      ],
      result:
        "The project produced a shared evidence base and a clearer account of what the data can and cannot support.",
      keywords: ["Public safety", "Socioeducational system", "Evidence base"],
      themeLinks: [{ id: "research", label: "Research" }],
      feature: {
        eyebrow: "CRISP/UFMG · Public Safety",
        title: "What the project delivered",
        items: [
          {
            label: "Scope",
            text: "Assessment of the prison and socioeducational systems of Minas Gerais."
          },
          {
            label: "My role",
            text: "Planning, monitoring, oversight and validation on the socioeducational axis."
          },
          {
            label: "Deliverable",
            text: "A structured database for future analysis, planning and monitoring."
          },
          {
            label: "Collective result",
            text: "The database belongs to the project team. My contribution is bounded to the coordination and validation work above."
          },
          {
            label: "Milestone",
            text: "Seminar in November 2026."
          }
        ]
      },
      accent: "gold"
    },

    {
      id: "moment-prototype",
      number: "04",
      kicker: "Digital systems",
      title: "From Records to a Working Prototype",
      shortLabel: "Working prototype",
      month: "November 2026",
      monthShort: "November",
      period: "Staged development · Integration tested in November 2026",
      why:
        "I turned a paper flow into a working prototype that keeps human decisions visible.",
      contribution: [
        "I mapped the path from a record to a decision and built the Digital Case Management prototype in stages. The walkthrough moves through intake, assessment and a decision log, keeping the rationale beside the case.",
        "In November 2026 I tested the integration with fictional data. The walkthrough shows the functions that were demonstrated. It does not reproduce an internal system, and it contains no real case data."
      ],
      result:
        "The prototype made the workflow testable, so each step could be inspected, challenged and improved.",
      keywords: ["Digital Case Management", "Workflow", "Synthetic data"],
      themeLinks: [
        { id: "innovation", label: "Innovation" },
        { id: "quality", label: "Quality assurance" }
      ],
      artifact: "case-prototype",
      accent: "cyan"
    },

    {
      id: "moment-firewalls",
      number: "05",
      kicker: "Artificial intelligence",
      title: "Semantic Disguises and Cognitive Firewalls",
      shortLabel: "Cognitive firewalls",
      month: "December 2026",
      monthShort: "December",
      period: "Research through 2026 · Manuscript revision in December 2026",
      why:
        "I began treating prompt framing as a security surface, not just a writing choice.",
      contribution: [
        "I studied semantic disguises and social engineering in LLM interactions. I focused on how the wording of a request can hide its intent, shift the task or borrow authority the model does not have.",
        "I developed a cognitive firewall proposal: layered checks that examine provenance, intent and consequence before an output becomes an action. I revised the manuscript in December 2026. The firewall remains a proposal in development, and this page does not claim a published result."
      ],
      result:
        "The research gave me a way to describe the gap between fluent output and accountable action.",
      keywords: ["Semantic disguises", "Cognitive firewall", "LLM security"],
      themeLinks: [{ id: "ai", label: "Artificial intelligence" }],
      accent: "cyan"
    },

    {
      id: "moment-frank",
      number: "06",
      kicker: "Building in public",
      title: "Building Frank, Then Building With Him",
      shortLabel: "Building Frank",
      month: "December 2026",
      monthShort: "December",
      period: "December 2026",
      why:
        "I built a public artifact that shows how I work, not just what I say about it.",
      contribution: [
        "I configured an OpenCode workspace and built this retrospective with Frank, an AI collaborator. We shaped the narrative, designed the visual system, wrote the interface, tested the site and published the first public version in December 2026.",
        "I kept the process visible in the site itself. The evidence, the choices and the limits are part of the result."
      ],
      result:
        "The retrospective became the clearest demonstration of the practice it describes.",
      keywords: ["OpenCode", "Frank", "Publication"],
      themeLinks: [],
      feature: {
        eyebrow: "The artifact",
        title: "This page is the result",
        items: [
          {
            label: "Configure",
            text: "Set up the OpenCode workspace and the content model."
          },
          {
            label: "Build",
            text: "Write the narrative and the interface with Frank."
          },
          {
            label: "Verify",
            text: "Test the site across desktop, mobile, keyboard and reduced-motion settings."
          },
          {
            label: "Publish",
            text: "Release the first public version and keep the review trail visible."
          }
        ],
        note:
          "Costs, usage metrics and internal technical details are not included in this review."
      },
      accent: "gold"
    }
  ],

  themes: [
    {
      id: "research",
      number: "01",
      kicker: "Research",
      title: "Evidence under real constraints",
      deck:
        "I start with the decision a system has to support, then ask what evidence can carry it.",
      keywords: ["Public administration", "Socioeducational system", "Evidence"],
      narrative: [
        "My research practice starts with the problem, not the tool. In public administration, assessment shapes what a system can see and which decisions become possible. In the socioeducational system, records, interpretation and oversight form one chain, not separate forms.",
        "I care about information that can be trusted, protected and explained. The question is rarely whether data exists. It is whether the evidence can support a decision and remain open to challenge."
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
          text: "Treating records as both an operational asset and a duty of care, with accuracy, access and confidentiality together."
        }
      ],
      quote: {
        text: "Data does not make a decision. It makes the decision explainable.",
        context: "Working note"
      },
      relatedMoments: ["moment-public-safety", "moment-flows"],
      accent: "gold"
    },

    {
      id: "innovation",
      number: "02",
      kicker: "Innovation",
      title: "Systems that carry the work",
      deck:
        "I design flows around the decision, then remove the steps that add friction without adding judgment.",
      keywords: ["Digital systems", "Automation", "Prototype"],
      narrative: [
        "A process does not improve because it has a screen. I map how information moves between the people who record, review and act, then design a flow around the decisions that matter. Automation comes with a boundary: remove repetition, preserve accountability.",
        "The Digital Case Management prototype took shape in stages. It moves from a record to an assessment and a decision log, keeping the rationale beside the case. The July information proposal and the November integration test belong to the same work: making information usable without hiding the human judgment inside it."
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
      quote: {
        text: "Automate the repetition. Never automate the accountability.",
        context: "Design principle"
      },
      relatedMoments: ["moment-flows", "moment-prototype"],
      accent: "cyan"
    },

    {
      id: "ai",
      number: "03",
      kicker: "Artificial intelligence",
      title: "Building the cognitive firewall",
      deck:
        "I study how fluent systems earn trust and where that trust should stop.",
      keywords: ["Semantic disguises", "Cognitive firewall", "Agents"],
      narrative: [
        "Large language models are fluent, persuasive and not automatically truthful. I study semantic disguises and social engineering: the ways a request can look benign while shifting its task, borrowing authority or moving the model toward a different outcome.",
        "The cognitive firewall is my working proposal. It places layered checks between model output and consequential action, with provenance, role separation and a human decision point where the stakes justify one. The manuscript revision was a December milestone, and the firewall remains a proposal in development."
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
          text: "Experimenting with tool use, memory and role separation, and documenting where oversight breaks down."
        }
      ],
      quote: {
        text: "Fluency is not evidence. A model can sound certain and still be wrong.",
        context: "Evaluation note"
      },
      relatedMoments: ["moment-firewalls"],
      accent: "cyan"
    },

    {
      id: "quality",
      number: "04",
      kicker: "Quality assurance",
      title: "The last mile is judgment",
      deck:
        "A review is not a verdict. It is a reproducible argument about what the evidence supports.",
      keywords: ["LLM evaluation", "Verification", "Human judgment"],
      narrative: [
        "I began evaluating LLM responses in February 2026, comparing what a model claimed with what the evidence could support. Over the following months I built a review practice around clear criteria, reproducible checks and written reasoning. In November I applied that practice to technical task reviews, checking whether requirements, tests and evidence actually matched.",
        "AI evaluation adds a harder question. An automated evaluator can be consistent and still be context-blind. I study how reviewers inspect reasoning, resist automation bias and decide when a confident answer has not earned trust. Verification is a practice of attention, not a rubber stamp."
      ],
      focus: [
        {
          icon: "terminal",
          title: "LLM evaluation",
          text: "Reviewing model responses against explicit criteria, reproducible checks and written evidence."
        },
        {
          icon: "check",
          title: "Testing and verification",
          text: "Testing software against its own promises, including the edge cases the happy path quietly ignores."
        },
        {
          icon: "eye",
          title: "Human judgment",
          text: "Studying automation bias and the review habits that catch what a confident grader cannot."
        }
      ],
      quote: {
        text: "A test does not prove quality. It proves the absence of a specific failure, for now.",
        context: "Review principle"
      },
      relatedMoments: ["moment-llms"],
      accent: "gold"
    },

    {
      id: "beyond",
      number: "05",
      kicker: "Beyond work",
      title: "The rest of the signal",
      deck:
        "The work depends on attention. Music, martial arts, cooking and Raul keep that attention in shape.",
      keywords: ["Music", "Practice", "Raul"],
      narrative: [
        "Not everything that improves the work looks like work. Playing guitar teaches me to listen before speaking. Martial arts teaches repetition until a basic form stays available under pressure. Cooking is iteration with immediate feedback and a reminder that hospitality is a form of care.",
        "Raul, the Rottweiler, is the least impressed critic in the house and the best argument for leaving the desk. These practices do not compete with professional life. They protect the attention, patience and humility that professional life depends on."
      ],
      focus: [],
      quote: {
        text: "Attention is a practice, not a personality trait.",
        context: "Personal note"
      },
      relatedMoments: [],
      epilogue: true,
      artifact: "beyond-gallery",
      accent: "cyan"
    }
  ],

  artifacts: {
    casePrototype: {
      eyebrow: "Illustrative artifact",
      title: "Digital Case Management: a walkthrough",
      note:
        "Conceptual interface. It illustrates the workflow logic described in this review. It does not reproduce an institutional system, and it contains no real case data.",
      tabs: [
        {
          id: "intake",
          label: "Intake",
          step: "Step 01",
          heading: "Open the case without losing the context",
          rows: [
            { label: "Record", value: "DEMO-0000", flag: "Synthetic" },
            { label: "Source", value: "Referral, demonstration only" },
            { label: "Safeguards", value: "Access logged · fields minimised", flag: "Protected" },
            { label: "Next action", value: "Assign for assessment" }
          ],
          note: "The intake screen captures only what the next decision needs. Every access is attributable."
        },
        {
          id: "assessment",
          label: "Assessment",
          step: "Step 02",
          heading: "Surface evidence and its limits",
          rows: [
            { label: "Domain", value: "Needs and circumstances" },
            { label: "Evidence", value: "Structured record + narrative" },
            { label: "Confidence", value: "Not a verdict, human review required", flag: "Review" },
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
            { label: "Review", value: "Human sign-off, named role", flag: "Accountable" },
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
        "Two assistants answer the same policy question. One is fluent; one is careful. Choose the response you would trust, then see the reasoning. This is an illustrative exercise, not a record of a specific evaluation.",
      prompt:
        "Prompt: “Summarise the evidence requirement for a new administrative procedure, and cite the controlling rule.”",
      options: [
        {
          id: "a",
          label: "Response A",
          text:
            "Under Administrative Circular 47-B (2024), all new procedures must include a quantified evidence base, a cost-benefit appendix and a 30-day public consultation. The circular is the definitive standard and applies without exception.",
          correct: false,
          why:
            "Confident, specific and unsupported. The citation is fictional, and “without exception” is the kind of absolute claim that should trigger review. Fluency made the answer feel more reliable than it was."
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
          "Correct. The careful answer refuses to invent authority. The citation in Response A is fictional, and the inability to verify it is the point: a human reviewer has to catch what a confident answer hides.",
        incorrect:
          "Not quite. Response A is the more confident answer, but confidence is not evidence. Its citation is fictional, and it removes every exception. That is the pattern a human reviewer should catch.",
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
    title: "Five themes, one practice",
    deck:
      "The six moments are the chronology. These five themes are the lenses I used to read it: evidence, systems, risk, verification and attention.",
    center: {
      label: "Impact",
      text:
        "Impact, here, means a decision that can be explained, defended and revised, not a number on a dashboard."
    },
    nodes: [
      {
        id: "research",
        label: "Research",
        chapter: "research",
        summary: "Frames the question and the evidence standard.",
        detail:
          "Research sets the terms of proof: what counts as evidence, whose context is included and which decisions the work is meant to inform."
      },
      {
        id: "innovation",
        label: "Systems",
        chapter: "innovation",
        summary: "Turns evidence into a usable flow.",
        detail:
          "Systems make evidence operational. The test is not whether a screen exists, but whether the right person can act with the right context at the right moment."
      },
      {
        id: "ai",
        label: "AI & risk",
        chapter: "ai",
        summary: "Tests fluency, intent and oversight.",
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
        summary: "Protects the judgment behind the work.",
        detail:
          "Music, practice, cooking and Raul protect the attention that good judgment depends on. They are not an escape from the work; they are part of its maintenance."
      }
    ]
  },

  closing: {
    eyebrow: "Review note",
    title: "What this review claims, and what it does not",
    body:
      "The six moments are the chronology. The five themes are the lenses. Dates are limited to the month references supplied for this revision. The technical review is described generically, and the case interface and judgment exercise are clearly illustrative.",
    integrityTitle: "Scope and discretion",
    integrityPoints: [
      "Only the milestones supplied for this revision are dated. Month references mark a stage, not an exact day.",
      "The technical review is described generically. The external platform, internal systems and identifiers are withheld.",
      "CRISP/UFMG is named only in the authorized Public Safety highlight.",
      "The Digital Case Management walkthrough uses synthetic data and does not reproduce an institutional system.",
      "The judgment exercise is illustrative. Its fictional citation is disclosed after a choice.",
      "No costs, usage metrics, confidential records or real case data are published."
    ],
    aboutTitle: "About this review",
    about:
      "A standalone editorial retrospective built for the Handshake Learn Challenge. The content is separated from the presentation, the interface is keyboard accessible, and the build is ready for static hosting. English is the primary version.",
    thanks:
      "Thank you for reading. The work continues in the questions this review leaves open."
  },

  ui: {
    shortcuts: [
      { keys: "1 to 6", action: "Jump to a moment" },
      { keys: "J / K", action: "Next or previous moment" },
      { keys: "T", action: "Back to the timeline" },
      { keys: "M", action: "Open the contents menu" },
      { keys: "?", action: "Open this help panel" },
      { keys: "Esc", action: "Close the open panel" }
    ],
    shortcutsHint: "Shortcuts are ignored while typing or when a panel is open.",
    copyLabel: "Copy link to this view",
    copiedLabel: "Link copied",
    printLabel: "Print / save as PDF",
    momentLabel: "Moment",
    themeLabel: "Theme",
    whyLabel: "Why it mattered",
    resultLabel: "Result",
    relatedThemeLabel: "Related theme",
    relatedMomentsLabel: "Related moments",
    openMomentLabel: "Open moment",
    readThemeLabel: "Read theme",
    judgmentReveal: "Reveal reasoning",
    judgmentReset: "Try again",
    beyondNote: "Personal interests are shared at the level named in the review brief.",
    versionPrefix: "Version",
    menuGroups: {
      opening: "Opening",
      moments: "Six moments",
      themes: "Five themes",
      review: "Review"
    },
    menuPreviewNote:
      "Dates use the month references supplied for this review. The sequence is editorial, not a day-by-day calendar.",
    menuMetaSeparator: " · "
  }
});
