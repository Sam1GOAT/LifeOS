export interface DocumentSegment {
  id: string;
  documentId: string;
  pageNumber: number;
  sectionTitle: string;
  rawText: string;
  cleanText: string;
  ocrConfidence?: number; // 0 to 1
}

export interface LifeOSDocument {
  id: string;
  name: string;
  category: 'health' | 'education' | 'careers' | 'money' | 'legal' | 'general';
  fileType: 'pdf' | 'image' | 'text';
  fileSizeKb: number;
  uploadedAt: string;
  extractedText: string;
  segments: DocumentSegment[];
  ocrQuality: 'high' | 'medium' | 'degraded';
}
