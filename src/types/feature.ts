export type FeatureCategory = 
  | 'health' 
  | 'education' 
  | 'careers' 
  | 'money' 
  | 'public-services' 
  | 'community';

export type FeatureStatus = 
  | 'Planned' 
  | 'In progress' 
  | 'Implemented' 
  | 'Tested' 
  | 'Needs improvement';

export interface Feature {
  id: number;
  slug: string;
  name: string;
  category: FeatureCategory;
  categoryName: string;
  tagline: string;
  purpose: string;
  inputs: string[];
  algorithmSteps: string[];
  outputDescription: string;
  safetyNotes?: string;
  dataRules?: string;
  status: FeatureStatus;
  icon: string;
  isPriority?: boolean;
}

export interface CategoryInfo {
  id: FeatureCategory;
  name: string;
  description: string;
  accentColor: string;
  bgGlow: string;
  count: number;
}
