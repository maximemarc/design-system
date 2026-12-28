export type FriendlyError = {
  /** Ce qui se passe, vu par la personne. */
  title: string;
  /** Ce qu'elle peut faire maintenant. */
  description: string;
  /** Vrai si proposer « Réessayer » a un sens. */
  retry: boolean;
};

const byStatus: Record<number, FriendlyError> = {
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

/**
 * Traduit une panne technique en phrase utile : ce qui se passe, puis quoi faire. Accepte un
 * statut HTTP, une `Response` ou l'erreur levée par `fetch`. Le détail technique va au journal,
 * pas à l'écran.
 */
export function friendlyError(cause: unknown): FriendlyError {
  if (typeof navigator !== 'undefined' && !navigator.onLine)
    return {
      title: 'Vous êtes hors ligne',
      description: 'Vérifiez votre connexion à Internet, puis réessayez.',
      retry: true,
    };
  const status = typeof cause === 'number' ? cause : cause instanceof Response ? cause.status : undefined;
  if (status !== undefined && byStatus[status]) return byStatus[status];
  if (cause instanceof DOMException && cause.name === 'TimeoutError') return byStatus[408];
  // `fetch` lève TypeError quand la requête n'a pas abouti du tout.
  if (cause instanceof TypeError)
    return {
      title: 'Impossible de joindre le service',
      description: 'Vérifiez votre connexion, puis réessayez.',
      retry: true,
    };
  return {
    title: 'Un problème est survenu de notre côté',
    description: 'Réessayez dans un instant. Si cela continue, contactez-nous.',
    retry: true,
  };
}
