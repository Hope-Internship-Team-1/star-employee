import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'linux-cli-servers',
  title: { en: 'Linux Command Line & Server Basics', id: 'Command Line Linux & Dasar Server' },
  track: 'foundations',
  level: 'beginner',
  priceIdr: 0,
  author: 'tutoriaLinux',
  summary: {
    en: 'Navigate, permissions, processes, SSH, and logs on the servers you will actually get handed.',
    id: 'Navigasi, permission, proses, SSH, dan log di server yang benar-benar akan kamu pegang.',
  },
  highlights: [
    'Files, permissions and processes',
    'SSH, tmux and remote sessions',
    'Reading logs when something breaks',
  ],
  chapters: [
    {
      id: 'linux-cli-servers-01',
      number: 1,
      title: {
        en: 'Linux basics: course tour and lab setup',
        id: 'Linux basics: course tour and lab setup',
      },
      durationSeconds: 673,
      youtubeId: 'bju_FdCo42w',
      channel: 'tutoriaLinux',
      summary:
        'Frames the sysadmin path, recommends a lab machine, and sets expectations for the lessons ahead.',
      transcript: [
        {
          t: 0,
          text: 'Frames the sysadmin path, recommends a lab machine, and sets expectations for the lessons ahead.',
        },
        { t: 135, text: 'Context and setup for this chapter' },
        { t: 303, text: 'Core concepts explained step by step' },
        { t: 471, text: 'Hands-on walkthrough and common mistakes' },
        { t: 606, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-02',
      number: 2,
      title: {
        en: 'Spinning up a practice Linux virtual machine',
        id: 'Spinning up a practice Linux virtual machine',
      },
      durationSeconds: 659,
      youtubeId: 'OLK49ZTbmWM',
      channel: 'tutoriaLinux',
      summary:
        'Installs a local virtual machine so you can break things safely while learning the command line.',
      transcript: [
        {
          t: 0,
          text: 'Installs a local virtual machine so you can break things safely while learning the command line.',
        },
        { t: 132, text: 'Context and setup for this chapter' },
        { t: 297, text: 'Core concepts explained step by step' },
        { t: 461, text: 'Hands-on walkthrough and common mistakes' },
        { t: 593, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-03',
      number: 3,
      title: {
        en: 'Core commands for finding your way around',
        id: 'Core commands for finding your way around',
      },
      durationSeconds: 1621,
      youtubeId: 'Lbh8Bh_SEzU',
      channel: 'tutoriaLinux',
      summary:
        'Practises the everyday commands for listing, reading, copying, and moving around the file tree.',
      transcript: [
        {
          t: 0,
          text: 'Practises the everyday commands for listing, reading, copying, and moving around the file tree.',
        },
        { t: 324, text: 'Context and setup for this chapter' },
        { t: 729, text: 'Core concepts explained step by step' },
        { t: 1135, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1459, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-04',
      number: 4,
      title: {
        en: 'Pipes, redirection, and shell workflows',
        id: 'Pipes, redirection, and shell workflows',
      },
      durationSeconds: 1066,
      youtubeId: '-Z5tCri-QlI',
      channel: 'tutoriaLinux',
      summary:
        'Shows how to chain commands with pipes, redirect streams to files, and combine small tools.',
      transcript: [
        {
          t: 0,
          text: 'Shows how to chain commands with pipes, redirect streams to files, and combine small tools.',
        },
        { t: 213, text: 'Context and setup for this chapter' },
        { t: 480, text: 'Core concepts explained step by step' },
        { t: 746, text: 'Hands-on walkthrough and common mistakes' },
        { t: 959, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-05',
      number: 5,
      title: {
        en: 'File permissions, owners, and access modes',
        id: 'File permissions, owners, and access modes',
      },
      durationSeconds: 655,
      youtubeId: '8SkN7UofOww',
      channel: 'tutoriaLinux',
      summary:
        'Decodes the rwx triads and demonstrates chmod and chown on files you would meet on a real server.',
      transcript: [
        {
          t: 0,
          text: 'Decodes the rwx triads and demonstrates chmod and chown on files you would meet on a real server.',
        },
        { t: 131, text: 'Context and setup for this chapter' },
        { t: 295, text: 'Core concepts explained step by step' },
        { t: 458, text: 'Hands-on walkthrough and common mistakes' },
        { t: 590, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-06',
      number: 6,
      title: {
        en: 'Processes, signals, and job control',
        id: 'Processes, signals, and job control',
      },
      durationSeconds: 696,
      youtubeId: 'ls5cGi12kGw',
      channel: 'tutoriaLinux',
      summary:
        'Introduces process IDs, foreground and background jobs, and how signals start and stop workloads.',
      transcript: [
        {
          t: 0,
          text: 'Introduces process IDs, foreground and background jobs, and how signals start and stop workloads.',
        },
        { t: 139, text: 'Context and setup for this chapter' },
        { t: 313, text: 'Core concepts explained step by step' },
        { t: 487, text: 'Hands-on walkthrough and common mistakes' },
        { t: 626, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'linux-cli-servers-07',
      number: 7,
      title: { en: 'Connecting to servers over SSH', id: 'Connecting to servers over SSH' },
      durationSeconds: 954,
      youtubeId: 'kjFz7Lp8Qjk',
      channel: 'Learn Linux TV',
      summary:
        'Configures key-based SSH access and runs the first remote commands on a server you do not sit at.',
      transcript: [
        { t: 0, text: 'Intro' },
        {
          t: 94,
          text: "Linode's Cloud Computing platform is a great way to spin up a Linux server! (Sponsor) ➜ https://learnlinux.link/akamai",
        },
        { t: 197, text: 'Some basic information regarding SSH' },
        { t: 365, text: 'Connecting to a server via SSH' },
        { t: 565, text: 'Connecting to a server via SSH with an alternate port' },
        { t: 792, text: 'A few extra tips' },
      ],
    },
    {
      id: 'linux-cli-servers-08',
      number: 8,
      title: {
        en: 'Reading system logs with journalctl',
        id: 'Reading system logs with journalctl',
      },
      durationSeconds: 1174,
      youtubeId: '0dG3vUYt7Uk',
      channel: 'Learn Linux TV',
      summary:
        'Filters and follows systemd logs to find failed services and the errors behind them.',
      transcript: [
        { t: 0, text: 'Intro' },
        { t: 75, text: 'What is the "journalctl" command?' },
        { t: 256, text: 'Basic usage of journalctl' },
        { t: 326, text: 'Inspecting a service with journalctl' },
        { t: 536, text: 'Following output of a particular service' },
        { t: 612, text: 'Using journalctl to troubleshoot OpenSSH' },
        { t: 719, text: 'Viewing log entries from a particular time' },
        { t: 915, text: 'Viewing log output from a specific user' },
        { t: 1010, text: 'Shrinking log size with "vacuum"' },
      ],
    },
  ],
};

export default course;
