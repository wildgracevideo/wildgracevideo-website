export interface CmsCaseStudy2 {
  sitemap: Sitemap;
  seoTitle: string;
  seoDescription: string;
  path: string;
  relatedIndustries?: string[];
  webpagePreviewFile?: string;
  pageTitle: string;
  pageSubtitle: string;
  overviewVideo: VideoInfo;
  btsFiles: CmsCaseStudy2BtsFilesItem[];
  problemProcessResultSection: CmsCaseStudy2ProblemProcessResultSection;
  testimonialSection: CmsCaseStudy2TestimonialSectionItem[];
  btsVideo: CmsCaseStudy2BtsVideoItem[];
}

export interface CmsCaseStudy {
  sitemap: Sitemap;
  seoTitle: string;
  seoDescription: string;
  path: string;
  relatedIndustries?: string[];
  webpagePreviewFile?: string;
  pageTitle: string;
  pageSubtitle: string;
  overviewVideo: VideoInfo;
  stats: CmsCaseStudyStatsItem[];
  videos: CmsCaseStudyVideosItem[];
  testimonials: CmsCaseStudyTestimonials;
  bts: CmsCaseStudyBts;
}

export interface CmsLinks {
  title: string;
  description: string;
  links: CmsLinksLinksItem[];
}

export interface CmsHome {
  sitemap: Sitemap;
  title: string;
  description: string;
  reelVideo: CmsHomeReelVideo;
  pageTitle: string;
  pageTagline: string;
  visitPortfolioFile: FileInfo;
  testimonialQuotes: CmsHomeTestimonialQuotesItem[];
  videoHighlight: CmsHomeVideoHighlight;
  aboutMe: CmsHomeAboutMe;
  freebie: CmsHomeFreebie;
  caseStudies: CmsHomeCaseStudiesItem[];
  trustedBrandTitle: string;
  trustedBrandLogos: CmsHomeTrustedBrandLogosItem[];
  howTo: CmsHomeHowTo;
  faq: CmsHomeFaq;
  servicesIntro: CmsHomeServicesIntro;
}

export interface CmsServices {
  sitemap: Sitemap;
  title: string;
  description: string;
  hero: CmsServicesHero;
  projectButton: CmsServicesProjectButton;
  services: CmsServicesServices;
  process: CmsServicesProcess;
  testimonial: CmsServicesTestimonial;
  closing: CmsServicesClosing;
}

export interface CmsServiceLandingPage {
  sitemap: Sitemap;
  ogImage?: string;
  path: string;
  title: string;
  description: string;
  navigationLabel: string;
  includeInNavigation: boolean;
  navigationOrder: number;
  fileInfo: FileInfo;
  pageTitle: string;
  pageDescription: string;
  questions?: CmsServiceLandingPageQuestionsItem[];
  overview: CmsServiceLandingPageOverview;
  files: CmsServiceLandingPageFilesItem[];
  callsToAction: CmsServiceLandingPageCallsToActionItem[];
  socialMediaFiles: CmsServiceLandingPageSocialMediaFilesItem[];
  testimonials: CmsServiceLandingPageTestimonials;
}

export interface CmsAbout {
  sitemap: Sitemap;
  title: string;
  description: string;
  pageTitle: string;
  aboutMe: CmsAboutAboutMe;
  nextSteps: CmsAboutNextSteps;
  gaps: CmsAboutGaps;
  solution: CmsAboutSolution;
  goal: CmsAboutGoal;
  testimonial: CmsAboutTestimonial;
  trust: CmsAboutTrust;
  faq: CmsAboutFaq;
  background: CmsAboutBackgroundItem[];
}

export interface CmsCustomPortfolio {
  path: string;
  title: string;
  description: string;
  heading: string;
  videos: CmsCustomPortfolioVideosItem[];
}

export interface CmsPortfolio {
  sitemap: Sitemap;
  title: string;
  description: string;
  heading: string;
  categoryLabels: CmsPortfolioCategoryLabels;
  videos: CmsPortfolioVideosItem[];
}

export interface CmsFreebie {
  productName: string;
  fileName: string;
  fileURL: string;
  publishedDate: string;
  fileInfo: FileInfo;
  shortDescription: string;
}

export interface FileInfo {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface Sitemap {
  changefreq: string;
  include: boolean;
  lastmod: string;
}

export interface CmsPortfolioCategoryLabels {
  outdoor: string;
  hospitality: string;
  fitness: string;
}

export interface VideoInfo {
  video: string;
  thumbnailImage: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsPortfolioVideosItem {
  title: string;
  categories: string[];
  videoInfo?: VideoInfo;
  pagePath?: string;
}

export interface CmsCustomPortfolioVideosItem {
  title: string;
  videoInfo?: VideoInfo;
  pagePath?: string;
}

export interface CmsAboutAboutMeFile {
  file: string;
  seoTitle: string;
  seoDescription: string;
  thumbnailImage?: string;
  publicationDate: string;
}

export interface CmsAboutAboutMe {
  title: string;
  subtitle: string;
  description: string;
  callToAction: string;
  footer: string;
  file: CmsAboutAboutMeFile;
}

export interface CmsAboutNextSteps {
  title: string;
  fileInfo: FileInfo;
}

export interface CmsAboutGapsItemsItem {
  title: string;
  description: string;
}

export interface CmsAboutGaps {
  callToAction: string;
  backgroundImage: FileInfo;
  items: CmsAboutGapsItemsItem[];
}

export interface CmsAboutSolution {
  title: string;
  subtitle: string;
}

export interface CmsAboutGoalHowToHelpItemsItem {
  title: string;
  description: string;
  callToAction: string;
  callToActionPath: string;
}

export interface CmsAboutGoalHowToHelp {
  title: string;
  items: CmsAboutGoalHowToHelpItemsItem[];
}

export interface CmsAboutGoal {
  title: string;
  subtitle: string;
  file: FileInfo;
  accentFile: FileInfo;
  callToAction: string;
  howToHelp: CmsAboutGoalHowToHelp;
}

export interface CmsAboutTestimonial {
  author: string;
  comment: string;
  file: FileInfo;
}

export interface CmsAboutTrustItemsItem {
  title: string;
  description: string;
}

export interface CmsAboutTrust {
  title: string;
  items: CmsAboutTrustItemsItem[];
}

export interface CmsAboutFaqQuestionsItem {
  question: string;
  answer: string;
}

export interface CmsAboutFaq {
  title: string;
  questions: CmsAboutFaqQuestionsItem[];
}

export interface CmsAboutBackgroundItem {
  title: string;
  description: string;
  fileInfo: FileInfo;
}

export interface CmsServiceLandingPageQuestionsItem {
  question: string;
  answer: string;
}

export interface CmsServiceLandingPageOverview {
  title: string;
  description: string;
  fileInfo: FileInfo;
}

export interface CmsServiceLandingPageFilesItem {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsServiceLandingPageCallsToActionItem {
  title: string;
  description: string;
  callToActionText: string;
  isVertical: boolean;
  fileInfo: FileInfo;
}

export interface CmsServiceLandingPageSocialMediaFilesItem {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsServiceLandingPageTestimonialsClientTestimonialsItem {
  author: string;
  text: string;
}

export interface CmsServiceLandingPageTestimonials {
  clientTestimonials: CmsServiceLandingPageTestimonialsClientTestimonialsItem[];
}

export interface CmsServicesHero {
  heading: string;
  accent?: string;
  description: string;
  image: string;
}

export interface CmsServicesProjectButton {
  label: string;
  path: string;
}

export interface CmsServicesServicesItemsItem {
  title: string;
  description: string;
  image: string;
  alt: string;
  linkLabel: string;
  pagePath: string;
}

export interface CmsServicesServices {
  heading: string;
  accent?: string;
  portfolioLabel: string;
  portfolioPath: string;
  items: CmsServicesServicesItemsItem[];
}

export interface CmsServicesProcessStepsItem {
  title: string;
  description: string;
}

export interface CmsServicesProcess {
  heading: string;
  accent?: string;
  description: string;
  image: string;
  alt: string;
  stamp: string;
  steps: CmsServicesProcessStepsItem[];
}

export interface CmsServicesTestimonial {
  comment: string;
  author: string;
  company: string;
}

export interface CmsServicesClosing {
  heading: string;
  accent?: string;
  description: string;
  image: string;
}

export interface CmsHomeReelVideo {
  video: string;
  thumbnailImage: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsHomeTestimonialQuotesItem {
  quote: string;
  author: string;
}

export interface CmsHomeVideoHighlightVideosItem {
  linkPath: string;
  title: string;
  description: string;
  video: string;
  thumbnailImage: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsHomeVideoHighlight {
  title: string;
  videos: CmsHomeVideoHighlightVideosItem[];
}

export interface CmsHomeAboutMeFile {
  file: string;
  seoTitle: string;
  seoDescription: string;
  thumbnailImage?: string;
  publicationDate: string;
}

export interface CmsHomeAboutMe {
  title: string;
  description: string;
  ctaText: string;
  file: CmsHomeAboutMeFile;
  stamp: FileInfo;
}

export interface CmsHomeFreebie {
  title: string;
  subheading: string;
  description: string;
  ctaText: string;
  name: string;
  fileName: string;
  fileURL: string;
  file: FileInfo;
}

export interface CmsHomeCaseStudiesItem {
  title: string;
  description: string;
  file: FileInfo;
  pagePath?: string;
}

export interface CmsHomeTrustedBrandLogosItem {
  companyName: string;
  altText: string;
  image: string;
  width: number;
}

export interface CmsHomeHowToStepsItem {
  title: string;
  description: string;
  fileInfo: FileInfo;
}

export interface CmsHomeHowTo {
  title: string;
  seoTitle: string;
  steps: CmsHomeHowToStepsItem[];
}

export interface CmsHomeFaqQuestionsItem {
  question: string;
  answer: string;
}

export interface CmsHomeFaq {
  title: string;
  questions: CmsHomeFaqQuestionsItem[];
}

export interface CmsHomeServicesIntro {
  title: string;
  description: string;
  callToAction: string;
  fileInfo: FileInfo;
  accentFile: FileInfo;
}

export interface CmsLinksLinksItem {
  name: string;
  destination: string;
}

export interface CmsCaseStudyStatsItemAdditionalStatsItem {
  stat: string;
  statDescription: string;
}

export interface CmsCaseStudyStatsItem {
  statPeriod: string;
  stat: string;
  statClarifier: string;
  statDescription: string;
  additionalStats: CmsCaseStudyStatsItemAdditionalStatsItem[];
  videoInfo: VideoInfo;
}

export interface CmsCaseStudyVideosItem {
  videoInfo: VideoInfo;
  videoDescription: string;
}

export interface CmsCaseStudyTestimonialsClientTestimonialsItem {
  author: string;
  text: string;
}

export interface CmsCaseStudyTestimonials {
  clientTestimonials: CmsCaseStudyTestimonialsClientTestimonialsItem[];
}

export interface CmsCaseStudyBtsFilesItem {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsCaseStudyBts {
  files: CmsCaseStudyBtsFilesItem[];
}

export interface CmsCaseStudy2BtsFilesItem {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}

export interface CmsCaseStudy2ProblemProcessResultSectionFilesItem {
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
  isVertical: boolean;
}

export interface CmsCaseStudy2ProblemProcessResultSection {
  problemText: string;
  processText: string;
  resultText: string;
  files: CmsCaseStudy2ProblemProcessResultSectionFilesItem[];
}

export interface CmsCaseStudy2TestimonialSectionItem {
  author: string;
  comment: string;
  file: FileInfo;
}

export interface CmsCaseStudy2BtsVideoItem {
  playback?: string;
  alternateMp4?: string;
  mobileMp4?: string;
  file: string;
  thumbnailImage?: string;
  seoTitle: string;
  seoDescription: string;
  publicationDate: string;
}
