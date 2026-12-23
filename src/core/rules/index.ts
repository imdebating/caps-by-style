import type { StyleRule } from '../types';
import { canadianEn } from './canadian-en';
import { mlaEn } from './mla-en';

export const DEFAULT_LANGUAGE = 'en';

const registry = new Map<string, StyleRule>();

const keyOf = (id: string, language: string): string => `${id}:${language}`;

export function registerRule(rule: StyleRule): void {
  registry.set(keyOf(rule.id, rule.language), rule);
}

export function getRule(id: string, language: string = DEFAULT_LANGUAGE): StyleRule | undefined {
  return registry.get(keyOf(id, language));
}

export function listRules(): StyleRule[] {
  return [...registry.values()];
}

registerRule(canadianEn);
registerRule(mlaEn);
