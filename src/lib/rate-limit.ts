export type RateLimitOptions = {
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
};

export type RateLimitConfig = {
  url: string;
  token: string;
};

const KEY_PREFIX = "rl:";
const MEMORY_SWEEP_THRESHOLD = 1000;

const memoryStore = new Map<string, { count: number; reset: number }>();

export function rateLimitConfig(
  source: Record<string, string | undefined> = process.env,
): RateLimitConfig | null {
  const url = source.UPSTASH_REDIS_REST_URL;
  const token = source.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export type RateLimitDependencies = {
  config?: RateLimitConfig | null;
  fetchImpl?: typeof fetch;
  now?: () => number;
  allowMemoryFallback?: boolean;
};

type PipelineEntry = { result?: unknown; error?: string };

function pipelineEntries(payload: unknown): PipelineEntry[] {
  if (!Array.isArray(payload)) {
    throw new Error("Rate-limit store returned an invalid pipeline response");
  }
  return payload.map((entry: unknown): PipelineEntry => {
    if (!entry || typeof entry !== "object") {
      throw new Error("Rate-limit store returned an invalid pipeline entry");
    }
    const record = entry as { result?: unknown; error?: unknown };
    if (typeof record.error === "string") {
      throw new Error(`Rate-limit store error: ${record.error}`);
    }
    return { result: record.result };
  });
}

async function upstashLimit(
  config: RateLimitConfig,
  fetchImpl: typeof fetch,
  now: () => number,
  key: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const redisKey = `${KEY_PREFIX}${key}`;
  const response = await fetchImpl(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["PEXPIRE", redisKey, options.windowMs, "NX"],
      ["PTTL", redisKey],
    ]),
  });

  if (!response.ok) {
    throw new Error(
      `Rate-limit store rejected the request (HTTP ${response.status})`,
    );
  }

  const [counter, , ttl] = pipelineEntries(await response.json());
  const count = Number(counter?.result);
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Rate-limit store returned an invalid counter");
  }

  const remainingTtl = Number(ttl?.result);
  return {
    success: count <= options.limit,
    limit: options.limit,
    remaining: Math.max(0, options.limit - count),
    reset: now() + (remainingTtl > 0 ? remainingTtl : options.windowMs),
  };
}

function memoryLimit(
  key: string,
  options: RateLimitOptions,
  now: () => number,
): RateLimitResult {
  const timestamp = now();
  if (memoryStore.size > MEMORY_SWEEP_THRESHOLD) {
    for (const [storedKey, entry] of memoryStore) {
      if (entry.reset <= timestamp) memoryStore.delete(storedKey);
    }
  }

  const current = memoryStore.get(key);
  const entry =
    current && current.reset > timestamp
      ? current
      : { count: 0, reset: timestamp + options.windowMs };
  entry.count += 1;
  memoryStore.set(key, entry);

  return {
    success: entry.count <= options.limit,
    limit: options.limit,
    remaining: Math.max(0, options.limit - entry.count),
    reset: entry.reset,
  };
}

export async function rateLimit(
  key: string,
  options: RateLimitOptions,
  dependencies: RateLimitDependencies = {},
): Promise<RateLimitResult> {
  if (options.limit < 1 || options.windowMs < 1) {
    throw new RangeError("Rate limit and window must be positive");
  }

  const config =
    dependencies.config === undefined ? rateLimitConfig() : dependencies.config;
  const now = dependencies.now ?? Date.now;

  if (config) {
    return upstashLimit(
      config,
      dependencies.fetchImpl ?? fetch,
      now,
      key,
      options,
    );
  }

  const allowMemory =
    dependencies.allowMemoryFallback ?? process.env.NODE_ENV !== "production";
  if (!allowMemory) {
    throw new Error(
      "Rate limiting is not configured: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN",
    );
  }

  return memoryLimit(key, options, now);
}
