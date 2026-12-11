import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'one-page-it-resume',
  title: {
    en: 'Writing a 1-Page Indonesian IT Resume',
    id: 'Menulis Resume IT Satu Halaman untuk Indonesia',
  },
  track: 'resume',
  level: 'beginner',
  priceIdr: 0,
  author: 'Jeff Su',
  summary: {
    en: 'Turn campus capstones into measurable engineering bullets that pass recruiter screens.',
    id: 'Ubah capstone kampus menjadi poin pengalaman terukur yang lolos seleksi rekruter.',
  },
  highlights: [
    'ATS-safe one-page structure',
    'Metrics that turn campus projects into impact',
    'What Indonesian recruiters screen for in fresh grads',
  ],
  chapters: [
    {
      id: 'one-page-it-resume-01',
      number: 1,
      title: {
        en: 'Five Rules of an Effective Tech Resume',
        id: 'Five Rules of an Effective Tech Resume',
      },
      durationSeconds: 517,
      youtubeId: 'Tt08KmFfIYQ',
      channel: 'Jeff Su',
      summary:
        'Sets the baseline for resume content: relevance, evidence, brevity, formatting, and honesty.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 57, text: 'Quick Disclaimer' },
        { t: 66, text: 'The 5 Key Learnings' },
        { t: 119, text: 'Add LinkedIn Profile' },
        { t: 201, text: 'Include the "Right" Keywords' },
        { t: 281, text: 'Add Measurable Results' },
        { t: 362, text: 'The Right Length' },
        { t: 425, text: 'Buzzwords and Clichés' },
        { t: 475, text: 'Quick Summary' },
      ],
    },
    {
      id: 'one-page-it-resume-02',
      number: 2,
      title: {
        en: 'Anatomy of a Resume That Lands Interviews',
        id: 'Anatomy of a Resume That Lands Interviews',
      },
      durationSeconds: 822,
      youtubeId: 'bwgjvzMSlMQ',
      channel: 'NeetCode',
      summary:
        'Walks through a real software engineer resume section by section and explains what earns screen time.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 58, text: 'Both Resumes' },
        { t: 100, text: 'Resume 1 - Education' },
        { t: 195, text: 'Resume 1 - Experience' },
        { t: 391, text: 'Resume 1 - Projects' },
        { t: 558, text: 'Resume 1 - Skills' },
        { t: 625, text: 'Resume 2' },
        { t: 765, text: 'Is resume important?' },
      ],
    },
    {
      id: 'one-page-it-resume-03',
      number: 3,
      title: { en: 'Formatting a Clean One-Page Resume', id: 'Formatting a Clean One-Page Resume' },
      durationSeconds: 637,
      youtubeId: '8QbxfWBKziY',
      channel: 'Greg Langstaff',
      summary:
        'Shows margin, spacing, and section ordering choices that keep a technical resume on exactly one page.',
      transcript: [
        {
          t: 0,
          text: 'Shows margin, spacing, and section ordering choices that keep a technical resume on exactly one page.',
        },
        { t: 127, text: 'Context and setup for this chapter' },
        { t: 287, text: 'Core concepts explained step by step' },
        { t: 446, text: 'Hands-on walkthrough and common mistakes' },
        { t: 573, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'one-page-it-resume-04',
      number: 4,
      title: {
        en: 'Shaping a Developer Resume for Real Hiring',
        id: 'Shaping a Developer Resume for Real Hiring',
      },
      durationSeconds: 1155,
      youtubeId: 'fD0E57QYSPk',
      channel: 'Anthony Sistilli',
      summary:
        'Adapts resume content specifically for engineering roles, from project framing to stack keywords.',
      transcript: [
        { t: 0, text: 'the problem with current resumes' },
        { t: 62, text: 'disclaimer' },
        { t: 85, text: 'What ATS is' },
        { t: 103, text: 'What a GOOD resume looks like' },
        { t: 165, text: 'Overall formatting rules (fonts, pages, templates, etc)' },
        { t: 270, text: 'UNDERSTAND WHO READS YOUR RESUME!!!' },
        { t: 375, text: 'Unfair bonuses that help your resume stand out' },
        { t: 390, text: 'What BAD resumes look like (DO NOT DO THIS)' },
        { t: 480, text: 'Section 1: Personal information / Header' },
        { t: 580, text: 'Section 2: Summary / Personal Intro' },
        { t: 713, text: 'Section 3: SKILLS / TECHNOLOGIES' },
        { t: 769, text: 'Section 4: Work Experience / Projects' },
        { t: 908, text: 'Section 5: Education' },
        { t: 945, text: 'Rule of thumb of when to add a project to your resume' },
        { t: 964, text: 'Who gets hired the MOST' },
        { t: 1000, text: 'ATS Systems & How to Game ATS screeners with your resume' },
        {
          t: 1080,
          text: "The motivation you're looking for to crush finding a dev job (i got u bro)",
        },
      ],
    },
    {
      id: 'one-page-it-resume-05',
      number: 5,
      title: {
        en: 'Making Your Resume Pass ATS Parsing',
        id: 'Making Your Resume Pass ATS Parsing',
      },
      durationSeconds: 505,
      youtubeId: 'Bon1BvjL7N0',
      channel: 'Jobscan',
      summary:
        'Demonstrates how applicant tracking systems read a file and which layout choices break parsing.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 10, text: "What an ATS actually is (and isn't)" },
        { t: 92, text: 'What changed in 2026: AI screeners on top of the ATS' },
        { t: 185, text: 'The formatting rules that parse cleanly' },
        { t: 269, text: 'Keyword matching without keyword stuffing' },
        { t: 356, text: 'How to check your resume before you apply (live scan)' },
        { t: 432, text: 'Recap and the one thing to do next' },
      ],
    },
    {
      id: 'one-page-it-resume-06',
      number: 6,
      title: {
        en: 'Updating Your Resume for AI Screening',
        id: 'Updating Your Resume for AI Screening',
      },
      durationSeconds: 789,
      youtubeId: 'N1Fm4JYae1I',
      channel: 'Jeff Su',
      summary:
        'Explains how automated screening changes keyword strategy and what recruiters now skim for.',
      transcript: [
        { t: 0, text: 'Résumé Guide for the AI Era' },
        { t: 37, text: 'Top 5 Key Takeaways' },
        { t: 137, text: 'Rule 1: Make Sure AI can Read your Résumé' },
        { t: 224, text: 'Rule 2: Make Your Fit Obvious' },
        { t: 369, text: 'Rule 3: Know Where AI Should Stop' },
        { t: 517, text: 'Rule 4: Prove Your Impact with Numbers' },
        { t: 634, text: 'Rule 5: Prove Your AI Skills' },
        { t: 749, text: 'Your Résumé Checklist in the AI Era' },
      ],
    },
    {
      id: 'one-page-it-resume-07',
      number: 7,
      title: {
        en: 'Fixing the Most Common Resume Mistake',
        id: 'Fixing the Most Common Resume Mistake',
      },
      durationSeconds: 365,
      youtubeId: 'IW472-d_8bs',
      channel: 'Jeff Su',
      summary:
        'Diagnoses the one phrasing habit that drains impact from otherwise strong bullet points.',
      transcript: [
        { t: 0, text: 'Why Most Resume Advice Suck' },
        { t: 37, text: 'The Most Common Resume Mistake' },
        { t: 73, text: 'How to Fix the Most Common Resume Mistake' },
        { t: 122, text: 'Bullet Point Example 1' },
        { t: 162, text: 'Use Teal to Create Your Resume' },
        { t: 227, text: 'Bullet Point Example 2' },
        { t: 267, text: 'Fool-Proof Technique for Anyone' },
        { t: 339, text: 'Recap: How to Fix Common Resume Mistake' },
      ],
    },
    {
      id: 'one-page-it-resume-08',
      number: 8,
      title: {
        en: 'Avoiding Five Costly Resume Mistakes',
        id: 'Avoiding Five Costly Resume Mistakes',
      },
      durationSeconds: 401,
      youtubeId: 'pjqi_M3SPwY',
      channel: 'Jeff Su',
      summary:
        'Reviews real resumes and corrects five recurring errors before you send applications.',
      transcript: [
        { t: 0, text: '5 Resume Mistakes to Avoid' },
        { t: 42, text: 'Putting Education above Experience' },
        { t: 112, text: 'Not Showing Impact' },
        { t: 173, text: 'Failing to Include Meaningful Metrics' },
        { t: 272, text: 'Not Tailoring Resume for Each Application' },
        { t: 334, text: 'Overlooking the Small Things' },
      ],
    },
  ],
};

export default course;
