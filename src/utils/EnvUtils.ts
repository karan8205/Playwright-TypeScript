/**
 * EnvUtils.ts
 * ──────────────────────────────────────────────
 * Utility to resolve environment-specific values.
 * Reads the ENV variable (set via CLI or .env file)
 * and returns the appropriate base URL.
 *
 * Usage:
 *   ENV=qa  → returns QA_URL
 *   ENV=dev → returns DEV_URL
 */

export type SupportedEnv = 'qa' | 'dev';

/**
 * Returns the current active environment name.
 * Defaults to 'qa' if ENV is not set.
 */
export function getEnvName(): SupportedEnv {
  const env = (process.env.ENV || 'qa').toLowerCase().trim() as SupportedEnv;
  if (env !== 'qa' && env !== 'dev') {
    throw new Error(
      `Unsupported environment: "${env}". Supported values are: qa, dev`
    );
  }
  return env;
}

/**
 * Returns the BASE_URL for the currently active environment.
 * Reads from the single .env file which contains all URLs (QA_URL, DEV_URL).
 * The ENV CLI param determines which URL key to use.
 */
export function getBaseUrl(): string {
  const env = getEnvName();

  // Map env name to its specific URL env variable from .env
  const urlMap: Record<SupportedEnv, string | undefined> = {
    qa: process.env.QA_URL,
    dev: process.env.DEV_URL,
  };

  const url = urlMap[env];

  if (!url) {
    throw new Error(
      `Base URL not found for environment "${env}". ` +
        `Make sure .env contains ${env.toUpperCase()}_URL.`
    );
  }

  return url;
}

/**
 * Returns an object with both environment name and base URL.
 */
export function getEnvConfig(): { env: SupportedEnv; baseUrl: string } {
  return {
    env: getEnvName(),
    baseUrl: getBaseUrl(),
  };
}
