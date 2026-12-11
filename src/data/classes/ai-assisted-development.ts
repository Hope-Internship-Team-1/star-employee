import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'ai-assisted-development',
  title: {
    en: 'AI-Assisted Development: Prompting for Engineers',
    id: 'Pengembangan Berbantuan AI: Prompting untuk Engineer',
  },
  track: 'ai',
  level: 'beginner',
  priceIdr: 99000,
  author: 'Net Ninja',
  summary: {
    en: 'Use LLMs for review, tests, and refactors without shipping hallucinated code.',
    id: 'Pakai LLM untuk review, tes, dan refactor tanpa mengirim kode halusinasi.',
  },
  highlights: [
    'Prompts that return reviewable diffs',
    'Tests and refactors with a human gate',
    'Spotting plausible-but-wrong code',
  ],
  chapters: [
    {
      id: 'ai-assisted-development-01',
      number: 1,
      title: {
        en: 'AI coding tools, models, and editor setup',
        id: 'AI coding tools, models, and editor setup',
      },
      durationSeconds: 626,
      youtubeId: '6sn6S6nJ22o',
      channel: 'Net Ninja',
      summary:
        'Surveys the assistant landscape, compares model choices, and installs the editor tooling used throughout.',
      transcript: [
        {
          t: 0,
          text: 'Surveys the assistant landscape, compares model choices, and installs the editor tooling used throughout.',
        },
        { t: 125, text: 'Context and setup for this chapter' },
        { t: 282, text: 'Core concepts explained step by step' },
        { t: 438, text: 'Hands-on walkthrough and common mistakes' },
        { t: 563, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-02',
      number: 2,
      title: { en: 'Inline completions and chat basics', id: 'Inline completions and chat basics' },
      durationSeconds: 732,
      youtubeId: '95JIiDgXRCE',
      channel: 'Net Ninja',
      summary:
        'Practises accepting, rejecting, and rewording suggestions so completions stay small and reviewable.',
      transcript: [
        {
          t: 0,
          text: 'Practises accepting, rejecting, and rewording suggestions so completions stay small and reviewable.',
        },
        { t: 146, text: 'Context and setup for this chapter' },
        { t: 329, text: 'Core concepts explained step by step' },
        { t: 512, text: 'Hands-on walkthrough and common mistakes' },
        { t: 659, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-03',
      number: 3,
      title: {
        en: 'Edit mode and agent mode in practice',
        id: 'Edit mode and agent mode in practice',
      },
      durationSeconds: 523,
      youtubeId: 'm89blCRd7DA',
      channel: 'Net Ninja',
      summary:
        'Compares targeted edits with multi-file agent runs and sets the scope limits each mode needs.',
      transcript: [
        {
          t: 0,
          text: 'Compares targeted edits with multi-file agent runs and sets the scope limits each mode needs.',
        },
        { t: 105, text: 'Context and setup for this chapter' },
        { t: 235, text: 'Core concepts explained step by step' },
        { t: 366, text: 'Hands-on walkthrough and common mistakes' },
        { t: 471, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-04',
      number: 4,
      title: {
        en: 'Giving the assistant the right context',
        id: 'Giving the assistant the right context',
      },
      durationSeconds: 674,
      youtubeId: 'fn-D7qQXEtA',
      channel: 'Net Ninja',
      summary:
        'Shows how attached files, open tabs, and docs change answer quality and reduce invented APIs.',
      transcript: [
        {
          t: 0,
          text: 'Shows how attached files, open tabs, and docs change answer quality and reduce invented APIs.',
        },
        { t: 135, text: 'Context and setup for this chapter' },
        { t: 303, text: 'Core concepts explained step by step' },
        { t: 472, text: 'Hands-on walkthrough and common mistakes' },
        { t: 607, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-05',
      number: 5,
      title: {
        en: 'Project instruction files and guardrails',
        id: 'Project instruction files and guardrails',
      },
      durationSeconds: 566,
      youtubeId: 'uovWbm6KneM',
      channel: 'Net Ninja',
      summary:
        'Writes repo-level rules for conventions, commands, and boundaries so generated code matches the codebase.',
      transcript: [
        {
          t: 0,
          text: 'Writes repo-level rules for conventions, commands, and boundaries so generated code matches the codebase.',
        },
        { t: 113, text: 'Context and setup for this chapter' },
        { t: 255, text: 'Core concepts explained step by step' },
        { t: 396, text: 'Hands-on walkthrough and common mistakes' },
        { t: 509, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-06',
      number: 6,
      title: {
        en: 'Using Git to keep AI edits reversible',
        id: 'Using Git to keep AI edits reversible',
      },
      durationSeconds: 539,
      youtubeId: 'EcRSSH2Tedc',
      channel: 'Net Ninja',
      summary:
        'Uses small commits and diffs as the safety net for agent changes you may need to throw away.',
      transcript: [
        {
          t: 0,
          text: 'Uses small commits and diffs as the safety net for agent changes you may need to throw away.',
        },
        { t: 108, text: 'Context and setup for this chapter' },
        { t: 243, text: 'Core concepts explained step by step' },
        { t: 377, text: 'Hands-on walkthrough and common mistakes' },
        { t: 485, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'ai-assisted-development-07',
      number: 7,
      title: {
        en: 'Reviewing AI-generated code before it ships',
        id: 'Reviewing AI-generated code before it ships',
      },
      durationSeconds: 860,
      youtubeId: 'As2xy_cSx00',
      channel: 'Owain Lewis - 100x Engineering',
      summary:
        'Runs a senior review pass over generated code, checking assumptions, edge cases, and hidden cost.',
      transcript: [
        { t: 0, text: 'The problem with AI-generated code' },
        { t: 45, text: 'Why code review matters' },
        { t: 90, text: 'AI review vs human review' },
        { t: 150, text: 'Layer 1: Automating the obvious' },
        { t: 240, text: 'Layer 2: Reviewing locally' },
        { t: 330, text: 'Layer 3: Automated platform checks' },
        { t: 375, text: 'Layer 4: Human review' },
        { t: 420, text: 'My honest take' },
      ],
    },
    {
      id: 'ai-assisted-development-08',
      number: 8,
      title: {
        en: 'Test-driven prompts that catch bad code',
        id: 'Test-driven prompts that catch bad code',
      },
      durationSeconds: 956,
      youtubeId: 'TGqSpHgRris',
      channel: 'Zen van Riel',
      summary:
        'Writes failing tests first so the assistant has a concrete target and hallucinations surface immediately.',
      transcript: [
        { t: 0, text: 'Why AI Code Breaks in Production' },
        { t: 38, text: 'New feature concept' },
        { t: 136, text: 'Test-Driven Development Methodology' },
        { t: 331, text: 'Writing Tests Before Implementation' },
        { t: 592, text: 'Java vs Python: Strict Typing Advantages' },
        { t: 793, text: 'Frontend Without TDD: Real Debugging' },
      ],
    },
  ],
};

export default course;
