import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'security-fundamentals',
  title: {
    en: 'Security Fundamentals for Junior Developers',
    id: 'Dasar Keamanan untuk Developer Junior',
  },
  track: 'security',
  level: 'intermediate',
  priceIdr: 119000,
  author: 'Aikido Security',
  summary: {
    en: 'OWASP top issues in the code you write: authz, injection, secrets, dependency risk.',
    id: 'Isu OWASP utama di kode yang kamu tulis: otorisasi, injection, secret, dan risiko dependensi.',
  },
  highlights: [
    'Authn versus authz mistakes',
    'Injection, secrets and dependency risk',
    'Threat modelling for small features',
  ],
  chapters: [
    {
      id: 'security-fundamentals-01',
      number: 1,
      title: {
        en: 'The OWASP Top 10 in 2025: how to read it',
        id: 'The OWASP Top 10 in 2025: how to read it',
      },
      durationSeconds: 1475,
      youtubeId: 'Jzr0Jdnq_EI',
      channel: 'Aikido Security',
      summary:
        'Tours the current OWASP categories and explains how the list maps to code an application developer writes.',
      transcript: [
        { t: 7, text: 'Why the OWASP Top 10 (2025) matters' },
        { t: 80, text: '1 Broken Access Control' },
        { t: 222, text: '2 Security Misconfiguration' },
        { t: 351, text: '3 Software Supply Chain Failures' },
        { t: 480, text: '4 Cryptographic Failures' },
        { t: 579, text: '5 Injection' },
        { t: 724, text: '6 Insecure Design' },
        { t: 840, text: '7 Authentication Failures' },
        { t: 1122, text: '8 Software & Data Integrity Failures' },
        { t: 1260, text: '9 Logging & Alerting Failures' },
        { t: 1349, text: '10 Mishandling Exceptional Conditions' },
        { t: 1452, text: 'Wrap-up: Key takeaways + next steps' },
      ],
    },
    {
      id: 'security-fundamentals-02',
      number: 2,
      title: { en: 'Broken access control in real code', id: 'Broken access control in real code' },
      durationSeconds: 423,
      youtubeId: 'vUFVxoV5y_I',
      channel: 'Aikido Security',
      summary:
        "Shows how missing authorisation checks expose other users' records and how to fix the pattern.",
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 17, text: 'What is Broken Access Control -' },
        { t: 47, text: 'Common causes' },
        { t: 118, text: 'Optus Breach' },
        { t: 262, text: 'Prevention' },
        { t: 330, text: 'Security tools' },
      ],
    },
    {
      id: 'security-fundamentals-03',
      number: 3,
      title: {
        en: 'Cryptographic failures: secrets and stored data',
        id: 'Cryptographic failures: secrets and stored data',
      },
      durationSeconds: 311,
      youtubeId: 'cftWboGdETE',
      channel: 'Aikido Security',
      summary:
        'Covers weak hashing, leaked keys, and transport mistakes that turn one breach into many.',
      transcript: [
        { t: 0, text: 'intro' },
        { t: 23, text: 'What are cryptographic failures' },
        { t: 34, text: 'Causes of cryptographic failures' },
        { t: 55, text: 'Weak or deprecated cryptographic algorithms' },
        { t: 75, text: 'Why MD5 is broken' },
        { t: 94, text: 'Freecycle breach' },
        { t: 120, text: 'Poor key management' },
        { t: 177, text: 'Preventing cryptographic failures' },
        { t: 237, text: 'Tools to prevent cryptographic failures' },
        { t: 298, text: 'Outro and plea for subscribers' },
      ],
    },
    {
      id: 'security-fundamentals-04',
      number: 4,
      title: {
        en: 'Injection: SQL injection and cross-site scripting',
        id: 'Injection: SQL injection and cross-site scripting',
      },
      durationSeconds: 764,
      youtubeId: 'wu6FAsiFhv0',
      channel: 'Aikido Security',
      summary:
        'Demonstrates injection through queries and rendered input, with parameterised queries and escaping as fixes.',
      transcript: [
        { t: 0, text: 'intro' },
        { t: 38, text: 'What are injection attacks/vulnerabilities' },
        { t: 64, text: 'SQL injection' },
        { t: 250, text: 'Code Injection' },
        { t: 327, text: 'XSS' },
        { t: 533, text: 'Breaches from injection' },
        { t: 629, text: 'Preventing injection' },
      ],
    },
    {
      id: 'security-fundamentals-05',
      number: 5,
      title: {
        en: 'Insecure design and missing threat models',
        id: 'Insecure design and missing threat models',
      },
      durationSeconds: 570,
      youtubeId: 'Gux_NKSTess',
      channel: 'Aikido Security',
      summary:
        'Explains why some flaws are architectural, and how abuse-case thinking catches them before launch.',
      transcript: [
        {
          t: 0,
          text: 'Explains why some flaws are architectural, and how abuse-case thinking catches them before launch.',
        },
        { t: 114, text: 'Context and setup for this chapter' },
        { t: 257, text: 'Core concepts explained step by step' },
        { t: 399, text: 'Hands-on walkthrough and common mistakes' },
        { t: 513, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'security-fundamentals-06',
      number: 6,
      title: {
        en: 'Security misconfiguration: defaults that leak',
        id: 'Security misconfiguration: defaults that leak',
      },
      durationSeconds: 703,
      youtubeId: '67cuz8aOvjk',
      channel: 'Aikido Security',
      summary:
        'Walks through debug flags, open storage, and default credentials that ship straight to production.',
      transcript: [
        {
          t: 0,
          text: 'Walks through debug flags, open storage, and default credentials that ship straight to production.',
        },
        { t: 141, text: 'Context and setup for this chapter' },
        { t: 316, text: 'Core concepts explained step by step' },
        { t: 492, text: 'Hands-on walkthrough and common mistakes' },
        { t: 633, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'security-fundamentals-07',
      number: 7,
      title: {
        en: 'Vulnerable and outdated dependencies',
        id: 'Vulnerable and outdated dependencies',
      },
      durationSeconds: 899,
      youtubeId: 'XCy9uZBFQA4',
      channel: 'Aikido Security',
      summary:
        'Shows how transitive packages age into risk and how to triage and update them without breaking builds.',
      transcript: [
        {
          t: 0,
          text: 'Shows how transitive packages age into risk and how to triage and update them without breaking builds.',
        },
        { t: 180, text: 'Context and setup for this chapter' },
        { t: 405, text: 'Core concepts explained step by step' },
        { t: 629, text: 'Hands-on walkthrough and common mistakes' },
        { t: 809, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'security-fundamentals-08',
      number: 8,
      title: {
        en: 'Authentication and session failures',
        id: 'Authentication and session failures',
      },
      durationSeconds: 568,
      youtubeId: 'IDKhNPlHMOY',
      channel: 'Aikido Security',
      summary:
        'Reviews login, password reset, and session handling bugs that let attackers take over accounts.',
      transcript: [
        { t: 0, text: 'Intro: What Are Identification & Authentication Failures?' },
        { t: 41, text: "Authentication vs Authorization (Don't Confuse Them!)" },
        { t: 82, text: '4 Major Failure Types You Must Know' },
        { t: 108, text: 'Credential Stuffing Explained' },
        { t: 172, text: 'Brute Force Attacks: When They Work (or Don’t)' },
        { t: 210, text: 'Real-World Example: Disney+ & Nvidia Hacks' },
        { t: 250, text: 'Default Credentials: Still a Huge Problem' },
        { t: 285, text: 'IoT Hacks & the Mirai Botnet' },
        { t: 330, text: 'Session Management Failures' },
        { t: 404, text: 'Facebook’s Session Token Leak Example' },
        { t: 430, text: 'Fixing the Problem: 7 Essential Mitigations' },
        { t: 440, text: 'Strong Password Hashing (Not MD5!)' },
        { t: 459, text: 'Rate-Limiting Login Attempts' },
        { t: 474, text: 'Use and Enforce Multi-Factor Authentication (MFA)' },
        { t: 494, text: 'Secure Session Token Practices' },
        { t: 530, text: 'Password Reset Flows Done Right' },
        { t: 550, text: 'Outro & Next Video Sneak Peek' },
      ],
    },
  ],
};

export default course;
