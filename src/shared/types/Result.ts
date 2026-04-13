/**
 * Generic Result type for error handling across the application.
 * Follows the discriminated union pattern for type-safe error handling.
 */
export type Result<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Helper factory to create a successful Result.
 */
export function ok<T>(data: T): Result<T> {
  return { success: true, data };
}

/**
 * Helper factory to create a failed Result.
 */
export function err<T>(error: string): Result<T> {
  return { success: false, error };
}
