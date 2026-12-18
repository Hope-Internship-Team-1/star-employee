import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'technical-screening-dsa',
  title: {
    en: 'Technical Screening: Data Structures & Algorithms',
    id: 'Seleksi Teknis: Struktur Data & Algoritma',
  },
  track: 'interview',
  level: 'intermediate',
  priceIdr: 119000,
  author: 'Greg Hogg',
  summary: {
    en: 'Pattern-based practice for live coding screens: arrays, hashing, two pointers, trees, graphs.',
    id: 'Latihan berbasis pola untuk live coding: array, hashing, two pointer, tree, dan graph.',
  },
  highlights: [
    'Big-O you can explain out loud',
    'Patterns for arrays, hashing and pointers',
    'Trees, graphs and search under time pressure',
  ],
  chapters: [
    {
      id: 'technical-screening-dsa-01',
      number: 1,
      title: {
        en: 'Big O: reading time and space complexity',
        id: 'Big O: reading time and space complexity',
      },
      durationSeconds: 1061,
      youtubeId: 'aWKEBEg55ps',
      channel: 'Greg Hogg',
      summary:
        'Establishes how to state complexity out loud, which interviewers expect before you write a single line.',
      transcript: [
        {
          t: 0,
          text: 'Establishes how to state complexity out loud, which interviewers expect before you write a single line.',
        },
        { t: 212, text: 'Context and setup for this chapter' },
        { t: 477, text: 'Core concepts explained step by step' },
        { t: 743, text: 'Hands-on walkthrough and common mistakes' },
        { t: 955, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'technical-screening-dsa-02',
      number: 2,
      title: {
        en: 'Arrays and strings: the cost of each operation',
        id: 'Arrays and strings: the cost of each operation',
      },
      durationSeconds: 1103,
      youtubeId: 'TQMvBTKn2p0',
      channel: 'Greg Hogg',
      summary:
        'Static versus dynamic arrays, indexing and resizing costs, and why string concatenation is often the hidden bottleneck.',
      transcript: [
        {
          t: 0,
          text: 'Static versus dynamic arrays, indexing and resizing costs, and why string concatenation is often the hidden bottleneck.',
        },
        { t: 221, text: 'Context and setup for this chapter' },
        { t: 496, text: 'Core concepts explained step by step' },
        { t: 772, text: 'Hands-on walkthrough and common mistakes' },
        { t: 993, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'technical-screening-dsa-03',
      number: 3,
      title: {
        en: 'Hash tables, sets, and maps for fast lookups',
        id: 'Hash tables, sets, and maps for fast lookups',
      },
      durationSeconds: 1550,
      youtubeId: 'iZyxNEBpqFY',
      channel: 'Greg Hogg',
      summary:
        'Hash functions, collisions, and when trading memory for constant-time lookup is the winning interview move.',
      transcript: [
        {
          t: 0,
          text: 'Hash functions, collisions, and when trading memory for constant-time lookup is the winning interview move.',
        },
        { t: 310, text: 'Context and setup for this chapter' },
        { t: 698, text: 'Core concepts explained step by step' },
        { t: 1085, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1395, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'technical-screening-dsa-04',
      number: 4,
      title: {
        en: 'Stacks and queues in interview problems',
        id: 'Stacks and queues in interview problems',
      },
      durationSeconds: 898,
      youtubeId: 'vOx3vY1w4tM',
      channel: 'Greg Hogg',
      summary:
        'LIFO and FIFO behaviour applied to bracket matching, BFS queues, and monotonic stack patterns.',
      transcript: [
        {
          t: 0,
          text: 'LIFO and FIFO behaviour applied to bracket matching, BFS queues, and monotonic stack patterns.',
        },
        { t: 180, text: 'Context and setup for this chapter' },
        { t: 404, text: 'Core concepts explained step by step' },
        { t: 629, text: 'Hands-on walkthrough and common mistakes' },
        { t: 808, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'technical-screening-dsa-05',
      number: 5,
      title: {
        en: 'Two pointers: the pattern behind sorted arrays',
        id: 'Two pointers: the pattern behind sorted arrays',
      },
      durationSeconds: 498,
      youtubeId: 'syTs9_w-pwA',
      channel: 'Greg Hogg',
      summary:
        'Opposite-end and same-direction pointer movement, the invariant that keeps them correct, and when to reach for it.',
      transcript: [
        {
          t: 0,
          text: 'Opposite-end and same-direction pointer movement, the invariant that keeps them correct, and when to reach for it.',
        },
        { t: 100, text: 'Context and setup for this chapter' },
        { t: 224, text: 'Core concepts explained step by step' },
        { t: 349, text: 'Hands-on walkthrough and common mistakes' },
        { t: 448, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'technical-screening-dsa-06',
      number: 6,
      title: {
        en: 'Binary search: classic and condition-based',
        id: 'Binary search: classic and condition-based',
      },
      durationSeconds: 1310,
      youtubeId: '9nmrkG6QtpQ',
      channel: 'Greg Hogg',
      summary:
        'Boundary handling for the textbook version and the generalised search-on-answer form that appears in harder screens.',
      transcript: [
        { t: 0, text: 'Traditional Binary Search' },
        { t: 447, text: 'Condition-Based Binary Search' },
        { t: 606, text: 'Time & Space Complexity' },
        { t: 808, text: 'Code' },
      ],
    },
    {
      id: 'technical-screening-dsa-07',
      number: 7,
      title: {
        en: 'Binary trees and binary search trees',
        id: 'Binary trees and binary search trees',
      },
      durationSeconds: 2378,
      youtubeId: 'EPwWrs8OtfI',
      channel: 'Greg Hogg',
      summary:
        'Traversals, insertion and search, and the recursive template you reuse for most tree questions.',
      transcript: [
        { t: 0, text: 'Introduction to Binary Trees' },
        { t: 204, text: 'Complete / Perfect Trees' },
        { t: 261, text: 'Array Representation' },
        { t: 383, text: 'Heights of Trees' },
        { t: 445, text: 'DFS (Depth First Search)' },
        { t: 538, text: 'Preorder Traversal' },
        { t: 614, text: 'Inorder Traversal' },
        { t: 731, text: 'Postorder Traversal' },
        { t: 816, text: 'BFS / Level Order Traversal (Breadth First Search)' },
        { t: 920, text: 'Iterative DFS (no recursion)' },
        { t: 1080, text: 'BFS Queue Explanation' },
        { t: 1210, text: 'Time / Space of Binary Tree Traversals' },
        { t: 1438, text: 'Binary Search Trees' },
        { t: 1772, text: 'Code' },
      ],
    },
    {
      id: 'technical-screening-dsa-08',
      number: 8,
      title: {
        en: 'Graphs: adjacency lists, BFS, and DFS',
        id: 'Graphs: adjacency lists, BFS, and DFS',
      },
      durationSeconds: 1931,
      youtubeId: '4jyESQDrpls',
      channel: 'Greg Hogg',
      summary:
        'Representing graphs three ways, then traversing with BFS and DFS to solve connectivity and path problems.',
      transcript: [
        { t: 0, text: 'Introduction to Graphs' },
        { t: 234, text: 'Edge List' },
        { t: 310, text: 'Adjacency Matrix' },
        { t: 399, text: 'Adjacency List' },
        { t: 469, text: 'Depth First Search (DFS) - Recursive' },
        { t: 692, text: 'Iterative DFS (Stack)' },
        { t: 858, text: 'Breadth First Search (BFS - Queue)' },
        { t: 1047, text: 'Time & Space Complexity of DFS & BFS' },
        { t: 1175, text: 'Trees' },
        { t: 1340, text: 'Code' },
      ],
    },
  ],
};

export default course;
