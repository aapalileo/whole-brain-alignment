// ---- Whole-Brain Alignment (Personal + Organization) ----
const QUADRANTS = {
  A: { name: "Analyst" }, B: { name: "Builder" },
  C: { name: "Connector" }, D: { name: "Dreamer" }
};
const PERSONAL_META = {
  A:{tag:"Logical / Analytical",  words:"Logical. Analytical. Factual.",
     strength:"You bring logic, rigor, and clear analysis, cutting through noise with facts and sound reasoning.",
     risk:"You may lean on gut over evidence and skip the hard analysis, so decisions can lack rigor."},
  B:{tag:"Organized / Sequential",words:"Organized. Sequential. Detailed.",
     strength:"You bring structure, follow-through, and reliability, turning plans into results consistently.",
     risk:"You may find structure, detail, and follow-through draining, so execution and consistency can slip."},
  C:{tag:"Interpersonal / Feeling",words:"Empathetic. Expressive. Relational.",
     strength:"You read people well and build trust, leading with empathy, communication, and relationships.",
     risk:"You may overlook the human side and can come across as detached, missing how others feel."},
  D:{tag:"Holistic / Creative",   words:"Creative. Integrative. Imaginative.",
     strength:"You think big-picture and generate fresh ideas, comfortable with change and new possibilities.",
     risk:"You may stay with the familiar and resist new ideas, missing the bigger picture and what is next."}
};
const ORG_META = {
  A:{tag:"Data & Analysis",     words:"Data-driven. Rigorous. Analytical.",
     strength:"The organization decides with data and rigor, strong on analysis, metrics, and sound business cases.",
     risk:"The organization underinvests in data and analysis, so decisions can lean on gut and lack evidence."},
  B:{tag:"Process & Execution", words:"Operational. Reliable. Structured.",
     strength:"The organization executes reliably, strong on process, quality, and consistent delivery.",
     risk:"The organization is light on process and discipline, so delivery and quality can be inconsistent."},
  C:{tag:"People & Culture",    words:"People-centered. Relational. Service-driven.",
     strength:"The organization centers people and customers, strong on culture, service, and relationships.",
     risk:"The organization underinvests in people and customers, so culture, service, and loyalty can suffer."},
  D:{tag:"Vision & Innovation", words:"Visionary. Innovative. Bold.",
     strength:"The organization pursues vision and innovation, strong on new ideas, markets, and future bets.",
     risk:"The organization underinvests in innovation, so it risks stagnating and missing new opportunities."}
};

// PART 1 - personal (5 Likert per quadrant + 12 forced choice)
const PERSONAL = {
  LIKERT: {
    A:["Do you like gathering information and researching various topics?",
       "Do you like to analyze, dissect, and solve problems?",
       "Do you like finding out the root causes of problems or situations?",
       "Do you like evaluating situations and making judgments based on facts, criteria, and logic?",
       "Do you like building frameworks and models to analyze problems?"],
    B:["Do you like keeping detailed, organized notes?",
       "Do you like following manuals, instructions, and guidelines faithfully?",
       "Do you like coming up with action plans to implement things well?",
       "Do you like making schedules and following them as closely as possible?",
       "Do you like keeping regular daily routines that you stick to?"],
    C:["Do you enjoy sharing ideas and connecting with people?",
       "Do you quickly pick up on how other people are feeling?",
       "Do you enjoy teaching, tutoring, or mentoring other people?",
       "Do you tend to base decisions on people and values rather than only logic?",
       "Do you like attending parties, social events, or group gatherings?"],
    D:["Do you like grasping the whole picture before getting into the finer details?",
       "Do you enjoy exploring new possibilities and finding fresh ways to solve things?",
       "Do you enjoy brainstorming and coming up with bold, unconventional ideas?",
       "Do you rely on your intuition or gut feel when making decisions?",
       "Do you like imagining future possibilities and what could be?"]
  },
  FORCED: [
    ["Analyze the theory behind how something works","A","Follow a proven, step-by-step procedure","B"],
    ["Figure out why it works","A","Make sure it gets done on time and in order","B"],
    ["Decide based on facts and logic","A","Decide based on people and feelings","C"],
    ["Analytical and objective","A","Warm and empathetic","C"],
    ["Logical and factual","A","Imaginative and big-picture","D"],
    ["Rely on proven facts","A","Rely on hunches and possibilities","D"],
    ["Well-organized and detailed","B","People-focused and supportive","C"],
    ["Value order and structure","B","Value harmony and relationships","C"],
    ["Follow the established method","B","Invent a new approach","D"],
    ["Prefer things planned and predictable","B","Prefer things open and full of possibility","D"],
    ["Warm and people-oriented","C","Visionary and idea-driven","D"],
    ["Connect with people emotionally","C","Explore new ideas and concepts","D"]
  ]
};

// PART 2 - organization (5 Likert per quadrant + 12 forced choice)
const ENTERPRISE = {
  LIKERT: {
    A:["Our organization bases major decisions on data and hard evidence rather than gut feel.",
       "We emphasize financial analysis and return on investment before committing resources.",
       "We run the business on detailed metrics and KPIs.",
       "We dig into root causes analytically before acting on a problem.",
       "We study the market and competitors analytically to guide strategy."],
    B:["Our organization runs on well-defined processes and standard procedures.",
       "We plan carefully and work to detailed schedules and milestones.",
       "We hold quality control and consistency to a high standard.",
       "We prioritize reliable, on-time delivery and execution.",
       "We prefer improving what already works over changing direction."],
    C:["Our organization puts people and relationships at the center of how we work.",
       "We emphasize customer care and the human experience we deliver.",
       "We invest in culture, employee wellbeing, and belonging.",
       "We prioritize collaboration and consensus across teams.",
       "We regularly gather customer feedback through interviews or surveys to understand their needs."],
    D:["Our organization is driven by a bold vision of the future.",
       "We emphasize innovation and developing new products, services, or models.",
       "We take real risks to pursue new opportunities.",
       "We prioritize exploring new markets and possibilities over protecting the core.",
       "We encourage big-picture, creative thinking across the organization."]
  },
  FORCED: [
    ["Analyze the data before deciding","A","Follow our established process","B"],
    ["Understand why performance changed","A","Keep delivery consistent and on time","B"],
    ["Decide by facts and logic","A","Decide by impact on people (customers / employees)","C"],
    ["Win on data and insight","A","Win on relationships and trust","C"],
    ["Rely on proven evidence","A","Rely on bold vision","D"],
    ["Reduce the complex to clear numbers","A","See the big-picture possibilities","D"],
    ["Standardize how we work","B","Flex around people's needs","C"],
    ["Value order and structure","B","Value harmony and relationships","C"],
    ["Protect what reliably works","B","Try bold new approaches","D"],
    ["Improve the existing model","B","Invent a new model","D"],
    ["Strengthen relationships and culture","C","Pioneer new ideas and markets","D"],
    ["Put people first","C","Put the future vision first","D"]
  ]
};

const WEIGHTS = { likert: 0.5, forced: 0.5 };
const PARTICIPANT_FIELDS = ["Your name","Organization name","Your role / title","Industry"];
const SHEET_ENDPOINT = "";
