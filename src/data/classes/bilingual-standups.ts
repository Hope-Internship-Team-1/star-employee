import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'bilingual-standups',
  title: { en: 'Bilingual Standups & Code Reviews', id: 'Standup & Code Review Dua Bahasa' },
  track: 'careerEnglish',
  level: 'beginner',
  priceIdr: 99000,
  author: 'EnglishNotNull',
  summary: {
    en: 'Speak clearly in English-first regional engineering teams: standups, PR reviews, async updates.',
    id: 'Bicara jelas di tim engineering regional berbahasa Inggris: standup, review PR, dan update asinkron.',
  },
  highlights: [
    'Standup updates in under a minute',
    'Code review language that stays precise and kind',
    'Async written updates for distributed teams',
  ],
  chapters: [
    {
      id: 'bilingual-standups-01',
      number: 1,
      title: {
        en: 'Your first day on an English-speaking dev team',
        id: 'Your first day on an English-speaking dev team',
      },
      durationSeconds: 690,
      youtubeId: 'M9gdEiRER0o',
      channel: 'EnglishNotNull',
      summary:
        'A full first-day conversation covering introductions, team roles, and the vocabulary you need before your first meeting.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 26, text: 'Welcome and introductions' },
        { t: 132, text: 'Laptop and account setup' },
        { t: 298, text: 'Lunch with the team' },
        { t: 450, text: 'The first stand-up' },
      ],
    },
    {
      id: 'bilingual-standups-02',
      number: 2,
      title: {
        en: 'Running your first daily standup in English',
        id: 'Running your first daily standup in English',
      },
      durationSeconds: 517,
      youtubeId: 'wRi9JWz0Mb8',
      channel: 'EnglishNotNull',
      summary:
        'Models the yesterday-today-blockers structure so you can deliver a short standup update without translating in your head.',
      transcript: [
        {
          t: 0,
          text: 'Models the yesterday-today-blockers structure so you can deliver a short standup update without translating in your head.',
        },
        { t: 103, text: 'Context and setup for this chapter' },
        { t: 233, text: 'Core concepts explained step by step' },
        { t: 362, text: 'Hands-on walkthrough and common mistakes' },
        { t: 465, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'bilingual-standups-03',
      number: 3,
      title: {
        en: 'Shadowing a real daily standup meeting',
        id: 'Shadowing a real daily standup meeting',
      },
      durationSeconds: 449,
      youtubeId: 'MsxcpZr1LpM',
      channel: 'EnglishNotNull',
      summary:
        "Listen to a realistic standup at native speed and practise picking out each engineer's task and blocker.",
      transcript: [
        {
          t: 0,
          text: "Listen to a realistic standup at native speed and practise picking out each engineer's task and blocker.",
        },
        { t: 90, text: 'Context and setup for this chapter' },
        { t: 202, text: 'Core concepts explained step by step' },
        { t: 314, text: 'Hands-on walkthrough and common mistakes' },
        { t: 404, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'bilingual-standups-04',
      number: 4,
      title: {
        en: 'Talking about deadlines and slipping timelines',
        id: 'Talking about deadlines and slipping timelines',
      },
      durationSeconds: 732,
      youtubeId: 'Gvr7O9cVyEg',
      channel: 'EnglishNotNull',
      summary:
        'Phrases for flagging a delay early, renegotiating a date, and writing the async update that follows.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 31, text: 'Committing to a date' },
        { t: 204, text: 'Telling QA about a delay' },
        { t: 368, text: 'Pushing back on a deadline' },
        { t: 546, text: 'Telling the client the new date' },
      ],
    },
    {
      id: 'bilingual-standups-05',
      number: 5,
      title: {
        en: 'Giving a project status update to stakeholders',
        id: 'Giving a project status update to stakeholders',
      },
      durationSeconds: 773,
      youtubeId: 'fvmcDzwdhOg',
      channel: 'EnglishNotNull',
      summary:
        'How to summarise progress, risk, and next steps for a non-technical audience in a few clear sentences.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 27, text: 'Opening and overall status' },
        { t: 74, text: 'Backend progress' },
        { t: 211, text: 'Frontend progress' },
        { t: 321, text: 'Test results' },
        { t: 442, text: 'The slipped milestone' },
        { t: 657, text: 'New date and next steps' },
      ],
    },
    {
      id: 'bilingual-standups-06',
      number: 6,
      title: {
        en: 'Giving and receiving feedback in code reviews',
        id: 'Giving and receiving feedback in code reviews',
      },
      durationSeconds: 696,
      youtubeId: 'n_PeVu7wyrY',
      channel: 'EnglishNotNull',
      summary:
        'Softening disagreement, asking for changes politely, and responding to review comments without sounding defensive.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 24, text: 'Opening and agenda' },
        { t: 59, text: 'PR 1: the address form' },
        { t: 251, text: 'PR 2: the caching change' },
        { t: 444, text: "PR 3: the tech lead's refactor" },
        { t: 598, text: 'A new review rule' },
      ],
    },
    {
      id: 'bilingual-standups-07',
      number: 7,
      title: {
        en: 'Sprint planning: estimates, capacity, and scope',
        id: 'Sprint planning: estimates, capacity, and scope',
      },
      durationSeconds: 786,
      youtubeId: 'Ehhi1xpe1sc',
      channel: 'EnglishNotNull',
      summary:
        'Negotiating story points and scope in English while keeping the discussion concrete and collaborative.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 26, text: 'Sprint goal and capacity' },
        { t: 151, text: 'Carry-over from last sprint' },
        { t: 256, text: 'Backlog and planning poker' },
        { t: 521, text: 'A late request' },
        { t: 657, text: 'Commitment and risks' },
      ],
    },
    {
      id: 'bilingual-standups-08',
      number: 8,
      title: {
        en: 'Sprint retrospective: raising problems politely',
        id: 'Sprint retrospective: raising problems politely',
      },
      durationSeconds: 723,
      youtubeId: 'zxvy2811i6s',
      channel: 'EnglishNotNull',
      summary:
        'Retro language for naming what went wrong, owning mistakes, and proposing a fix the team can agree on.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 27, text: 'Opening and last action items' },
        { t: 107, text: 'What went well' },
        { t: 195, text: 'What did not go well' },
        { t: 448, text: 'Voting on what to fix' },
        { t: 529, text: 'Action items and close' },
      ],
    },
  ],
};

export default course;
