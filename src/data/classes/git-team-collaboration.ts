import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'git-team-collaboration',
  title: {
    en: 'Git & Team Collaboration for Internships',
    id: 'Git & Kolaborasi Tim untuk Magang',
  },
  track: 'foundations',
  level: 'beginner',
  priceIdr: 0,
  author: 'Net Ninja',
  summary: {
    en: 'Branches, rebases, conflict resolution, and PR etiquette on a real team.',
    id: 'Branch, rebase, resolusi konflik, dan etiket PR di tim nyata.',
  },
  highlights: [
    'Branching models teams actually use',
    'Rebase, conflicts and safe history',
    'PR etiquette that gets fast reviews',
  ],
  chapters: [
    {
      id: 'git-team-collaboration-01',
      number: 1,
      title: { en: 'Why teams use version control', id: 'Why teams use version control' },
      durationSeconds: 345,
      youtubeId: '3RjQznt-8kE',
      channel: 'Net Ninja',
      summary:
        'Explains what Git solves, how a commit history protects work, and why every team expects it.',
      transcript: [
        {
          t: 0,
          text: 'Explains what Git solves, how a commit history protects work, and why every team expects it.',
        },
        { t: 69, text: 'Context and setup for this chapter' },
        { t: 155, text: 'Core concepts explained step by step' },
        { t: 241, text: 'Hands-on walkthrough and common mistakes' },
        { t: 311, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-02',
      number: 2,
      title: { en: 'Installing and configuring Git', id: 'Installing and configuring Git' },
      durationSeconds: 330,
      youtubeId: 'MFtsLRphqDM',
      channel: 'Net Ninja',
      summary:
        'Walks through installing Git on your machine and setting the identity and defaults you need.',
      transcript: [
        {
          t: 0,
          text: 'Walks through installing Git on your machine and setting the identity and defaults you need.',
        },
        { t: 66, text: 'Context and setup for this chapter' },
        { t: 149, text: 'Core concepts explained step by step' },
        { t: 231, text: 'Hands-on walkthrough and common mistakes' },
        { t: 297, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-03',
      number: 3,
      title: { en: 'Creating your first repository', id: 'Creating your first repository' },
      durationSeconds: 264,
      youtubeId: 'v0Ch3yWQ-Zc',
      channel: 'Net Ninja',
      summary:
        'Shows how to initialise a repo, what the hidden Git folder does, and how to check its status.',
      transcript: [
        {
          t: 0,
          text: 'Shows how to initialise a repo, what the hidden Git folder does, and how to check its status.',
        },
        { t: 53, text: 'Context and setup for this chapter' },
        { t: 119, text: 'Core concepts explained step by step' },
        { t: 185, text: 'Hands-on walkthrough and common mistakes' },
        { t: 238, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-04',
      number: 4,
      title: { en: 'Staging files and making commits', id: 'Staging files and making commits' },
      durationSeconds: 407,
      youtubeId: 'Fhgga2s_RmM',
      channel: 'Net Ninja',
      summary:
        'Demonstrates staging changes, writing meaningful commit messages, and reviewing the log.',
      transcript: [
        {
          t: 0,
          text: 'Demonstrates staging changes, writing meaningful commit messages, and reviewing the log.',
        },
        { t: 81, text: 'Context and setup for this chapter' },
        { t: 183, text: 'Core concepts explained step by step' },
        { t: 285, text: 'Hands-on walkthrough and common mistakes' },
        { t: 366, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-05',
      number: 5,
      title: {
        en: 'Branching and switching between work',
        id: 'Branching and switching between work',
      },
      durationSeconds: 606,
      youtubeId: 'QV0kVNvkMxc',
      channel: 'Net Ninja',
      summary:
        'Covers creating branches, moving between them, and why feature work should never happen on main.',
      transcript: [
        {
          t: 0,
          text: 'Covers creating branches, moving between them, and why feature work should never happen on main.',
        },
        { t: 121, text: 'Context and setup for this chapter' },
        { t: 273, text: 'Core concepts explained step by step' },
        { t: 424, text: 'Hands-on walkthrough and common mistakes' },
        { t: 545, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-06',
      number: 6,
      title: {
        en: 'Merging branches and resolving conflicts',
        id: 'Merging branches and resolving conflicts',
      },
      durationSeconds: 500,
      youtubeId: 'XX-Kct0PfFc',
      channel: 'Net Ninja',
      summary:
        'Explains fast-forward and three-way merges plus a step-by-step fix for conflict markers.',
      transcript: [
        {
          t: 0,
          text: 'Explains fast-forward and three-way merges plus a step-by-step fix for conflict markers.',
        },
        { t: 100, text: 'Context and setup for this chapter' },
        { t: 225, text: 'Core concepts explained step by step' },
        { t: 350, text: 'Hands-on walkthrough and common mistakes' },
        { t: 450, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-07',
      number: 7,
      title: {
        en: 'Rebase versus merge in team history',
        id: 'Rebase versus merge in team history',
      },
      durationSeconds: 274,
      youtubeId: '0chZFIZLR_0',
      channel: 'ByteByteGo',
      summary:
        'Visually contrasts merge commits with rebasing and the situations where each is safe to use.',
      transcript: [
        {
          t: 0,
          text: 'Visually contrasts merge commits with rebasing and the situations where each is safe to use.',
        },
        { t: 55, text: 'Context and setup for this chapter' },
        { t: 123, text: 'Core concepts explained step by step' },
        { t: 192, text: 'Hands-on walkthrough and common mistakes' },
        { t: 247, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'git-team-collaboration-08',
      number: 8,
      title: {
        en: 'Opening pull requests and reviewing on GitHub',
        id: 'Opening pull requests and reviewing on GitHub',
      },
      durationSeconds: 732,
      youtubeId: 'MnUd31TvBoU',
      channel: 'Net Ninja',
      summary:
        'Follows a branch to a pushed remote, a pull request, review comments, and a clean merge.',
      transcript: [
        {
          t: 0,
          text: 'Follows a branch to a pushed remote, a pull request, review comments, and a clean merge.',
        },
        { t: 146, text: 'Context and setup for this chapter' },
        { t: 329, text: 'Core concepts explained step by step' },
        { t: 512, text: 'Hands-on walkthrough and common mistakes' },
        { t: 659, text: 'Wrap-up and what to practise next' },
      ],
    },
  ],
};

export default course;
