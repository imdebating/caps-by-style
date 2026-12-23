import type { HeadingExtractor } from '../types';
import { htmlExtractor } from './html';
import { markdownExtractor } from './markdown';

const registry = new Map<string, HeadingExtractor>();

export function registerExtractor(extractor: HeadingExtractor): void {
  extractor.languageIds.forEach((id) => registry.set(id, extractor));
}

export function getExtractor(languageId: string): HeadingExtractor | undefined {
  return registry.get(languageId);
}

export function supportedLanguageIds(): string[] {
  return [...registry.keys()];
}

registerExtractor(markdownExtractor);
registerExtractor(htmlExtractor);
