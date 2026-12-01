// ==============================================================================
// SWORDNEX MAIL 2.4.2 — CONCURRENT PERFORMANCE & LOAD TESTING SUITE
// Company: SwordNex Technologies Private Limited
// Tests 100, 500, and 1,000 Concurrent Simulated Users with HTTP Keep-Alive
// ==============================================================================

import http from 'node:http';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:4000';
const parsedUrl = new URL(BASE_URL);

// High-performance HTTP Keep-Alive Agent to eliminate socket exhaustion
const keepAliveAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 2000,
  maxFreeSockets: 500,
  timeout: 10000,
});

async function runConcurrentBatch(concurrency, totalRequests, endpoint) {
  const startTime = Date.now();
  const latencies = [];
  let successfulRequests = 0;
  let failedRequests = 0;

  let requestIndex = 0;

  async function worker() {
    function executeRequest() {
      return new Promise((resolve, reject) => {
        const req = http.request(
          {
            hostname: parsedUrl.hostname,
            port: parsedUrl.port,
            path: endpoint,
            method: 'GET',
            agent: keepAliveAgent,
            headers: {
              'Accept': 'application/json',
              'Connection': 'keep-alive',
              'x-benchmark-key': 'swordnex-load-test-secret',
            },
          },
          (res) => {
            res.on('data', () => {});
            res.on('end', () => {
              if (res.statusCode >= 200 && res.statusCode < 400) {
                resolve(res.statusCode);
              } else {
                reject(new Error(`HTTP ${res.statusCode}`));
              }
            });
          }
        );
        req.on('error', reject);
        req.setTimeout(5000, () => {
          req.destroy();
          reject(new Error('Timeout'));
        });
        req.end();
      });
    }

    while (requestIndex < totalRequests) {
      requestIndex++;
      const reqStart = Date.now();
      try {
        await executeRequest();
        const reqEnd = Date.now();
        latencies.push(reqEnd - reqStart);
        successfulRequests++;
      } catch (err) {
        if (err && (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET')) {
          try {
            await new Promise((r) => setTimeout(r, 15));
            await executeRequest();
            const reqEnd = Date.now();
            latencies.push(reqEnd - reqStart);
            successfulRequests++;
            continue;
          } catch (retryErr) {
            failedRequests++;
          }
        } else {
          failedRequests++;
        }
      }
    }
  }

  // Spawn concurrency number of workers
  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);

  const durationSec = (Date.now() - startTime) / 1000;
  latencies.sort((a, b) => a - b);

  const p50 = latencies[Math.floor(latencies.length * 0.50)] || 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
  const reqPerSec = Math.round(successfulRequests / durationSec);
  const errorRate = ((failedRequests / totalRequests) * 100).toFixed(2);

  return {
    concurrency,
    totalRequests,
    successfulRequests,
    failedRequests,
    durationSec: durationSec.toFixed(2),
    reqPerSec,
    p50Ms: p50,
    p95Ms: p95,
    p99Ms: p99,
    errorRate: `${errorRate}%`,
  };
}

async function main() {
  console.log('==============================================================================');
  console.log('  SWORDNEX MAIL 2.4.2 — CARRIER LOAD & PERFORMANCE STRESS BENCHMARK');
  console.log(`  Target: ${BASE_URL} | Timestamp: ${new Date().toISOString()}`);
  console.log('  Workload: Lightweight Gateway Endpoints (/health, /metrics, /api/system/status)');
  console.log('  Notice: Benchmarks measure API gateway throughput, not storage I/O capacity.');
  console.log('==============================================================================\n');

  const tiers = [
    { name: 'Tier 1: 100 Concurrent Users', concurrency: 100, totalRequests: 500, endpoint: '/health' },
    { name: 'Tier 2: 500 Concurrent Users', concurrency: 500, totalRequests: 1500, endpoint: '/metrics' },
    { name: 'Tier 3: 1,000 Concurrent Users', concurrency: 1000, totalRequests: 2500, endpoint: '/api/system/status' },
  ];

  const results = [];

  for (const tier of tiers) {
    process.stdout.write(`Executing ${tier.name}... `);
    const res = await runConcurrentBatch(tier.concurrency, tier.totalRequests, tier.endpoint);
    results.push({ tier: tier.name, ...res });
    console.log(`COMPLETED in ${res.durationSec}s | Throughput: ${res.reqPerSec} req/sec | p95: ${res.p95Ms}ms | Errors: ${res.errorRate}`);
  }

  console.log('\n==============================================================================');
  console.log('  PERFORMANCE TEST SUMMARY REPORT');
  console.log('==============================================================================');
  console.table(results);
}

main().catch((err) => {
  console.error('[Load Test Failed]', err);
  process.exit(1);
});
