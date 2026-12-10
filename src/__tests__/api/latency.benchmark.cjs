const assert = require("node:assert/strict");
const { test } = require("node:test");

const baseUrl = "http://localhost:3001/api";
const warmups = 5;
const samples = Number(process.env.API_BENCHMARK_SAMPLES ?? 100);
const userId = Number(process.env.API_BENCHMARK_USER_ID ?? 1);
const token = process.env.API_BENCHMARK_TOKEN;
const maxP95Ms = 300;
const maxErrorRate = 0.001;

async function request(path, { method = "GET", authenticated = false, body } = {}) {
  const headers = {};
  if (authenticated) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  const start = performance.now();
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body,
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  const data = await response.text();
  return { status: response.status, data, durationMs: performance.now() - start };
}

function percentile(sortedDurations, fraction) {
  if (sortedDurations.length === 0) return null;
  return sortedDurations[Math.ceil(sortedDurations.length * fraction) - 1];
}

test("local API latency and errors", async (t) => {
  assert.ok(token, "Set API_BENCHMARK_TOKEN to a local test user's bearer token");
  assert.ok(Number.isSafeInteger(samples) && samples > 0, "Invalid sample count");
  assert.ok(Number.isSafeInteger(userId) && userId > 0, "Invalid test user ID");

  const posts = await request(`/posts/${userId}`);
  assert.equal(posts.status, 200, "Could not load test user's posts");
  const postIds = JSON.parse(posts.data).slice(0, 10).map(({ id }) => id);

  const cases = [
    { path: `/users/profile/${userId}` },
    {
      path: "/posts/get_post_status",
      method: "POST",
      body: JSON.stringify({ postIds, userId }),
    },
    { path: "/posts/get_latest_post?postLength=10", authenticated: true },
    { path: "/posts/get_following_post?postLength=10", authenticated: true },
    { path: "/posts/get_notification", method: "POST", authenticated: true },
  ];

  for (const { path, method = "GET", authenticated, body } of cases) {
    await t.test(`${method} ${path}`, async (caseTest) => {
      if (body) assert.equal(postIds.length, 10, "The test user needs 10 posts");
      const durations = [];
      const outcomes = {};
      for (let index = 0; index < warmups + samples; index += 1) {
        const result = await request(path, { method, authenticated, body })
          .catch((error) => ({ status: error.name }));
        if (index < warmups) continue;
        outcomes[result.status] = (outcomes[result.status] ?? 0) + 1;
        if (result.status === 200) durations.push(result.durationMs);
      }

      durations.sort((a, b) => a - b);
      const p50 = percentile(durations, 0.5);
      const p95 = percentile(durations, 0.95);
      const errors = samples - durations.length;
      const errorRate = errors / samples;
      caseTest.diagnostic(JSON.stringify({
        samples,
        outcomes,
        p50Ms: p50 === null ? null : Number(p50.toFixed(1)),
        p95Ms: p95 === null ? null : Number(p95.toFixed(1)),
        errors,
        errorRate,
      }));

      const failures = [];
      if (errorRate > maxErrorRate) failures.push(`error rate ${errorRate * 100}% > 0.1%`);
      if (p95 === null) failures.push("no successful responses");
      else if (p95 > maxP95Ms) failures.push(`p95 ${p95.toFixed(1)} ms > ${maxP95Ms} ms`);
      assert.deepEqual(failures, []);
    });
  }

  await t.test("protected APIs reject requests without a token", async () => {
    for (const { path, method } of cases.filter(({ authenticated }) => authenticated)) {
      const response = await request(path, { method });
      assert.equal(response.status, 401, path);
    }
  });
});
