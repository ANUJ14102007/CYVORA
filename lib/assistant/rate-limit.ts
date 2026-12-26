type Bucket = { count: number; resetAt: number }

const MAX_BUCKETS = 5_000

declare global {
  // eslint-disable-next-line no-var
  var __cyvoraAssistantBuckets: Map<string, Bucket> | undefined
}

function getBuckets() {
  if (!globalThis.__cyvoraAssistantBuckets) {
    globalThis.__cyvoraAssistantBuckets = new Map<string, Bucket>()
  }
  return globalThis.__cyvoraAssistantBuckets
}

function makeRoom(buckets: Map<string, Bucket>, now: number) {
  for (const [bucketKey, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(bucketKey)
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldest = buckets.keys().next().value
    if (oldest === undefined) break
    buckets.delete(oldest)
  }
}

export function checkAssistantRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
): { allowed: boolean; retryAfterSeconds: number } {
  const buckets = getBuckets()
  const now = Date.now()
  const current = buckets.get(key)

  if (current && current.resetAt > now) {
    if (current.count >= limit) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) }
    }
    current.count += 1
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (buckets.size >= MAX_BUCKETS) makeRoom(buckets, now)
  buckets.set(key, { count: 1, resetAt: now + windowMs })
  return { allowed: true, retryAfterSeconds: 0 }
}
