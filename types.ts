
export enum ContentType {
  BUSINESS = 'BUSINESS',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  BOOK_PODCAST = 'BOOK_PODCAST',
  N8N_WORKFLOW = 'N8N_WORKFLOW',
  MARKET = 'MARKET',
  SAVED = 'SAVED',
}

export interface GeneratedContent {
  text: string;
  audioData?: string; // Base64 audio string
}

export enum Platform {
  YOUTUBE = 'YouTube',
  INSTAGRAM = 'Instagram',
  PODCAST = 'Podcast',
}

export interface BookRequest {
  title: string;
  author?: string;
}

export interface ContentRequest {
  topic: string;
  platform: Platform;
}

// --- JSON Response Interfaces ---

export interface BusinessIdea {
  title: string;
  description: string;
  revenueModel: string;
  steps: string[];
  potential: string;
  targetMarkets: string[]; // Marketplaces or websites to sell/offer
}

export interface ContentIdea {
  title: string;
  format: string; // e.g., Reel, Story, Carousel
  captionOrScript: string;
  hashtags: string[];
  engagementTip: string; // Advice on how to get more views
}

export interface PodcastPlan {
  bookTitle: string;
  episodeTitle: string;
  hostStyle: string;
  summary: string;
  keyPoints: string[];
  script: string; // The full script text
  distributionChannels: string[]; // Where to publish
}

export interface N8nWorkflow {
  title: string;
  description: string;
  trigger: string; 
  nodes: string[]; 
  connections: string[]; // Explicit logic flow descriptions
  variables: { name: string; type: string; description: string }[]; // Data structure
  steps: string[]; 
  errorPolicy: string; // How to handle errors
  validationLogic: string; // How inputs are validated
  complexity: string;
  useCases: string[];
  n8nJson?: any; // The actual importable JSON object for n8n
}
