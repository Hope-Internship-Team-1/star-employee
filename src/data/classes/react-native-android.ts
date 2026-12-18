import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'react-native-android',
  title: {
    en: 'React Native: Ship Your First Android App',
    id: 'React Native: Rilis Aplikasi Android Pertama',
  },
  track: 'mobile',
  level: 'intermediate',
  priceIdr: 129000,
  author: 'Net Ninja',
  summary: {
    en: 'From Expo scaffold to a signed APK, with navigation, data fetching, and offline states.',
    id: 'Dari scaffold Expo sampai build Android, dengan navigasi, pengambilan data, dan state offline.',
  },
  highlights: [
    'Expo project through to a signed build',
    'File-based routing and navigation stacks',
    'Lists, forms and network states',
  ],
  chapters: [
    {
      id: 'react-native-android-01',
      number: 1,
      title: {
        en: 'Setting up your first Expo React Native project',
        id: 'Setting up your first Expo React Native project',
      },
      durationSeconds: 1244,
      youtubeId: 'J2j1yk-34OY',
      channel: 'Net Ninja',
      summary:
        'Installs the tooling, scaffolds an Expo app, and runs it on a device or emulator so you start from a working project.',
      transcript: [
        {
          t: 0,
          text: 'Installs the tooling, scaffolds an Expo app, and runs it on a device or emulator so you start from a working project.',
        },
        { t: 249, text: 'Context and setup for this chapter' },
        { t: 560, text: 'Core concepts explained step by step' },
        { t: 871, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1120, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-02',
      number: 2,
      title: {
        en: 'Text, view, and image building blocks',
        id: 'Text, view, and image building blocks',
      },
      durationSeconds: 881,
      youtubeId: 'UCbRTaX6i7g',
      channel: 'Net Ninja',
      summary:
        'The core primitives and styling rules that replace HTML and CSS thinking when you move to native.',
      transcript: [
        {
          t: 0,
          text: 'The core primitives and styling rules that replace HTML and CSS thinking when you move to native.',
        },
        { t: 176, text: 'Context and setup for this chapter' },
        { t: 396, text: 'Core concepts explained step by step' },
        { t: 617, text: 'Hands-on walkthrough and common mistakes' },
        { t: 793, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-03',
      number: 3,
      title: {
        en: 'File-based navigation with Expo Router',
        id: 'File-based navigation with Expo Router',
      },
      durationSeconds: 397,
      youtubeId: 'e1oMTqZ73aU',
      channel: 'Net Ninja',
      summary:
        'How the app directory maps to screens and routes, giving you navigation without a separate config file.',
      transcript: [
        {
          t: 0,
          text: 'How the app directory maps to screens and routes, giving you navigation without a separate config file.',
        },
        { t: 79, text: 'Context and setup for this chapter' },
        { t: 179, text: 'Core concepts explained step by step' },
        { t: 278, text: 'Hands-on walkthrough and common mistakes' },
        { t: 357, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-04',
      number: 4,
      title: { en: 'Stack layouts and screen structure', id: 'Stack layouts and screen structure' },
      durationSeconds: 641,
      youtubeId: 'Fo95XFCHEcg',
      channel: 'Net Ninja',
      summary:
        'Composing nested stack layouts, headers, and shared wrappers that keep screen code readable.',
      transcript: [
        {
          t: 0,
          text: 'Composing nested stack layouts, headers, and shared wrappers that keep screen code readable.',
        },
        { t: 128, text: 'Context and setup for this chapter' },
        { t: 288, text: 'Core concepts explained step by step' },
        { t: 449, text: 'Hands-on walkthrough and common mistakes' },
        { t: 577, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-05',
      number: 5,
      title: { en: 'Adding tab navigation to your app', id: 'Adding tab navigation to your app' },
      durationSeconds: 812,
      youtubeId: 'zEbaeod2QjM',
      channel: 'Net Ninja',
      summary: 'Builds a bottom tab bar and wires each tab to its own navigation stack.',
      transcript: [
        { t: 0, text: 'Builds a bottom tab bar and wires each tab to its own navigation stack.' },
        { t: 162, text: 'Context and setup for this chapter' },
        { t: 365, text: 'Core concepts explained step by step' },
        { t: 568, text: 'Hands-on walkthrough and common mistakes' },
        { t: 731, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-06',
      number: 6,
      title: { en: 'Building login and signup forms', id: 'Building login and signup forms' },
      durationSeconds: 947,
      youtubeId: 'Dg1QV6_sgXo',
      channel: 'Net Ninja',
      summary:
        'Controlled text inputs, validation, and submission states for the authentication screens every app needs.',
      transcript: [
        {
          t: 0,
          text: 'Controlled text inputs, validation, and submission states for the authentication screens every app needs.',
        },
        { t: 189, text: 'Context and setup for this chapter' },
        { t: 426, text: 'Core concepts explained step by step' },
        { t: 663, text: 'Hands-on walkthrough and common mistakes' },
        { t: 852, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-07',
      number: 7,
      title: { en: 'Fetching records from the backend', id: 'Fetching records from the backend' },
      durationSeconds: 373,
      youtubeId: 'NQiEaaTgWdQ',
      channel: 'Net Ninja',
      summary:
        'Connects the app to a hosted database and loads real records, covering loading and error states on the way.',
      transcript: [
        {
          t: 0,
          text: 'Connects the app to a hosted database and loads real records, covering loading and error states on the way.',
        },
        { t: 75, text: 'Context and setup for this chapter' },
        { t: 168, text: 'Core concepts explained step by step' },
        { t: 261, text: 'Hands-on walkthrough and common mistakes' },
        { t: 336, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'react-native-android-08',
      number: 8,
      title: { en: 'Rendering long lists with FlatList', id: 'Rendering long lists with FlatList' },
      durationSeconds: 430,
      youtubeId: 'xT96_qMggT8',
      channel: 'Net Ninja',
      summary:
        'Replaces scroll views with a virtualised list and keys records correctly for smooth scrolling.',
      transcript: [
        {
          t: 0,
          text: 'Replaces scroll views with a virtualised list and keys records correctly for smooth scrolling.',
        },
        { t: 86, text: 'Context and setup for this chapter' },
        { t: 194, text: 'Core concepts explained step by step' },
        { t: 301, text: 'Hands-on walkthrough and common mistakes' },
        { t: 387, text: 'Wrap-up and what to practise next' },
      ],
    },
  ],
};

export default course;
