import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'production-react-typescript',
  title: {
    en: 'Production React & TypeScript for Indonesian Tech Teams',
    id: 'React & TypeScript Produksi untuk Tim Teknis Indonesia',
  },
  track: 'frontend',
  level: 'intermediate',
  priceIdr: 149000,
  author: 'Codevolution',
  summary: {
    en: 'Build accessible forms, state machines, and clean API layers expected in Jakarta and Bandung interviews.',
    id: 'Bangun form yang aksesibel, state machine, dan lapisan API rapi seperti yang diharapkan di wawancara Jakarta dan Bandung.',
  },
  highlights: [
    'Strict TypeScript patterns for component APIs',
    'Bilingual EN/ID form state and error recovery',
    'Interview-ready code review walkthroughs',
  ],
  chapters: [
    {
      id: 'production-react-typescript-01',
      number: 1,
      title: {
        en: 'Setting Up a React TypeScript Project',
        id: 'Setting Up a React TypeScript Project',
      },
      durationSeconds: 280,
      youtubeId: 'Kt4PQlcLHco',
      channel: 'Codevolution',
      summary:
        'Scaffolds a typed React app and explains the build tooling and folder layout used for the rest of the series.',
      transcript: [
        {
          t: 0,
          text: 'Scaffolds a typed React app and explains the build tooling and folder layout used for the rest of the series.',
        },
        { t: 56, text: 'Context and setup for this chapter' },
        { t: 126, text: 'Core concepts explained step by step' },
        { t: 196, text: 'Hands-on walkthrough and common mistakes' },
        { t: 252, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-02',
      number: 2,
      title: {
        en: 'Typing Component Props with Interfaces',
        id: 'Typing Component Props with Interfaces',
      },
      durationSeconds: 348,
      youtubeId: 'KpA6oEaCHtk',
      channel: 'Codevolution',
      summary: "Introduces type aliases and interfaces as the contract for a component's props.",
      transcript: [
        {
          t: 0,
          text: "Introduces type aliases and interfaces as the contract for a component's props.",
        },
        { t: 70, text: 'Context and setup for this chapter' },
        { t: 157, text: 'Core concepts explained step by step' },
        { t: 244, text: 'Hands-on walkthrough and common mistakes' },
        { t: 313, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-03',
      number: 3,
      title: {
        en: 'Passing Basic Props to Typed Components',
        id: 'Passing Basic Props to Typed Components',
      },
      durationSeconds: 495,
      youtubeId: 'mDu54a5U3OU',
      channel: 'Codevolution',
      summary:
        'Builds a component that receives strings, numbers, booleans, and objects through typed props.',
      transcript: [
        {
          t: 0,
          text: 'Builds a component that receives strings, numbers, booleans, and objects through typed props.',
        },
        { t: 99, text: 'Context and setup for this chapter' },
        { t: 223, text: 'Core concepts explained step by step' },
        { t: 347, text: 'Hands-on walkthrough and common mistakes' },
        { t: 446, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-04',
      number: 4,
      title: { en: 'Handling Event Props in TypeScript', id: 'Handling Event Props in TypeScript' },
      durationSeconds: 446,
      youtubeId: 'xNSIHFi8o2M',
      channel: 'Codevolution',
      summary:
        'Shows how to type click and change handlers passed down as props without losing inference.',
      transcript: [
        {
          t: 0,
          text: 'Shows how to type click and change handlers passed down as props without losing inference.',
        },
        { t: 89, text: 'Context and setup for this chapter' },
        { t: 201, text: 'Core concepts explained step by step' },
        { t: 312, text: 'Hands-on walkthrough and common mistakes' },
        { t: 401, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-05',
      number: 5,
      title: {
        en: 'Reusable Prop Types and Typing Tips',
        id: 'Reusable Prop Types and Typing Tips',
      },
      durationSeconds: 260,
      youtubeId: '4Ml7Lp_QcSo',
      channel: 'Codevolution',
      summary:
        'Covers extracting shared prop types and small habits that keep component types readable.',
      transcript: [
        {
          t: 0,
          text: 'Covers extracting shared prop types and small habits that keep component types readable.',
        },
        { t: 52, text: 'Context and setup for this chapter' },
        { t: 117, text: 'Core concepts explained step by step' },
        { t: 182, text: 'Hands-on walkthrough and common mistakes' },
        { t: 234, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-06',
      number: 6,
      title: { en: 'Typing the useState Hook', id: 'Typing the useState Hook' },
      durationSeconds: 275,
      youtubeId: '2NKNjeB0WVs',
      channel: 'Codevolution',
      summary:
        'Explains how state gets its type and how to avoid the common any pitfalls around useState.',
      transcript: [
        {
          t: 0,
          text: 'Explains how state gets its type and how to avoid the common any pitfalls around useState.',
        },
        { t: 55, text: 'Context and setup for this chapter' },
        { t: 124, text: 'Core concepts explained step by step' },
        { t: 193, text: 'Hands-on walkthrough and common mistakes' },
        { t: 248, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-07',
      number: 7,
      title: {
        en: 'Typing useReducer for Predictable State',
        id: 'Typing useReducer for Predictable State',
      },
      durationSeconds: 395,
      youtubeId: 'lSh9RyYcnPA',
      channel: 'Codevolution',
      summary:
        'Models a reducer with discriminated union actions so invalid state transitions fail at compile time.',
      transcript: [
        {
          t: 0,
          text: 'Models a reducer with discriminated union actions so invalid state transitions fail at compile time.',
        },
        { t: 79, text: 'Context and setup for this chapter' },
        { t: 178, text: 'Core concepts explained step by step' },
        { t: 277, text: 'Hands-on walkthrough and common mistakes' },
        { t: 356, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-08',
      number: 8,
      title: {
        en: 'Sharing Typed State with useContext',
        id: 'Sharing Typed State with useContext',
      },
      durationSeconds: 440,
      youtubeId: 'rbtTb9hLYS8',
      channel: 'Codevolution',
      summary:
        'Creates a typed context and hook so deeply nested components read shared state safely.',
      transcript: [
        {
          t: 0,
          text: 'Creates a typed context and hook so deeply nested components read shared state safely.',
        },
        { t: 88, text: 'Context and setup for this chapter' },
        { t: 198, text: 'Core concepts explained step by step' },
        { t: 308, text: 'Hands-on walkthrough and common mistakes' },
        { t: 396, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-09',
      number: 9,
      title: {
        en: 'Typing useRef for DOM and Mutable Values',
        id: 'Typing useRef for DOM and Mutable Values',
      },
      durationSeconds: 390,
      youtubeId: 'hA4i1RTbZ2A',
      channel: 'Codevolution',
      summary: 'Distinguishes read-only DOM refs from mutable refs and types both correctly.',
      transcript: [
        {
          t: 0,
          text: 'Distinguishes read-only DOM refs from mutable refs and types both correctly.',
        },
        { t: 78, text: 'Context and setup for this chapter' },
        { t: 176, text: 'Core concepts explained step by step' },
        { t: 273, text: 'Hands-on walkthrough and common mistakes' },
        { t: 351, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'production-react-typescript-10',
      number: 10,
      title: {
        en: 'Building Generic Reusable Components',
        id: 'Building Generic Reusable Components',
      },
      durationSeconds: 523,
      youtubeId: 'xFNk2nfDh4M',
      channel: 'Codevolution',
      summary:
        'Turns a list component into a generic that preserves the item type at the call site.',
      transcript: [
        {
          t: 0,
          text: 'Turns a list component into a generic that preserves the item type at the call site.',
        },
        { t: 105, text: 'Context and setup for this chapter' },
        { t: 235, text: 'Core concepts explained step by step' },
        { t: 366, text: 'Hands-on walkthrough and common mistakes' },
        { t: 471, text: 'Wrap-up and what to practise next' },
      ],
    },
  ],
};

export default course;
