/**
 * Deterministic initial telemetry & audit datasets for SysCore Control Plane.
 * Strictly zero emojis; all status codes and identifiers follow production conventions.
 */

export const TIME_WINDOWS = ['15m', '1h', '24h'];

export const INITIAL_STREAMS = [
  {
    id: 'tr-9841a',
    timestamp: '16:24:08.412',
    method: 'POST',
    endpoint: '/v2/telemetry/ingest',
    region: 'iad-01',
    latencyMs: 11.4,
    status: 200,
    payload: {
      traceId: 'tr-9841a-88f2',
      batchSize: 128,
      compression: 'zstd',
      edgePop: 'iad-01',
      cacheHit: false,
    },
  },
  {
    id: 'tr-9841b',
    timestamp: '16:24:07.905',
    method: 'GET',
    endpoint: '/v2/deployments/active',
    region: 'sfo-02',
    latencyMs: 8.2,
    status: 200,
    payload: {
      traceId: 'tr-9841b-44c1',
      deploymentId: 'dpl_01J9XK2M',
      replicas: 12,
      edgePop: 'sfo-02',
      cacheHit: true,
    },
  },
  {
    id: 'tr-9841c',
    timestamp: '16:24:06.118',
    method: 'POST',
    endpoint: '/v2/auth/token/exchange',
    region: 'fra-01',
    latencyMs: 38.7,
    status: 429,
    payload: {
      traceId: 'tr-9841c-19b7',
      reason: 'RATE_LIMIT_EXCEEDED',
      retryAfterSec: 15,
      clientIp: '198.51.100.42',
    },
  },
  {
    id: 'tr-9841d',
    timestamp: '16:24:04.530',
    method: 'PUT',
    endpoint: '/v2/edge-config/routes',
    region: 'iad-01',
    latencyMs: 16.9,
    status: 200,
    payload: {
      traceId: 'tr-9841d-77e0',
      revision: 412,
      rulesEvaluated: 34,
      propagatedMs: 14.2,
    },
  },
  {
    id: 'tr-9841e',
    timestamp: '16:24:02.004',
    method: 'GET',
    endpoint: '/v2/workers/pool/metrics',
    region: 'sin-01',
    latencyMs: 112.5,
    status: 502,
    payload: {
      traceId: 'tr-9841e-02a9',
      upstream: 'worker-pool-ap-south',
      error: 'UPSTREAM_TLS_TIMEOUT',
      attempt: 2,
    },
  },
  {
    id: 'tr-9841f',
    timestamp: '16:24:00.841',
    method: 'DELETE',
    endpoint: '/v2/cache/tag/static-assets',
    region: 'lhr-02',
    latencyMs: 9.6,
    status: 200,
    payload: {
      traceId: 'tr-9841f-55d3',
      purgedKeys: 1042,
      edgePop: 'lhr-02',
      durationMs: 9.6,
    },
  },
];

export const SYNTHETIC_ENDPOINTS = [
  { method: 'GET', endpoint: '/v2/edge-config/manifest', region: 'iad-01', status: 200, latencyBase: 9 },
  { method: 'POST', endpoint: '/v2/telemetry/spans', region: 'sfo-02', status: 200, latencyBase: 14 },
  { method: 'POST', endpoint: '/v2/auth/session/verify', region: 'fra-01', status: 200, latencyBase: 12 },
  { method: 'GET', endpoint: '/v2/billing/usage-rollups', region: 'lhr-02', status: 429, latencyBase: 31 },
  { method: 'PUT', endpoint: '/v2/workers/kv/sync', region: 'sin-01', status: 502, latencyBase: 96 },
];

export const AUDIT_LOGS = [
  {
    id: 'aud-7019',
    timestamp: '16:22:41 UTC',
    severity: 'INFO',
    action: 'TLS_CERT_RENEWED',
    actor: 'cert-manager-bot',
    sourceIp: '10.24.0.18',
    signature: 'ed25519:9f82c1e0...44a1',
    diff: [
      '- cert.notAfter: 2026-12-08T00:00:00Z',
      '+ cert.notAfter: 2027-03-08T00:00:00Z',
      '+ issuer: SysCore Internal CA v3',
    ],
  },
  {
    id: 'aud-7018',
    severity: 'WARN',
    timestamp: '16:19:14 UTC',
    action: 'RATE_POLICY_THROTTLED',
    actor: 'edge-waf-gateway',
    sourceIp: '198.51.100.42',
    signature: 'ed25519:3a71b0d4...88c2',
    diff: [
      '- burstQuota: 500 req/10s',
      '+ activeThrottle: 15s cooldown enforced',
      '+ ruleId: waf-ratelimit-auth-v2',
    ],
  },
  {
    id: 'aud-7017',
    timestamp: '16:14:02 UTC',
    severity: 'CRITICAL',
    action: 'RBAC_ESCALATION_DENIED',
    actor: 'svc-ci-runner-04',
    sourceIp: '172.16.40.91',
    signature: 'ed25519:7c14e9f2...11b9',
    diff: [
      '- requestedScope: org:secrets:write',
      '+ grantedScope: org:deployments:read',
      '+ enforcement: ZERO_TRUST_POLICY_403',
    ],
  },
  {
    id: 'aud-7016',
    timestamp: '16:08:55 UTC',
    severity: 'INFO',
    action: 'SIGNING_KEY_ROTATED',
    actor: 'rajendrabist07',
    sourceIp: '10.24.1.4',
    signature: 'ed25519:5d02a8b7...63e4',
    diff: [
      '- activeKeyId: key_2026_11_prod',
      '+ activeKeyId: key_2026_12_prod',
      '+ graceWindowSec: 3600',
    ],
  },
  {
    id: 'aud-7015',
    timestamp: '15:58:19 UTC',
    severity: 'WARN',
    action: 'UPSTREAM_POOL_DEGRADED',
    actor: 'healthcheck-daemon',
    sourceIp: '10.24.8.12',
    signature: 'ed25519:2e91f4a3...90d1',
    diff: [
      '- healthyNodes: 8/8 (sin-01)',
      '+ healthyNodes: 6/8 (sin-01)',
      '+ failover: routed 25% to hnd-01',
    ],
  },
];
