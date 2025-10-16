export interface FormState {
  theme: string;
  targetAudience: string;
  format: string;
  publicationMedium: string;
  youtubeLinks: string[];
  sourceText: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GeneratedContentState {
    text: string;
    sources: GroundingChunk[];
}
