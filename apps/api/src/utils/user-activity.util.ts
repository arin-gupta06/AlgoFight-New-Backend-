import { prisma } from "@algofight/database";

const LAST_SEEN_THROTTLE_MS = 60_000;
const lastSeenWriteCache = new Map<string, number>();

/**
 * Updates a user's `lastSeenAt` timestamp in PostgreSQL.
 * Throttled to at most once per minute per user unless `force` is true
 * (e.g., on WebSocket connect/disconnect).
 */
export function touchUserLastSeen(userId?: string | null, force = false): void {
    if (!userId) return;

    const now = Date.now();
    const lastWritten = lastSeenWriteCache.get(userId) || 0;
    if (!force && now - lastWritten < LAST_SEEN_THROTTLE_MS) {
        return;
    }

    lastSeenWriteCache.set(userId, now);

    // Prevent unbounded cache growth in long-running processes
    if (lastSeenWriteCache.size > 10_000) {
        const oldestKey = lastSeenWriteCache.keys().next().value;
        if (oldestKey) lastSeenWriteCache.delete(oldestKey);
    }

    prisma.user
        .update({
            where: { id: userId },
            data: { lastSeenAt: new Date(now) },
        })
        .catch(() => {
            // Non-critical telemetry; ignore transient DB errors or non-DB test IDs
        });
}
