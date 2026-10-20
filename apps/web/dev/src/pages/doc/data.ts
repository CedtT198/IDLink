export interface TocEntry {
  id: string;
  label: string;
  /** Numéro d'étape, absent pour les sections hors séquence */
  step?: number;
}

export interface Language {
  name: string;
  status: 'current' | 'soon';
}

export const TOC: TocEntry[] = [
  { id: 'etape-1', step: 1, label: 'Créer un tenant' },
  { id: 'etape-2', step: 2, label: 'Créer une application' },
  { id: 'etape-3', step: 3, label: 'Copier client_id et client_secret' },
  { id: 'etape-4', step: 4, label: 'Configuration (idlink.ts)' },
  { id: 'etape-5', step: 5, label: 'Bouton de connexion' },
  { id: 'etape-6', step: 6, label: 'Page de callback' },
  { id: 'etape-7', step: 7, label: 'Routes' },
  { id: 'flow', label: 'Le flow en résumé' },
  { id: 'depannage', label: 'Dépannage' },
];

export const LANGUAGES: Language[] = [
  { name: 'React · TypeScript', status: 'current' },
  { name: 'React · JavaScript', status: 'soon' },
  { name: 'Vue', status: 'soon' },
  { name: 'Angular', status: 'soon' },
  { name: 'JavaScript', status: 'soon' },
];
