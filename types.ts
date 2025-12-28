
export enum TestType {
  IELTS = 'IELTS',
  TOEFL = 'TOEFL',
  GRE = 'GRE'
}

export interface Collocation {
  phrase: string;
  type: string; // e.g., "Verb + Noun", "Adjective + Noun"
  definition: string;
  example: string;
  context: string; // How it's relevant to the specific test
}

export interface SavedCollocation extends Collocation {
  parentWord: string;
  testType: TestType;
  savedAt: number;
}

export interface WordAnalysis {
  word: string;
  testType: TestType;
  collocations: Collocation[];
  usageAdvice: string;
  relatedSuggestions: string[];
}

export interface QuizQuestion {
  sentence: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}
