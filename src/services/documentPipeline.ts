import { LifeOSDocument, DocumentSegment } from '../types/document';

export class DocumentPipelineService {
  /**
   * Process a simulated or uploaded raw text/file into segmented, source-traceable blocks
   */
  static processRawText(
    name: string,
    rawText: string,
    category: LifeOSDocument['category'],
    fileType: LifeOSDocument['fileType'] = 'text'
  ): LifeOSDocument {
    const lines = rawText.split('\n').filter((l) => l.trim().length > 0);
    const segments: DocumentSegment[] = [];

    let currentSection = 'General Passages';
    let currentLines: string[] = [];
    let page = 1;

    lines.forEach((line, index) => {
      // Check if line looks like a header (uppercase, ends with colon, etc.)
      const isHeader =
        (line.toUpperCase() === line && line.length < 50 && line.length > 3) ||
        line.endsWith(':') ||
        line.startsWith('#');

      if (isHeader && currentLines.length > 0) {
        segments.push({
          id: `seg-${segments.length + 1}`,
          documentId: `doc-${Date.now()}`,
          pageNumber: page,
          sectionTitle: currentSection,
          rawText: currentLines.join('\n'),
          cleanText: currentLines.join(' ').replace(/\s+/g, ' ').trim(),
          ocrConfidence: 0.96,
        });
        currentSection = line.replace(/[:#]/g, '').trim();
        currentLines = [];
        if (segments.length % 3 === 0) page++;
      } else {
        currentLines.push(line);
      }
    });

    if (currentLines.length > 0) {
      segments.push({
        id: `seg-${segments.length + 1}`,
        documentId: `doc-${Date.now()}`,
        pageNumber: page,
        sectionTitle: currentSection,
        rawText: currentLines.join('\n'),
        cleanText: currentLines.join(' ').replace(/\s+/g, ' ').trim(),
        ocrConfidence: 0.98,
      });
    }

    return {
      id: `doc-${Date.now()}`,
      name,
      category,
      fileType,
      fileSizeKb: Math.max(1.2, Math.round((rawText.length / 1024) * 10) / 10),
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      extractedText: rawText,
      segments,
      ocrQuality: 'high',
    };
  }
}
