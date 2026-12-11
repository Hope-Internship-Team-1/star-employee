import type { Course } from '../../services/courses';

const course: Course = {
  slug: 'python-automation',
  title: {
    en: 'Python Automation for Repetitive Office Work',
    id: 'Otomasi Python untuk Pekerjaan Kantor Berulang',
  },
  track: 'data',
  level: 'beginner',
  priceIdr: 0,
  author: 'Tech With Tim',
  summary: {
    en: 'Scripts, spreadsheets, PDFs, and email pipelines that replace manual intern work.',
    id: 'Skrip, spreadsheet, PDF, dan pipeline email yang menggantikan kerja manual.',
  },
  highlights: [
    'Files, folders and scheduled runs',
    'Spreadsheets and PDFs with openpyxl and pandas',
    'Fetching, summarising and emailing reports',
  ],
  chapters: [
    {
      id: 'python-automation-01',
      number: 1,
      title: {
        en: 'Python in 75 minutes: syntax and setup for scripts',
        id: 'Python in 75 minutes: syntax and setup for scripts',
      },
      durationSeconds: 4781,
      youtubeId: 'VchuKL44s6E',
      channel: 'Tech With Tim',
      summary:
        'Installs Python, runs the first script, and covers variables, loops and functions at working speed.',
      transcript: [
        { t: 0, text: 'Introduction' },
        { t: 40, text: 'Setup & Installation' },
        { t: 94, text: 'What Python is Used For' },
        { t: 134, text: "Data Scientist Master's Program" },
        { t: 183, text: 'Data Types' },
        { t: 297, text: 'Output & Printing' },
        { t: 452, text: 'Variables' },
        { t: 620, text: 'User Input' },
        { t: 758, text: 'Arithmetic Operator' },
        { t: 1114, text: 'String Methods' },
        { t: 1339, text: 'Conditional Operators' },
        { t: 1690, text: 'Chained Conditionals' },
        { t: 1886, text: 'If/Else/Elif' },
        { t: 2141, text: 'List/Tuples' },
        { t: 2492, text: 'For Loops' },
        { t: 2762, text: 'While Loops' },
        { t: 2853, text: 'Slice Operator' },
        { t: 3046, text: 'Sets' },
        { t: 3269, text: 'Dicts' },
        { t: 3460, text: 'Comprehensions' },
        { t: 3633, text: 'Functions' },
        { t: 3792, text: '*args & **kwargs' },
        { t: 4152, text: 'Scope & Globals' },
        { t: 4242, text: 'Exceptions' },
      ],
    },
    {
      id: 'python-automation-02',
      number: 2,
      title: {
        en: 'Sorting, renaming and moving messy folders',
        id: 'Sorting, renaming and moving messy folders',
      },
      durationSeconds: 722,
      youtubeId: 'NOvFZamGXXo',
      channel: 'Patrick Loeber',
      summary:
        'Organises a messy download folder with os and shutil, the first genuinely time-saving script.',
      transcript: [
        {
          t: 0,
          text: 'Organises a messy download folder with os and shutil, the first genuinely time-saving script.',
        },
        { t: 144, text: 'Context and setup for this chapter' },
        { t: 325, text: 'Core concepts explained step by step' },
        { t: 505, text: 'Hands-on walkthrough and common mistakes' },
        { t: 650, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'python-automation-03',
      number: 3,
      title: {
        en: 'Reading and writing Excel files with openpyxl',
        id: 'Reading and writing Excel files with openpyxl',
      },
      durationSeconds: 2281,
      youtubeId: '7YS6YDQKFh0',
      channel: 'Tech With Tim',
      summary:
        'Opens workbooks, reads cells, writes formulas and builds charts without touching Excel manually.',
      transcript: [
        { t: 0, text: '| Introduction' },
        { t: 134, text: '| Installing openpyxl' },
        { t: 199, text: '| Testing Installation' },
        { t: 265, text: '| Loading an Existing Workbook' },
        { t: 406, text: '| Accessing Worksheets' },
        { t: 457, text: '| Accessing Cell Values' },
        { t: 538, text: '| Saving Workbooks' },
        { t: 592, text: '| Creating, Listing and Changing Sheets' },
        { t: 710, text: '| Creating a New Workbook' },
        { t: 759, text: '| Adding/Appending Rows' },
        { t: 866, text: '| Accessing Multiple Cells' },
        { t: 1246, text: '| Merging Cells' },
        { t: 1347, text: '| Inserting and Deleting Rows' },
        { t: 1415, text: '| Inserting and Deleting Columns' },
        { t: 1488, text: '| Copying and Moving Cells' },
        { t: 1566, text: '| Practical Example, Formulas & Cell Styling' },
      ],
    },
    {
      id: 'python-automation-04',
      number: 4,
      title: {
        en: 'Cleaning and reshaping spreadsheet data with pandas',
        id: 'Cleaning and reshaping spreadsheet data with pandas',
      },
      durationSeconds: 1288,
      youtubeId: 'CnCBbiLw-HU',
      channel: 'John Watson Rooney',
      summary:
        'Loads spreadsheets into pandas to filter, merge and summarise workbook data reproducibly.',
      transcript: [
        {
          t: 0,
          text: 'Loads spreadsheets into pandas to filter, merge and summarise workbook data reproducibly.',
        },
        { t: 258, text: 'Context and setup for this chapter' },
        { t: 580, text: 'Core concepts explained step by step' },
        { t: 902, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1159, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'python-automation-05',
      number: 5,
      title: {
        en: 'Extracting tables and text from PDF reports',
        id: 'Extracting tables and text from PDF reports',
      },
      durationSeconds: 795,
      youtubeId: 'w2r2Bg42UPY',
      channel: 'NeuralNine',
      summary:
        'Pulls text and tables out of PDF invoices and reports so the numbers can be reused downstream.',
      transcript: [
        {
          t: 0,
          text: 'Pulls text and tables out of PDF invoices and reports so the numbers can be reused downstream.',
        },
        { t: 159, text: 'Context and setup for this chapter' },
        { t: 358, text: 'Core concepts explained step by step' },
        { t: 557, text: 'Hands-on walkthrough and common mistakes' },
        { t: 716, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'python-automation-06',
      number: 6,
      title: {
        en: 'Calling web APIs with the requests library',
        id: 'Calling web APIs with the requests library',
      },
      durationSeconds: 1012,
      youtubeId: 'Xnbef8F_Yfc',
      channel: 'Tech With Tim',
      summary:
        'Sends GET and POST requests, handles JSON and status codes, and turns an API into a data source.',
      transcript: [
        { t: 0, text: '| Requests Theory' },
        { t: 393, text: '| Setup/Install' },
        { t: 470, text: '| Basic Requests Demo' },
        { t: 590, text: '| Query Parameters' },
        { t: 670, text: '| Body (POST)' },
        { t: 741, text: '| Error Handling' },
        { t: 809, text: '| Authorization' },
      ],
    },
    {
      id: 'python-automation-07',
      number: 7,
      title: {
        en: 'Sending email reports with attachments',
        id: 'Sending email reports with attachments',
      },
      durationSeconds: 1916,
      youtubeId: 'JRCJ6RtE3xU',
      channel: 'Corey Schafer',
      summary:
        'Builds plain-text and HTML emails with attachments through SMTP so reports deliver themselves.',
      transcript: [
        {
          t: 0,
          text: 'Builds plain-text and HTML emails with attachments through SMTP so reports deliver themselves.',
        },
        { t: 383, text: 'Context and setup for this chapter' },
        { t: 862, text: 'Core concepts explained step by step' },
        { t: 1341, text: 'Hands-on walkthrough and common mistakes' },
        { t: 1724, text: 'Wrap-up and what to practise next' },
      ],
    },
    {
      id: 'python-automation-08',
      number: 8,
      title: {
        en: 'Scheduling scripts so they run unattended',
        id: 'Scheduling scripts so they run unattended',
      },
      durationSeconds: 4822,
      youtubeId: 'aqnJvXOIr6g',
      channel: 'Keith Galli',
      summary:
        'Runs the finished script on a schedule with cron or Task Scheduler, including logging and failure checks.',
      transcript: [
        { t: 0, text: 'What we’ll be doing in this video' },
        { t: 56, text: 'Check out Skillshare! (sponsored)' },
        {
          t: 116,
          text: 'How can we automate scripts? Overview of local, cloud, and serverless methods',
        },
        {
          t: 318,
          text: 'Simple example of local script automation w/ cronjobs & windows task scheduler',
        },
        { t: 1112, text: 'How to schedule code on a cloud machine (use cronjobs)' },
        { t: 1131, text: 'Simple example of cloud script automation w/ AWS Lambda & Cloudwatch' },
        { t: 1629, text: 'Schedule & automate sending an email locally' },
        {
          t: 2712,
          text: 'Schedule & automate sending an email on the cloud w/ Lambda & Cloudwatch',
        },
        { t: 3018, text: 'Installing python packages in a serverless environment (zip uploads)' },
        { t: 3350, text: 'Generate & schedule sending analytics reports (locally)' },
        { t: 3765, text: 'Generate & schedule sending analytics reports in AWS Lambda' },
        { t: 4023, text: 'Limitations of lambda (max file upload size)' },
        { t: 4140, text: 'Generate & schedule sending analytics reports in AWS Lambda' },
        { t: 4712, text: 'Final thoughts & video recap!' },
      ],
    },
  ],
};

export default course;
