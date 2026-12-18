import type { CourseLevel, CourseTrack } from '../services/courses';
import type { ResumeModuleKey } from '../services/resume';
import type { InstitutionType } from '../services/institutions';
import type { Industry, WorkSite } from '../services/types';

export type Locale = 'en' | 'id';

export interface NavMessages {
  home: string;
  jobs: string;
  companies: string;
  classes: string;
  messages: string;
  profile: string;
  savedJobs: string;
  settings: string;
  login: string;
  logout: string;
  resume: string;
  openMenu: string;
  closeMenu: string;
}

export interface HomeMessages {
  title: string;
  lead: string;
  searchPlaceholder: string;
  allCities: string;
  popular: string;
  meterTitle: string;
  meterValue: string;
  featuredClass: string;
  classesTitle: string;
  classesLead: string;
  classesAll: string;
  classesOpen: string;
  hotJobs: string;
  featured: string;
  viewAll: string;
}

export interface JobsMessages {
  title: string;
  lead: string;
  rolesCount: string;
  cityCount: string;
  allLocations: string;
  allProvincesOf: string;
  viewMode: string;
  viewCards: string;
  viewList: string;
  showing: string;
  applyNow: string;
  recommended: string;
  matchDetail: string;
  incompleteTitle: string;
  incompleteMeter: string;
  incompleteDesc: string;
  incompleteModules: string;
  completeProfile: string;
  filterIndustry: string;
  filterProvince: string;
  filterCity: string;
  filterType: string;
  filterLanguage: string;
  filterSalary: string;
  all: string;
  search: string;
  sort: string;
  sortDefault: string;
  sortNewest: string;
  sortSalary: string;
  filters: string;
  pagination: string;
  reset: string;
  foundOne: string;
  foundMany: string;
  posted: string;
  language: string;
  employmentType: string;
  company: string;
  city: string;
  salary: string;
  site: string;
  actions: string;
  page: string;
  previous: string;
  next: string;
  empty: string;
  clearSearch: string;
}

export interface JobDetailMessages {
  backToJobs: string;
  responsibilities: string;
  requirements: string;
  companyCard: string;
  industry: string;
  size: string;
  founded: string;
  address: string;
  openMap: string;
  about: string;
  allJobs: string;
  similar: string;
  completeness: string;
  completenessBody: string;
  completeResume: string;
  apply: string;
  applied: string;
  closed: string;
  save: string;
  saved: string;
  negotiable: string;
  notFound: string;
  posted: string;
  experience: string;
  education: string;
}

export interface InstitutionsMessages {
  title: string;
  countOne: string;
  countMany: string;
  search: string;
  searchPlaceholder: string;
  filterType: string;
  empty: string;
  website: string;
  types: Record<InstitutionType, string>;
  statuses: Record<'negeri' | 'swasta', string>;
}

export interface CompaniesMessages {
  title: string;
  countOne: string;
  countMany: string;
  openRolesOne: string;
  openRolesMany: string;
  filterIndustry: string;
  filterProvince: string;
  filterCity: string;
  filterSize: string;
  empty: string;
  companyProfile: string;
  allJobsOf: string;
  noJobs: string;
  browseJobs: string;
  employees: string;
  since: string;
  backToCompanies: string;
  shareReview: string;
  tabs: {
    topJobs: string;
    details: string;
    location: string;
    jobs: string;
    reviews: string;
    similar: string;
  };
  topJobsTitle: string;
  viewMoreJobs: string;
  detailsTitle: string;
  locationTitle: string;
  allJobsTitle: string;
  reviewsTitle: string;
  reviewsAggregateOne: string;
  reviewsAggregateMany: string;
  reviewsEmptyTitle: string;
  reviewsEmptyBody: string;
  reviewsEmptyCta: string;
  anonymousBadge: string;
  similarDivider: string;
  similarTitle: string;
  exploreMoreCompanies: string;
}

export interface StateMessages {
  loading: string;
  error: string;
  retry: string;
  empty: string;
}

export interface EnumsMessages {
  employmentType: Record<'full-time' | 'part-time' | 'contract' | 'internship', string>;
  industry: Record<Industry, string>;
  site: Record<WorkSite, string>;
  workingLanguage: Record<'en' | 'id', string>;
  scale: Record<string, string>;
}

export interface ResumeMessages {
  title: string;
  pageTitle: string;
  lead: string;
  completeness: string;
  modulesCount: string;
  resumeIndexTitle: string;
  gateTarget: string;
  gateMeta: string;
  gateRemaining: string;
  gateMet: string;
  railHelper: string;
  browseJobs: string;
  jobIntention: string;
  intentionEmpty: string;
  intentionTitle: string;
  intentionEdit: string;
  intentionRole: string;
  intentionSalary: string;
  intentionSalaryMonth: string;
  intentionCity: string;
  intentionStatus: string;
  intentionSalaryEmpty: string;
  intentionPerMonth: string;
  intentionNotSet: string;
  jobStatusLabels: Record<string, string>;
  gateBannerZeroTitle: string;
  gateBannerZeroBody: string;
  gateBannerTitle: string;
  gateBannerBody: string;
  gateBannerReadyTitle: string;
  gateBannerReadyBody: string;
  completeResume: string;
  comingSoon: string;
  uploadCv: {
    dropTitle: string;
    dropHint: string;
    choose: string;
    replace: string;
    clear: string;
    import: string;
    importing: string;
    done: string;
    modeMerge: string;
    modeMergeHint: string;
    modeReplace: string;
    modeReplaceHint: string;
    replaceConfirm: string;
    resultTitle: string;
    resultEmpty: string;
    notPdf: string;
    tooLarge: string;
  };
  tools: {
    heading: string;
    smartMatching: string;
    smartMatchingDesc: string;
    growthRecord: string;
    growthRecordDesc: string;
    messages: string;
    messagesDesc: string;
  };
  add: string;
  edit: string;
  delete: string;
  deleteAll: string;
  view: string;
  auto: string;
  active: string;
  close: string;
  save: string;
  saving: string;
  cancel: string;
  empty: string;
  filled: string;
  notFilled: string;
  removeConfirm: string;
  updateResume: string;
  uploadResume: string;
  uploadHint: string;
  uploadCta: string;
  uploadedFile: string;
  tagsPlaceholder: string;
  schoolPlaceholder: string;
  readOnly: string;
  restore: string;
  restoring: string;
  restoreConfirm: string; // {version}
  restoreSuccess: string; // {version}
  version: string;
  change: string;
  updatedAt: string;
  entryLabel: string;
  addEntry: string;
  livePreview: string;
  cvSheet: string;
  previewEmpty: string;
  savedStatus: string;
  unsavedStatus: string;
  modules: Record<ResumeModuleKey, string>;
  fields: Record<string, string>;
}

export interface ProfileMessages {
  linkPortfolio: string;
  coverEyebrow: string; // {handle}, {year}
  privateBanner: string;
  manageVisibility: string;
  notFoundTitle: string;
  notFoundDesc: string;
  backHome: string;
  gateHeading: string; // {gate}, {missing}
  intRoleLbl: string;
  intSalaryLbl: string;
  intCityLbl: string;
  intStatusLbl: string;
  jobStatus: Record<'active' | 'open' | 'not-looking', string>;
  missingPanelTitle: string;
  missingPanelDesc: string; // {missing}, {gate}
  footerProfileId: string; // {id}
  footerVersion: string; // {version}
  footerUpdated: string; // {date}
  present: string;
  yearsShort: string; // {n}
}

export interface SettingsMessages {
  title: string;
  backProfile: string;
  heroLabel: string;
  networkError: string;
  retry: string;
  saveSuccess: string;
  dismiss: string;
  sections: {
    account: string;
    security: string;
    notifications: string;
    privacy: string;
    preferences: string;
    danger: string;
  };
  account: {
    emailLabel: string;
    verified: string;
    changeEmail: string;
    otpTitle: string;
    cancel: string;
    verify: string;
    emailPlaceholder: string;
    codePlaceholder: string;
    emailUpdated: string;
    otpInvalid: string;
    displayNameLabel: string;
    usernameLabel: string;
    usernameAvailable: string;
    usernameTaken: string;
    usernameReserved: string;
    usernameChecking: string;
    usernameInvalid: string;
    viewProfile: string;
  };
  security: {
    changePassword: string;
    currentPlaceholder: string;
    newPlaceholder: string;
    confirmPlaceholder: string;
    strengthIdle: string;
    strengthWeak: string;
    strengthFair: string;
    strengthStrong: string;
    mismatch: string;
    twoFactor: string;
    twoFactorHint: string;
    sessions: string;
    thisDevice: string;
    logout: string;
    noSessions: string;
    sessionEmpty: string;
  };
  notifications: {
    channels: { email: string; push: string; off: string };
    applications: { title: string; desc: string };
    interviews: { title: string; desc: string };
    system: { title: string; desc: string };
    courses: { title: string; desc: string };
    weekly: { title: string; desc: string };
  };
  privacy: {
    visibilityLabel: string;
    visibility: { public: string; unlisted: string; 'apply-only': string };
    visibilityExplain: { public: string; unlisted: string; 'apply-only': string };
    publicFieldsLabel: string;
    publicFields: { photo: string; phone: string; birthDate: string; salary: string };
    hideFromEmployer: string;
    hideFromEmployerHint: string;
  };
  preferences: {
    language: string;
    dateFormat: string;
    timezone: string;
  };
  danger: {
    description: string;
    deleteAccount: string;
    warning: string;
    confirmPlaceholder: string;
    confirm: string;
    unavailable: string;
  };
  rail: {
    title: string;
    description: string;
    photo: string;
    settings: string;
    contact: string;
    links: string;
    salary: string;
    jobIntention: string;
    resumeOne: string;
    resumeTen: string;
  };
  unsavedOne: string;
  unsavedMany: string;
  discard: string;
  save: string;
  saving: string;
  photo: {
    title: string;
    dropTitle: string;
    dropHint: string;
    browse: string;
    zoom: string;
    uploading: string;
    success: string;
    tooLarge: string;
    invalidType: string;
    remove: string;
    cancel: string;
    save: string;
    apply: string;
    close: string;
  };
}

export interface ApplyMessages {
  kicker: string;
  title: string;
  alreadyAppliedTitle: string;
  gateBadge: string;
  thresholdCleared: string;
  detailsTitle: string;
  resumeVersion: string;
  resumeCurrent: string;
  messageLabel: string;
  messagePlaceholder: string;
  portfolioLabel: string;
  portfolioHint: string;
  chooseFile: string;
  replaceFile: string;
  removeFile: string;
  uploading: string;
  uploadedHint: string;
  invalidFile: string;
  uploadFailed: string;
  backToDetail: string;
  submit: string;
  submitting: string;
  submitted: string;
  alreadySubmitted: string;
  confirmDelivered: string; // {company}
  duplicateNotice: string;
  duplicateNoticeDated: string; // {date}
  trackStatus: string;
  browseMoreJobs: string;
  applyingTo: string;
  salary: string;
  type: string;
  language: string;
  viewFullDescription: string;
  afterSubmit: string;
  step1: string;
  step2: string;
  step3: string;
}

export interface MessagesPageMessages {
  eyebrow: string;
  title: string;
  summary: string;
  tabs: {
    progress: string;
    interviews: string;
    system: string;
  };
  tabsAria: string;
  shareExperience: string;
  reviewInterview: string;
  reviewedInterview: string;
  viewJob: string;
  filterTitle: string;
  resetShort: string;
  resetFilters: string;
  filterEmpty: string;
  searchLabel: string;
  searchPlaceholder: string;
  statusLabel: string;
  statusGroupAria: string;
  allStatuses: string;
  formatLabel: string;
  formatGroupAria: string;
  formatAll: string;
  formats: {
    online: string;
    onsite: string;
  };
  sortLabel: string;
  sortNewest: string;
  sortOldest: string;
  empty: {
    progress: string;
    interviews: string;
    system: string;
  };
  browseJobs: string;
}

export interface ShareExperienceMessages {
  backToMessages: string;
  eyebrow: string;
  badge: string;
  title: string;
  ratingLabel: string;
  ratingAria: string;
  ratingStarAria: string;
  ratingLabels: Record<'1' | '2' | '3' | '4' | '5', string>;
  companyLabel: string;
  companyPlaceholder: string;
  positionLabel: string;
  positionPlaceholder: string;
  dateLabel: string;
  tagsLabel: string;
  tagsHint: string;
  tags: {
    structured: string;
    fast: string;
    friendly: string;
    tough_technical: string;
    remote: string;
    clear_feedback: string;
  };
  notesLabel: string;
  notesPlaceholder: string;
  anonymousTitle: string;
  anonymousDesc: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successBody: string;
  backToInbox: string;
  shareAnother: string;
  alreadyReviewed: string;
  validation: {
    companyRequired: string;
    positionRequired: string;
    dateRequired: string;
    ratingInvalid: string;
    tagsRequired: string;
    textTooLong: string;
  };
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export interface LegalMessages {
  about: LegalDoc;
  terms: LegalDoc;
  privacy: LegalDoc;
  help: LegalDoc;
  faq: {
    title: string;
    intro: string;
    items: Array<{ q: string; a: string }>;
  };
  partners: {
    title: string;
    intro: string;
    empty: string;
    error: string;
  };
  readFaq: string;
  contactHelp: string;
}

export interface GrowthMessages {
  title: string;
  kpi: {
    applications: string;
    applicationsSub: string;
    interviews: string;
    interviewsSub: string;
    invitations: string;
    invitationsSub: string;
    courses: string;
    coursesSub: string;
  };
  charts: {
    applications: string;
    interviews: string;
    appsAria: string;
    interviewsAria: string;
    week: string;
    empty: string;
  };
  timeline: {
    heading: string;
    countOne: string;
    countMany: string;
    application: string;
    interview: string;
    milestone: string;
    format: {
      online: string;
      onsite: string;
    };
    viewJob: string;
  };
  badges: {
    heading: string;
    count: string;
    first_application: string;
    resume_gate: string;
    first_interview: string;
    three_interviews_in_month: string;
    course_completed: string;
    achieved: string;
    locked: string;
    undated: string;
    courseNote: string;
  };
  empty: {
    title: string;
    body: string;
    cta: string;
  };
  completeness: {
    heading: string;
    value: string;
    gate: string;
  };
}

export interface SmartMatchingMessages {
  title: string;
  countOne: string;
  countMany: string;
  updateIntention: string;
  filters: string;
  city: string;
  allCities: string;
  minSalary: string;
  all: string;
  jobType: string;
  workSite: string;
  reset: string;
  topMatch: string;
  rankLabel: string;
  rankNumber: string;
  inspectRole: string;
  applyNow: string;
  apply: string;
  reasons: {
    role: string;
    city: string;
    salary: string;
  };
  lockedTitle: string;
  lockedBody: string;
  completeResume: string;
  emptyTitle: string;
  emptyBody: string;
  browseJobs: string;
  filterEmpty: string;
  resetFilters: string;
}

export interface SavedJobsMessages {
  backToJobs: string;
  title: string;
  lead: string;
  countOne: string;
  countMany: string;
  saveLabel: string;
  removeLabel: string;
  emptyTitle: string;
  emptyBody: string;
  browseJobs: string;
  applyNow: string;
  showing: string;
  pagination: string;
  previous: string;
  next: string;
}

export interface Messages {
  brand: {
    name: string;
    wordmarkAlt: string;
  };
  locale: {
    label: string;
  };
  nav: NavMessages;
  classes: ClassesMessages;
  home: HomeMessages;
  jobs: JobsMessages;
  jobDetail: JobDetailMessages;
  apply: ApplyMessages;
  companies: CompaniesMessages;
  institutions: InstitutionsMessages;
  state: StateMessages;
  enums: EnumsMessages;
  footer: {
    tagline: string;
    platform: string;
    company: string;
    resources: string;
    about: string;
    partners: string;
    institutions: string;
    terms: string;
    faq: string;
    help: string;
    privacy: string;
  };
  status: {
    delivered: string;
    rejected: string;
    pending: string;
    interview: string;
    notSuitable: string;
  };
  poster: {
    line1: string;
    line2: string;
    slogan: string;
    colophon: string;
    edition: string;
    index: string;
  };
  login: {
    title: string;
    tabCode: string;
    tabPassword: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submit: string;
    submitting: string;
    sendCode: string;
    resendIn: string;
    resendInShort: string;
    codeLabel: string;
    codePlaceholder: string;
    codeHint: string;
    terms: string;
    termsRequired: string;
    retry: string;
    errorBanner: string;
    noAccount: string;
    registerLink: string;
  };
  register: {
    step1: string;
    step2: string;
    step3: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    sentTo: string;
    emailLabel: string;
    fullName: string;
    fullNamePlaceholder: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    passwordHint: string;
    passwordMismatch: string;
    verify: string;
    finish: string;
    continue: string;
    submitting: string;
    resend: string;
    resendIn: string;
    backToLogin: string;
  };
  resume: ResumeMessages;
  profile: ProfileMessages;
  settings: SettingsMessages;
  messages: MessagesPageMessages;
  growth: GrowthMessages;
  smartMatching: SmartMatchingMessages;
  savedJobs: SavedJobsMessages;
  legal: LegalMessages;
  shareExperience: ShareExperienceMessages;
  welcome: {
    title: string;
    greeting: string;
    subtitle: string;
    personalInformation: string;
    education: string;
    workHistory: string;
    professionalSkills: string;
    notFilled: string;
    filled: string;
    completeResume: string;
    browseJobs: string;
  };
  errorPage: {
    home: string;
    jobs: string;
    notFound: { title: string; body: string };
    forbidden: { title: string; body: string };
    server: { title: string; body: string };
  };
  errors: {
    emailInvalid: string;
    nameRequired: string;
    nameTooLong: string;
    passwordRequired: string;
    confirmRequired: string;
    codeRequired: string;
    invalidCredentials: string;
    invalidCode: string;
    tooManyAttempts: string;
    accountNotFound: string;
    network: string;
    generic: string;
  };
}

export interface ClassesMessages {
  title: string;
  count: string;
  filterLabel: string;
  allTracks: string;
  filters: {
    all: string;
    free: string;
    paid: string;
    beginner: string;
    interview: string;
  };
  tracks: Record<CourseTrack, string>;
  levels: Record<CourseLevel, string>;
  chapters: string;
  chaptersOne: string;
  free: string;
  paid: string;
  trial: string;
  lifetime: string;
  emptyTitle: string;
  emptyBody: string;
  emptyCta: string;
  notFoundTitle: string;
  notFoundBody: string;
  notFoundCta: string;
  detail: {
    back: string;
    byLine: string;
    chapterHeading: string;
    progress: string;
    startTrial: string;
    buy: string;
    owned: string;
    continue: string;
    purchased: string;
    whatLearn: string;
    verifiedNote: string;
    freePreview: string;
    trackPaid: string;
    trackFree: string;
  };
  player: {
    back: string;
    markComplete: string;
    markIncomplete: string;
    completed: string;
    next: string;
    previous: string;
    tabsAria: string;
    notes: string;
    transcript: string;
    takeaways: string;
    notesHeading: string;
    transcriptHint: string;
    transcriptEmpty: string;
    takeawaysHeading: string;
    englishNote: string;
    sidebarChapters: string;
    progressShort: string;
    unlockTitle: string;
    unlockBody: string;
    unlockCta: string;
    sourceNote: string;
    startAt: string;
  };
  purchase: {
    title: string;
    processing: string;
    processingBody: string;
    successTitle: string;
    successBody: string;
    done: string;
    cancel: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
  };
}
