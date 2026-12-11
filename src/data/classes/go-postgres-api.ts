import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'go-postgres-api',
  title: { en: 'Go & PostgreSQL API Foundations', id: 'Dasar API Go & PostgreSQL' },
  track: 'backend',
  level: 'intermediate',
  priceIdr: 129000,
  author: 'Anthony GG',
  summary: {
    en: 'REST endpoints, migrations, and clean error handling in idiomatic Go.',
    id: 'Endpoint REST, migrasi, dan penanganan error yang bersih dengan Go idiomatik.',
  },
  highlights: [
    'Idiomatic routing and handler layers',
    'Migrations and queries with pgx or sqlc',
    'Validation and error contracts at the boundary',
  ],
  chapters: [
    {
      id: 'go-postgres-api-01',
      number: 1,
      title: {
        en: 'Setting Up a Go API with Postgres and Docker',
        id: 'Setting Up a Go API with Postgres and Docker',
      },
      durationSeconds: 1850,
      youtubeId: 'pwZuNmAzaH8',
      channel: 'Anthony GG',
      summary:
        'Bootstraps the Go module, spins up Postgres in Docker, and connects the app to the database.',
      transcript: [
        {
          t: 0,
          text: 'Bootstraps the Go module, spins up Postgres in Docker, and connects the app to the database.',
        },
        { t: 370, text: 'Context and setup for this chapter' },
        { t: 833, text: 'Core concepts explained step by step' },
        { t: 1295, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1665, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-02',
      number: 2,
      title: {
        en: 'Structuring a Go API Project for Growth',
        id: 'Structuring a Go API Project for Growth',
      },
      durationSeconds: 1402,
      youtubeId: 'CJfE9kD_i7Q',
      channel: 'Anthony GG',
      summary:
        'Lays out packages and boundaries so handlers, storage, and configuration stay separable.',
      transcript: [
        {
          t: 0,
          text: 'Lays out packages and boundaries so handlers, storage, and configuration stay separable.',
        },
        { t: 280, text: 'Context and setup for this chapter' },
        { t: 631, text: 'Core concepts explained step by step' },
        { t: 981, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1262, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-03',
      number: 3,
      title: {
        en: 'Wiring Handlers to the Database Layer',
        id: 'Wiring Handlers to the Database Layer',
      },
      durationSeconds: 2742,
      youtubeId: 'gJx6gODwOwM',
      channel: 'Anthony GG',
      summary:
        'Connects HTTP routes to Postgres queries and returns JSON responses from the store.',
      transcript: [
        {
          t: 0,
          text: 'Connects HTTP routes to Postgres queries and returns JSON responses from the store.',
        },
        { t: 548, text: 'Context and setup for this chapter' },
        { t: 1234, text: 'Core concepts explained step by step' },
        { t: 1919, text: 'Hands-on walkthrough and common mistakes' },
        { t: 2468, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-04',
      number: 4,
      title: { en: 'Adding Database-Backed Endpoints', id: 'Adding Database-Backed Endpoints' },
      durationSeconds: 1845,
      youtubeId: 'f3mwdyxxMfg',
      channel: 'Anthony GG',
      summary:
        'Extends the API with persisted records, request parsing, and validation before inserts.',
      transcript: [
        {
          t: 0,
          text: 'Extends the API with persisted records, request parsing, and validation before inserts.',
        },
        { t: 369, text: 'Context and setup for this chapter' },
        { t: 830, text: 'Core concepts explained step by step' },
        { t: 1292, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1661, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-05',
      number: 5,
      title: { en: 'Managing Database Migrations in Go', id: 'Managing Database Migrations in Go' },
      durationSeconds: 248,
      youtubeId: 'tyDan_pFUHE',
      channel: 'Anthony GG',
      summary:
        'Introduces a migration tool so schema changes are versioned and repeatable across environments.',
      transcript: [
        {
          t: 0,
          text: 'Introduces a migration tool so schema changes are versioned and repeatable across environments.',
        },
        { t: 50, text: 'Context and setup for this chapter' },
        { t: 112, text: 'Core concepts explained step by step' },
        { t: 174, text: 'Hands-on walkthrough and common mistakes' },
        { t: 223, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-06',
      number: 6,
      title: {
        en: 'Adding JWT Authentication to the API',
        id: 'Adding JWT Authentication to the API',
      },
      durationSeconds: 2581,
      youtubeId: 'xYCVQpqQh7Q',
      channel: 'Anthony GG',
      summary:
        'Implements token creation and verification with middleware guarding protected routes.',
      transcript: [
        {
          t: 0,
          text: 'Implements token creation and verification with middleware guarding protected routes.',
        },
        { t: 516, text: 'Context and setup for this chapter' },
        { t: 1161, text: 'Core concepts explained step by step' },
        { t: 1807, text: 'Hands-on walkthrough and common mistakes' },
        { t: 2323, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-07',
      number: 7,
      title: {
        en: 'Implementing Sign-In and Token Issuing',
        id: 'Implementing Sign-In and Token Issuing',
      },
      durationSeconds: 3158,
      youtubeId: '9VRvEzXgImM',
      channel: 'Anthony GG',
      summary:
        'Builds the login flow: credential checks, password hashing, and returning a signed token.',
      transcript: [
        {
          t: 0,
          text: 'Builds the login flow: credential checks, password hashing, and returning a signed token.',
        },
        { t: 632, text: 'Context and setup for this chapter' },
        { t: 1421, text: 'Core concepts explained step by step' },
        { t: 2211, text: 'Hands-on walkthrough and common mistakes' },
        { t: 2842, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'go-postgres-api-08',
      number: 8,
      title: {
        en: 'Clean Error Handling in HTTP Handlers',
        id: 'Clean Error Handling in HTTP Handlers',
      },
      durationSeconds: 522,
      youtubeId: 'aS1cJfQ-LrQ',
      channel: 'Anthony GG',
      summary:
        'Refactors handlers to propagate errors consistently and map them onto correct status codes.',
      transcript: [
        {
          t: 0,
          text: 'Refactors handlers to propagate errors consistently and map them onto correct status codes.',
        },
        { t: 104, text: 'Context and setup for this chapter' },
        { t: 235, text: 'Core concepts explained step by step' },
        { t: 365, text: 'Hands-on walkthrough and common mistakes' },
        { t: 470, text: 'Wrap-up and what to practise next' },
      ],
    },
  ],
};

export default course;
