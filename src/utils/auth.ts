/**
 * Auth utilities for single-user authentication
 * Uses SHA-256 hashing via Web Crypto API (native browser)
 */

// Rate limiting constants
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000; // 30 seconds

interface RateLimitState {
    attempts: number;
    lockedUntil: number | null;
}

let rateLimitState: RateLimitState = {
    attempts: 0,
    lockedUntil: null,
};

/**
 * Hash a password string using SHA-256 (Web Crypto API)
 */
export async function hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Check if the user is currently rate-limited
 */
export function isRateLimited(): { limited: boolean; remainingSeconds: number } {
    if (rateLimitState.lockedUntil) {
        const now = Date.now();
        if (now < rateLimitState.lockedUntil) {
            return {
                limited: true,
                remainingSeconds: Math.ceil((rateLimitState.lockedUntil - now) / 1000),
            };
        }
        // Lockout expired, reset
        rateLimitState = { attempts: 0, lockedUntil: null };
    }
    return { limited: false, remainingSeconds: 0 };
}

/**
 * Record a failed login attempt
 */
function recordFailedAttempt(): void {
    rateLimitState.attempts += 1;
    if (rateLimitState.attempts >= MAX_ATTEMPTS) {
        rateLimitState.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    }
}

/**
 * Reset rate limiting on successful login
 */
function resetRateLimit(): void {
    rateLimitState = { attempts: 0, lockedUntil: null };
}

/**
 * Get remaining login attempts before lockout
 */
export function getRemainingAttempts(): number {
    return Math.max(0, MAX_ATTEMPTS - rateLimitState.attempts);
}

/**
 * Verify credentials against environment variables
 * Returns: { success, error? }
 */
export async function verifyCredentials(
    email: string,
    password: string
): Promise<{ success: boolean; error?: string }> {
    // Check rate limiting first
    const { limited, remainingSeconds } = isRateLimited();
    if (limited) {
        return {
            success: false,
            error: `Muitas tentativas. Tente novamente em ${remainingSeconds} segundos.`,
        };
    }

    const expectedEmail = import.meta.env.VITE_AUTH_EMAIL;
    const expectedHash = import.meta.env.VITE_AUTH_PASSWORD_HASH;

    if (!expectedEmail || !expectedHash) {
        return {
            success: false,
            error: 'Configuração de autenticação não encontrada.',
        };
    }

    // Compare email (case-insensitive)
    const emailMatch = email.toLowerCase().trim() === expectedEmail.toLowerCase().trim();

    // Compare password hash
    const inputHash = await hashPassword(password);
    const passwordMatch = inputHash === expectedHash;

    if (emailMatch && passwordMatch) {
        resetRateLimit();
        return { success: true };
    }

    recordFailedAttempt();
    const remaining = getRemainingAttempts();

    if (remaining === 0) {
        return {
            success: false,
            error: 'Muitas tentativas. Conta bloqueada temporariamente por 30 segundos.',
        };
    }

    return {
        success: false,
        error: `E-mail ou senha incorretos. ${remaining} tentativa${remaining !== 1 ? 's' : ''} restante${remaining !== 1 ? 's' : ''}.`,
    };
}
