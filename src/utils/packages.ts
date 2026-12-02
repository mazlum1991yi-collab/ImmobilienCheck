export type PackageId = 'zuhause' | 'zuhause3' | 'basic' | 'premium' | 'pro';

export interface ImmoPackage {
  id: PackageId;
  name: string;
  audience: 'zuhause' | 'anleger';
  subtitle: string;
  price: number;
  credits: number;
  badge?: string;
  highlighted?: boolean;
  features: string[];
}

export const PACKAGES: Record<PackageId, ImmoPackage> = {
  zuhause: {
    id: 'zuhause',
    name: 'Zuhause-Check',
    audience: 'zuhause',
    subtitle: 'Für die eine Wohnung im Blick',
    price: 19.99,
    credits: 1,
    features: [
      '1 Objekt, bis zu 50 Unterlagen',
      'Monatliche Kosten, Kaufen oder Mieten',
      'Unterlagen-Prüfung und Widersprüche',
      'Lage für den Alltag',
      '„Frag dein Objekt“ und Verkauf',
      'Fragen an den Makler, PDF',
    ],
  },
  zuhause3: {
    id: 'zuhause3',
    name: 'Zuhause-Check 3er',
    audience: 'zuhause',
    subtitle: 'Wenn Sie noch suchen',
    price: 39.99,
    credits: 3,
    badge: '13,33 € pro Objekt',
    highlighted: true,
    features: [
      '3 Objekte, je bis zu 50 Unterlagen',
      'Alles aus dem Zuhause-Check',
      'Objekte nebeneinander vergleichen',
    ],
  },
  basic: {
    id: 'basic',
    name: 'Basic-Check',
    audience: 'anleger',
    subtitle: 'Für ein Objekt',
    price: 14.99,
    credits: 1,
    features: [
      '1 Objekt, bis zu 50 Unterlagen',
      'Cashflow, Rendite, tragfähiger Preis',
      'Mietaufstellung aus den Unterlagen',
      'Widersprüche, Fragen, PDF und Excel',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium-Check',
    audience: 'anleger',
    subtitle: 'Zwei Angebote parallel',
    price: 24.99,
    credits: 2,
    features: [
      '2 Objekte',
      'Alles aus Basic',
      'AfA, Steuern und Exit-Szenario',
      '„Frag dein Objekt“ mit Was-wäre-wenn',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro-Check',
    audience: 'anleger',
    subtitle: 'Mehrere Objekte prüfen',
    price: 29.99,
    credits: 3,
    badge: '10,00 € pro Objekt',
    highlighted: true,
    features: [
      '3 Objekte, 10 € je Objekt',
      'Alles aus Premium',
      'Objektvergleich nebeneinander',
      'Priorisierter Support',
    ],
  },
};
