export function jwtSecret(env = process.env) {
  const secret = env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32 || secret === 'replace_with_a_random_secret_at_least_32_characters') {
    throw new Error('JWT_SECRET must be configured with a random secret of at least 32 characters');
  }
  return secret;
}
