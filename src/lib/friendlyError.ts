import { type Locale } from './locale';

export type FriendlyError = {
  /** Ce qui se passe, vu par la personne. */
  title: string;
  /** Ce qu'elle peut faire maintenant. */
  description: string;
  /** Vrai si proposer « Réessayer » a un sens. */
  retry: boolean;
};

type Catalogue = {
  status: Record<number, FriendlyError>;
  offline: FriendlyError;
  unreachable: FriendlyError;
  unknown: FriendlyError;
};

const frenchByStatus: Record<number, FriendlyError> = {
  401: {
    title: 'Votre session a expiré',
    description: 'Reconnectez-vous pour continuer.',
    retry: false,
  },
  403: {
    title: 'Vous n’avez pas accès à cette page',
    description: 'Demandez l’accès à la personne qui gère cet espace.',
    retry: false,
  },
  404: {
    title: 'Cette page n’existe plus',
    description: 'Elle a pu être déplacée ou supprimée. Revenez à l’accueil.',
    retry: false,
  },
  408: {
    title: 'La réponse met trop de temps',
    description: 'Votre connexion est peut-être lente. Réessayez.',
    retry: true,
  },
  409: {
    title: 'Quelqu’un a modifié ces informations entre-temps',
    description: 'Rechargez la page pour voir la dernière version, puis refaites votre modification.',
    retry: false,
  },
  413: {
    title: 'Ce fichier est trop lourd',
    description: 'Choisissez un fichier plus léger.',
    retry: false,
  },
  429: {
    title: 'Trop d’essais en peu de temps',
    description: 'Patientez une minute, puis réessayez.',
    retry: true,
  },
};

const catalogues: Record<Locale, Catalogue> = {
  fr: {
    status: frenchByStatus,
    offline: {
      title: 'Vous êtes hors ligne',
      description: 'Vérifiez votre connexion à Internet, puis réessayez.',
      retry: true,
    },
    unreachable: {
      title: 'Impossible de joindre le service',
      description: 'Vérifiez votre connexion, puis réessayez.',
      retry: true,
    },
    unknown: {
      title: 'Un problème est survenu de notre côté',
      description: 'Réessayez dans un instant. Si cela continue, contactez-nous.',
      retry: true,
    },
  },
  en: {
    status: {
      401: { title: 'Your session has expired', description: 'Log in again to continue.', retry: false },
      403: {
        title: 'You do not have access to this page',
        description: 'Ask the person who runs this space for access.',
        retry: false,
      },
      404: {
        title: 'This page no longer exists',
        description: 'It may have been moved or deleted. Go back to the home page.',
        retry: false,
      },
      408: {
        title: 'The answer is taking too long',
        description: 'Your connection may be slow. Try again.',
        retry: true,
      },
      409: {
        title: 'Someone changed this in the meantime',
        description: 'Reload the page to see the latest version, then make your change again.',
        retry: false,
      },
      413: { title: 'This file is too large', description: 'Choose a lighter file.', retry: false },
      429: {
        title: 'Too many attempts in a short time',
        description: 'Wait a minute, then try again.',
        retry: true,
      },
    },
    offline: {
      title: 'You are offline',
      description: 'Check your Internet connection, then try again.',
      retry: true,
    },
    unreachable: {
      title: 'The service cannot be reached',
      description: 'Check your connection, then try again.',
      retry: true,
    },
    unknown: {
      title: 'Something went wrong on our side',
      description: 'Try again in a moment. If it keeps happening, contact us.',
      retry: true,
    },
  },
};

/**
 * Traduit une panne technique en phrase utile : ce qui se passe, puis quoi faire. Accepte un
 * statut HTTP, une `Response` ou l'erreur levée par `fetch`. Le détail technique va au journal,
 * pas à l'écran. `locale` : langue du message (celle de `useLocale()`), français par défaut.
 */
export function friendlyError(cause: unknown, locale: Locale = 'fr'): FriendlyError {
  const { status: byStatus, offline, unreachable, unknown } = catalogues[locale];
  if (typeof navigator !== 'undefined' && !navigator.onLine) return offline;
  const status = typeof cause === 'number' ? cause : cause instanceof Response ? cause.status : undefined;
  if (status !== undefined && byStatus[status]) return byStatus[status];
  if (cause instanceof DOMException && cause.name === 'TimeoutError') return byStatus[408];
  // `fetch` lève TypeError quand la requête n'a pas abouti du tout.
  if (cause instanceof TypeError) return unreachable;
  return unknown;
}
