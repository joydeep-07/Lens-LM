export const getTimePeriod = (hour = new Date().getHours()) => {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
};

const TIME_TEMPLATES = {
  morning: [
    {
      heading: (name) => (name ? `Morning, ${name}!` : "Good morning!"),
      subtext:
        "You bring the coffee and I'll handle the heavy readingdrop a massive PDF here so you can start your morning with quick answers instead of eye strain.",
    },
    {
      heading: (name) =>
        name ? `Rise and shine, ${name}!` : "Rise and shine!",
      subtext:
        "My circuits are fully warmed up and ready to help. Toss in your notes, reports, or tricky questions and let's turn a busy morning into easy wins.",
    },
    {
      heading: (name) => (name ? `Fresh start, ${name}!` : "Fresh start!"),
      subtext:
        "Before your inbox fills up, hand over whatever document you need to tackle todayI'll pull out the key takeaways in seconds.",
    },
    {
      heading: (name) => (name ? `Hey there, ${name}!` : "Hey there!"),
      subtext:
        "Got a mountain of pages waiting for you? Upload your files below and let me translate all that dense text into clear, friendly summaries.",
    },
  ],
  afternoon: [
    {
      heading: (name) =>
        name ? `Afternoon boost, ${name}!` : "Afternoon boost!",
      subtext:
        "Take a quick breather while I speed-read your documents for you. Drop any file in and I'll gather the exact details you need without the midday fatigue.",
    },
    {
      heading: (name) => (name ? `Keep rolling, ${name}!` : "Keep rolling!"),
      subtext:
        "If a 50-page report is slowing down your momentum, send it my wayI genuinely enjoy reading long files so you can focus on the big picture.",
    },
    {
      heading: (name) =>
        name ? `Good to see you, ${name}!` : "Good to see you!",
      subtext:
        "Ready to team up on whatever is sitting on your desk? Upload a source file or ask a question, and we'll turn wall-of-text headaches into total clarity.",
    },
    {
      heading: (name) => (name ? `Hey ${name}, what's next?` : "What's next?"),
      subtext:
        "Whether you're researching, studying, or hunting for one specific fact buried on page 42, drop your documents here and let's find it together.",
    },
  ],
  evening: [
    {
      heading: (name) => (name ? `Evening, ${name}!` : "Good evening!"),
      subtext:
        "Winding down or powering through one last task? Either way, I've got your backupload your files and I'll hand you the highlights in record time.",
    },
    {
      heading: (name) => (name ? `Finish strong, ${name}!` : "Finish strong!"),
      subtext:
        "Let's wrap up your reading fast so you can close your laptop and enjoy the rest of your night. Drop your documents below and ask away.",
    },
    {
      heading: (name) => (name ? `Welcome back, ${name}!` : "Welcome back!"),
      subtext:
        "Got a file you've been meaning to look at all day? Toss it in here and I'll break down the complicated sections into plain, simple language.",
    },
    {
      heading: (name) => (name ? `One quick win, ${name}?` : "One quick win?"),
      subtext:
        "No need to skim through endless paragraphs tonightshare your source documents and I'll fetch the exact answers you're looking for.",
    },
  ],
  night: [
    {
      heading: (name) =>
        name ? `Night owl mode, ${name}?` : "Night owl mode?",
      subtext:
        "Good thing I never need sleep! Drop your files and ask whatever you needI'm wide awake and ready to turn late-night reading into a breeze.",
    },
    {
      heading: (name) =>
        name ? `Midnight oil, ${name}?` : "Burning the midnight oil?",
      subtext:
        "Your late-night study buddy is officially clocked in. You focus on the big ideas while I dig through the pages and surface the facts that matter.",
    },
    {
      heading: (name) =>
        name ? `Still going, ${name}!` : "Still going strong!",
      subtext:
        "Quiet hours are great for getting things doneespecially when you have an AI helper who loves giant PDFs. Upload a source and let's cruise through it.",
    },
    {
      heading: (name) => (name ? `Up late, ${name}?` : "Up late?"),
      subtext:
        "Don't wrestle a dense textbook or long report alone tonight. Drop it here and I'll summarize the whole thing into clear, bite-sized takeaways.",
    },
  ],
};

const ANYTIME_TEMPLATES = [
  {
    heading: (name) =>
      name ? `Ready when you are, ${name}!` : "Ready when you are!",
    subtext:
      "I actually enjoy reading giant PDFs weird superpower, happy to share it! Upload a document or ask a question and let's dive right in.",
  },
  {
    heading: (name) => (name ? `Let's dive in, ${name}!` : "Let's dive in!"),
    subtext:
      "Think of me as your friendly neighborhood doc-whisperer. Drop a tricky file below and I'll translate all the technical jargon into plain English.",
  },
  {
    heading: (name) =>
      name ? `High five, ${name}!` : "High five for showing up!",
    subtext:
      "Reading doesn't have to be the hard part anymore. Share whatever file is on your mind and I'll pull out the insights, summaries, and exact details.",
  },
  {
    heading: (name) =>
      name ? `Make it easy, ${name}.` : "Let's make it easy.",
    subtext:
      "Skip the endless scrolling and Ctrl+F guesswork. Upload your documents here and ask me anythingI'll find the answers in seconds.",
  },
  {
    heading: (name) => (name ? `Your move, ${name}!` : "Your move!"),
    subtext:
      "Got a research paper, contract, or messy set of notes? Drop it in and let's turn pages of confusion into clear, actionable answers.",
  },
];

export const getHeroContent = (firstName = "", options = {}) => {
  const {
    hour = new Date().getHours(),
    excludeHeading = "",
    customTemplates = null,
  } = options;

  const period = getTimePeriod(hour);
  const source = customTemplates || {
    time: TIME_TEMPLATES[period],
    anytime: ANYTIME_TEMPLATES,
  };

  const pool = [...source.time, ...source.anytime];
  const filteredPool = excludeHeading
    ? pool.filter((item) => item.heading(firstName) !== excludeHeading)
    : pool;

  const candidates = filteredPool.length > 0 ? filteredPool : pool;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    heading: pick.heading(firstName),
    subtext: pick.subtext,
    period,
  };
};

const SOURCE_TIME_TEMPLATES = {
  morning: [
    {
      heading: () => "Fresh files first!",
      subtext:
        "Start your morning with clarity. Drop in PDFs, notes, or reports and I'll ground every answer in your own files.",
    },
    {
      heading: () => "Morning reading?",
      subtext:
        "Skip skimming dense pages before coffee. Upload your documents below and let me pull the facts that matter.",
    },
    {
      heading: () => "Feed me docs!",
      subtext:
        "Hand over today's papers, contracts, or spreadsheets so your chat starts with crisp, accurate context.",
    },
  ],
  afternoon: [
    {
      heading: () => "Drop it right in!",
      subtext:
        "Got a long report slowing your afternoon down? Add your files here and I'll keep every answer grounded in them.",
    },
    {
      heading: () => "Load your context!",
      subtext:
        "Upload research notes, code files, or CSVs to turn scattered midday reading into clear, instant reference.",
    },
    {
      heading: () => "Sources ready!",
      subtext:
        "Whether you're studying or reviewing a deck, drop your files below and ask with full document precision.",
    },
  ],
  evening: [
    {
      heading: () => "Toss in the files!",
      subtext:
        "Powering through one last review? Upload your docs below and I'll extract the key highlights in seconds.",
    },
    {
      heading: () => "Lighten the load!",
      subtext:
        "No need to scan endless paragraphs tonight. Add your source documents and get grounded answers right away.",
    },
    {
      heading: () => "One last doc?",
      subtext:
        "Drop the file you've been meaning to read all day—I'll index it so you can wrap up fast.",
    },
  ],
  night: [
    {
      heading: () => "Late-night files?",
      subtext:
        "Upload dense textbooks, notes, or code files here and I'll stay wide awake to help you sift through every page.",
    },
    {
      heading: () => "Drop the textbook!",
      subtext:
        "Quiet hours are built for deep focus. Add your sources below and let's turn long chapters into clean takeaways.",
    },
    {
      heading: () => "Night stack ready!",
      subtext:
        "Toss in PDFs, markdown notes, or code files so every late-night question pulls straight from your files.",
    },
  ],
};

const SOURCE_ANYTIME_TEMPLATES = [
  {
    heading: () => "Add your sources",
    subtext:
      "Upload documents, notes, or code files to ground answers in your own context.",
  },
  {
    heading: () => "Build your context",
    subtext:
      "Drop PDFs, Word docs, spreadsheets, or source code below so every reply cites what you actually uploaded.",
  },
  {
    heading: () => "Bring your files",
    subtext:
      "Your answers get sharper with real context. Upload papers, notes, or spreadsheets to index them in seconds.",
  },
  {
    heading: () => "Start with a file",
    subtext:
      "Attach research papers, messy notes, or codebases here and turn raw pages into instant, reliable answers.",
  },
  {
    heading: () => "Drop in a source",
    subtext:
      "Share any document, sheet, or code file below—I'll read it carefully so you can ask anything about it.",
  },
];

export const getSourceHeroContent = (firstName = "", options = {}) => {
  const hour = options.hour ?? new Date().getHours();
  const period = getTimePeriod(hour);
  return getHeroContent(firstName, {
    ...options,
    hour,
    customTemplates: {
      time: SOURCE_TIME_TEMPLATES[period],
      anytime: SOURCE_ANYTIME_TEMPLATES,
    },
  });
};
