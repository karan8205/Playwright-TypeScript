/**
 * JsonReader.ts
 * ──────────────────────────────────────────────
 * Utility to read and parse JSON data files.
 * Provides typed access to test data by environment.
 */

import * as fs from 'fs';
import * as path from 'path';
import { SupportedEnv, getEnvName } from './EnvUtils';

// ── Types ──────────────────────────────────────

export interface UserCredentials {
  userName: string;
  password: string;
  role: string;
}

export interface UsersData {
  qa: UserCredentials;
  dev: UserCredentials;
}

// ── Core Reader ────────────────────────────────

/**
 * Reads and parses a JSON file from the data directory.
 * @param fileName - JSON filename (e.g. 'users.json')
 */
function readJsonFile<T>(fileName: string): T {
  const filePath = path.resolve(__dirname, '../../data', fileName);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Data file not found: ${filePath}`);
  }

  const rawContent = fs.readFileSync(filePath, 'utf-8');

  try {
    return JSON.parse(rawContent) as T;
  } catch (error) {
    throw new Error(`Failed to parse JSON file "${fileName}": ${error}`);
  }
}

// ── Public Helpers ─────────────────────────────

/**
 * Reads user credentials for the specified environment.
 * @param env - Environment to read credentials for (defaults to active ENV)
 */
export function readUserData(env?: SupportedEnv): UserCredentials {
  const activeEnv = env || getEnvName();
  const usersData = readJsonFile<UsersData>('users.json');

  const credentials = usersData[activeEnv];

  if (!credentials) {
    throw new Error(
      `No user credentials found for environment "${activeEnv}" in users.json`
    );
  }

  return credentials;
}

/**
 * Reads all users data across all environments.
 */
export function readAllUsersData(): UsersData {
  return readJsonFile<UsersData>('users.json');
}

/**
 * Generic method to read any JSON data file.
 * @param fileName - JSON filename relative to /data directory
 */
export function readData<T>(fileName: string): T {
  return readJsonFile<T>(fileName);
}
