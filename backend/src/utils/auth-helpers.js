const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

/**
 * Extrait un Bearer token depuis l'en-tête HTTP Authorization.
 * Retourne null si l'en-tête est absent ou mal formé.
 */
export function extractBearerToken(authorizationHeader) {
  if (typeof authorizationHeader !== 'string') {
    return null;
  }

  const trimmed = authorizationHeader.trim();
  if (!trimmed.startsWith('Bearer ')) {
    return null;
  }

  const token = trimmed.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

/**
 * Valide les identifiants d'inscription (règles alignées avec registerSchema).
 */
export function validateRegisterInput({ username, password } = {}) {
  if (typeof username !== 'string' || username.length < 3 || username.length > 20) {
    return { valid: false, error: 'Le username doit contenir entre 3 et 20 caractères' };
  }

  if (!USERNAME_REGEX.test(username)) {
    return { valid: false, error: 'Le username doit contenir uniquement des lettres, chiffres et underscores' };
  }

  if (typeof password !== 'string' || password.length < 6) {
    return { valid: false, error: 'Le mot de passe doit contenir au moins 6 caractères' };
  }

  return { valid: true, error: null };
}

/**
 * Valide les identifiants de connexion (règles alignées avec loginSchema).
 */
export function validateLoginInput({ username, password } = {}) {
  if (typeof username !== 'string' || username.trim().length === 0) {
    return { valid: false, error: 'Le username est requis' };
  }

  if (typeof password !== 'string' || password.length === 0) {
    return { valid: false, error: 'Le mot de passe est requis' };
  }

  return { valid: true, error: null };
}
