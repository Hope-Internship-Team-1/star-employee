import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'sql-data-analysis',
  title: {
    en: 'SQL & Data Analysis for Business Decisions',
    id: 'SQL & Analisis Data untuk Keputusan Bisnis',
  },
  track: 'data',
  level: 'beginner',
  priceIdr: 109000,
  author: 'Alex The Analyst',
  summary: {
    en: 'Joins, aggregation, and window functions applied to hiring and product funnels.',
    id: 'Join, agregasi, dan window function untuk funnel rekrutmen dan produk.',
  },
  highlights: [
    'Joins without accidental duplicates',
    'Aggregations that answer business questions',
    'Window functions for funnels and cohorts',
  ],
  chapters: [
    {
      id: 'sql-data-analysis-01',
      number: 1,
      title: {
        en: 'Installing MySQL and creating your first database',
        id: 'Installing MySQL and creating your first database',
      },
      durationSeconds: 724,
      youtubeId: 'wgRwITQHszU',
      channel: 'Alex The Analyst',
      summary:
        'Sets up MySQL, loads a sample database, and confirms the first query runs end to end.',
      transcript: [
        {
          t: 0,
          text: 'Sets up MySQL, loads a sample database, and confirms the first query runs end to end.',
        },
        { t: 145, text: 'Context and setup for this chapter' },
        { t: 326, text: 'Core concepts explained step by step' },
        { t: 507, text: 'Hands-on walkthrough and common mistakes' },
        { t: 652, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-02',
      number: 2,
      title: {
        en: 'Selecting columns: reading rows from a table',
        id: 'Selecting columns: reading rows from a table',
      },
      durationSeconds: 660,
      youtubeId: 'HYD8KjPB9F8',
      channel: 'Alex The Analyst',
      summary:
        'Practises SELECT, column aliases and DISTINCT on a real table before adding any filters.',
      transcript: [
        {
          t: 0,
          text: 'Practises SELECT, column aliases and DISTINCT on a real table before adding any filters.',
        },
        { t: 132, text: 'Context and setup for this chapter' },
        { t: 297, text: 'Core concepts explained step by step' },
        { t: 462, text: 'Hands-on walkthrough and common mistakes' },
        { t: 594, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-03',
      number: 3,
      title: {
        en: 'Filtering rows with WHERE for business questions',
        id: 'Filtering rows with WHERE for business questions',
      },
      durationSeconds: 747,
      youtubeId: 'MARn_mssG4A',
      channel: 'Alex The Analyst',
      summary:
        'Narrows results with comparison, AND/OR and NULL checks so queries answer one question precisely.',
      transcript: [
        {
          t: 0,
          text: 'Narrows results with comparison, AND/OR and NULL checks so queries answer one question precisely.',
        },
        { t: 149, text: 'Context and setup for this chapter' },
        { t: 336, text: 'Core concepts explained step by step' },
        { t: 523, text: 'Hands-on walkthrough and common mistakes' },
        { t: 672, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-04',
      number: 4,
      title: {
        en: 'Grouping and sorting results into summary counts',
        id: 'Grouping and sorting results into summary counts',
      },
      durationSeconds: 646,
      youtubeId: 'zgYqUP_PhQo',
      channel: 'Alex The Analyst',
      summary:
        'Turns detailed rows into counts and averages with GROUP BY, then orders the output for reporting.',
      transcript: [
        {
          t: 0,
          text: 'Turns detailed rows into counts and averages with GROUP BY, then orders the output for reporting.',
        },
        { t: 129, text: 'Context and setup for this chapter' },
        { t: 291, text: 'Core concepts explained step by step' },
        { t: 452, text: 'Hands-on walkthrough and common mistakes' },
        { t: 581, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-05',
      number: 5,
      title: {
        en: 'Joins: combining hiring and product data tables',
        id: 'Joins: combining hiring and product data tables',
      },
      durationSeconds: 1030,
      youtubeId: 'lXQzD09BOH0',
      channel: 'Alex The Analyst',
      summary:
        'Combines related tables with inner, left and right joins, the core skill for funnel and hiring analysis.',
      transcript: [
        {
          t: 0,
          text: 'Combines related tables with inner, left and right joins, the core skill for funnel and hiring analysis.',
        },
        { t: 206, text: 'Context and setup for this chapter' },
        { t: 464, text: 'Core concepts explained step by step' },
        { t: 721, text: 'Hands-on walkthrough and common mistakes' },
        { t: 927, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-06',
      number: 6,
      title: {
        en: 'Subqueries: breaking analysis into two steps',
        id: 'Subqueries: breaking analysis into two steps',
      },
      durationSeconds: 660,
      youtubeId: 'Vj6RqA_X-IE',
      channel: 'Alex The Analyst',
      summary: 'Uses subqueries in WHERE and SELECT to stage a result before filtering on it.',
      transcript: [
        {
          t: 0,
          text: 'Uses subqueries in WHERE and SELECT to stage a result before filtering on it.',
        },
        { t: 132, text: 'Context and setup for this chapter' },
        { t: 297, text: 'Core concepts explained step by step' },
        { t: 462, text: 'Hands-on walkthrough and common mistakes' },
        { t: 594, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-07',
      number: 7,
      title: {
        en: 'CTEs: writing readable multi-step analysis queries',
        id: 'CTEs: writing readable multi-step analysis queries',
      },
      durationSeconds: 631,
      youtubeId: 'UC7uvOqcUTs',
      channel: 'Alex The Analyst',
      summary:
        'Rewrites nested subqueries as common table expressions so long analysis stays reviewable.',
      transcript: [
        {
          t: 0,
          text: 'Rewrites nested subqueries as common table expressions so long analysis stays reviewable.',
        },
        { t: 126, text: 'Context and setup for this chapter' },
        { t: 284, text: 'Core concepts explained step by step' },
        { t: 442, text: 'Hands-on walkthrough and common mistakes' },
        { t: 568, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'sql-data-analysis-08',
      number: 8,
      title: {
        en: 'Window functions: ranks and running totals',
        id: 'Window functions: ranks and running totals',
      },
      durationSeconds: 808,
      youtubeId: '7NBt0V8ebGk',
      channel: 'Alex The Analyst',
      summary:
        'Applies ROW_NUMBER, RANK and partition-based aggregates for leaderboards and cumulative trends.',
      transcript: [
        {
          t: 0,
          text: 'Applies ROW_NUMBER, RANK and partition-based aggregates for leaderboards and cumulative trends.',
        },
        { t: 162, text: 'Context and setup for this chapter' },
        { t: 364, text: 'Core concepts explained step by step' },
        { t: 566, text: 'Hands-on walkthrough and common mistakes' },
        { t: 727, text: 'Wrap-up and what to practise next' },
      ],
    },
  ],
};

export default course;
