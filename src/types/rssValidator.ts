
export interface TestResult {
  status: 'pass' | 'fail' | 'warning';
  description: string;
  details?: string;
}

export interface SectionResult {
  title: string;
  tests: TestResult[];
}

export interface EpisodeValidation {
  title: string;
  pubDate: string;
  duration?: string;
  audioUrl: string;
  fileSize?: number;
  fileType?: string;
  guid: string;
  hasImage: boolean;
  issues: string[];
}

export interface ValidationResult {
  feedUrl: string;
  title: string;
  link?: string;
  description?: string;
  language?: string;
  copyright?: string;
  lastBuildDate?: string;
  imageUrl?: string;
  author?: string;
  email?: string;
  explicit?: boolean;
  categories?: string[];
  generator?: string;
  
  // Sections of validation results
  basics: SectionResult;
  seo: SectionResult;
  apple: SectionResult;
  psp: SectionResult;
  
  episodes: EpisodeValidation[];
  
  // Summary counts
  issueCount: number;
  warningCount: number;
  recommendations: string[];
  
  // Raw feed data for debugging
  rawFeed?: string;
}
