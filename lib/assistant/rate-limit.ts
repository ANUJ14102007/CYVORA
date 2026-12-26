type Bucket = { count: number; resetAt: number }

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

export function checkAssistantRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
): { allowed: boolean; retryAfterSeconds: number } {
  const buckets = getBuckets()
  const now = Date.now()

  if (buckets.size > 500) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) }
  }

  current.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}
