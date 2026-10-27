export interface TocEntry {
  id: string;
  label: string;
  /** Step number, absent for sections outside the sequence */
  step?: number;
}

/** Ids of the languages that have a full guide */
export type LangId = 'ts' | 'js' | 'spring' | 'flutter' | 'laravel';

export interface Language {
  name: string;
  /** Present only when the guide exists */
  id?: LangId;
  status: 'available' | 'soon';
}

export const LANGUAGES: Language[] = [
  { name: 'React · TypeScript', id: 'ts', status: 'available' },
  { name: 'React · JavaScript', id: 'js', status: 'available' },
  { name: 'Spring Boot', id: 'spring', status: 'available' },
  { name: 'Flutter (Dart)', id: 'flutter', status: 'available' },
  { name: 'Laravel', id: 'laravel', status: 'soon' },
  { name: 'Vue', status: 'soon' },
  { name: 'Angular', status: 'soon' },
  { name: 'JavaScript', status: 'soon' },
];

export function isLangId(value: unknown): value is LangId {
  return value === 'ts' || value === 'js' || value === 'spring' || value === 'flutter' || value === 'laravel';
}

/** Texts that change from one guide to the other */
export const LANG_CONTENT: Record<LangId, { crumb: string; label: string }> = {
  ts: { crumb: 'React · TypeScript', label: 'React TypeScript' },
  js: { crumb: 'React · JavaScript', label: 'React JavaScript' },
  spring: { crumb: 'Spring Boot', label: 'Spring Boot' },
  flutter: { crumb: 'Flutter · Dart', label: 'Flutter' },
  laravel: { crumb: 'Laravel · Php', label: 'Laravel' },
};

/** File extensions used by the React guides */
export const REACT_FILES: Record<'ts' | 'js', { ext: 'ts' | 'js'; jsxExt: 'tsx' | 'jsx' }> = {
  ts: { ext: 'ts', jsxExt: 'tsx' },
  js: { ext: 'js', jsxExt: 'jsx' },
};

const REACT_STEPS = [
  'Create a tenant',
  'Create an application',
  'Copy client_id and client_secret',
  'Configuration',
  'Sign-in button',
  'Callback page',
  'Routes',
];

const SPRING_STEPS = [
  'Create a tenant',
  'Create an application',
  'Copy client_id and client_secret',
  'Dependencies',
  'Configuration',
  'IDLink service',
  'Endpoints',
];

const FLUTTER_STEPS = [
  'Create a tenant',
  'Create an application',
  'Copy client_id and client_secret',
  'Dependencies',
  'Android setup',
  'IDLink client',
  'Sign-in screen',
];

/**
 * The section ids are the same in every guide (step-1 … step-7, flow, troubleshooting),
 * so links such as /documentation#step-2 work whatever the language.
 */
export function getToc(lang: LangId): TocEntry[] {
  const labels =
    lang === 'spring' ? SPRING_STEPS : lang === 'flutter' ? FLUTTER_STEPS : REACT_STEPS;
  return [
    ...labels.map((label, i) => ({ id: `step-${i + 1}`, step: i + 1, label })),
    { id: 'flow', label: 'The flow at a glance' },
    { id: 'troubleshooting', label: 'Troubleshooting' },
  ];
}
