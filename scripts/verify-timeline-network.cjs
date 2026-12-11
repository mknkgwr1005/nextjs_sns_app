const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const baseUrl = process.env.TIMELINE_WEB_URL ?? "http://localhost:3000";
const author = { id: 1, username: "Test user", accountId: "timeline-test" };
const createdAt = "2026-12-11T00:00:00Z";
const makePost = (id, content) => ({
  id, authorId: author.id, author, content, createdAt, replies: [], likes: [], reposts: [],
});
const makeTimeline = (label) => Array.from({ length: 10 }, (_, index) => ({
  type: "post",
  createdAt,
  post: makePost(index + 1, `${label} ${index + 1}`),
}));

async function verify(browser) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  try {
    await context.addInitScript(() => localStorage.setItem("auth_token", "browser-test-fixture"));
    const page = await context.newPage();
    const statusRequests = [];
    page.on("request", (request) => {
      if (request.method() === "POST" && new URL(request.url()).pathname === "/api/posts/get_post_status") {
        statusRequests.push(request.postDataJSON());
      }
    });

    const latest = makeTimeline("Latest fixture");
    const following = makeTimeline("Following fixture");
    const reply = makePost(101, "Browser test reply");
    let replied = false;

    // Fulfill API calls in the browser so the reply cannot change the configured DB.
    await context.route(/\/api\//, async (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      switch (`${request.method()} ${path}`) {
        case "GET /api/users/find":
          return route.fulfill({ json: { user: author } });
        case "GET /api/posts/get_latest_post":
          return route.fulfill({ json: latest });
        case "GET /api/posts/get_following_post":
          return route.fulfill({ json: following });
        case "GET /api/posts/get_parent_post/1":
          return route.fulfill({ json: latest[0].post });
        case "POST /api/posts/reply/1":
          replied = true;
          return route.fulfill({ json: { type: "post", createdAt, post: reply } });
        case "POST /api/posts/get_post_status":
          return route.fulfill({
            json: {
              likes: [],
              reposts: [],
              statuses: latest.map(({ post }) => ({
                ...post,
                replies: post.id === 1 && replied ? [reply] : [],
              })),
            },
          });
        default:
          return route.fulfill({ status: 404, json: {} });
      }
    });

    await page.goto(baseUrl);
    await page.getByText("Latest fixture 1", { exact: true }).waitFor();
    await page.waitForLoadState("networkidle");
    statusRequests.length = 0;

    await page.getByRole("button", { name: "following-only" }).click();
    await page.getByText("Following fixture 1", { exact: true }).waitFor();
    await page.waitForLoadState("networkidle");
    const followingCalls = statusRequests.splice(0);
    const expectedPayload = { userId: author.id, postIds: latest.map(({ post }) => post.id) };
    assert.deepEqual(followingCalls, [expectedPayload]);

    await page.getByRole("button", { name: "all-users" }).click();
    await page.getByText("Latest fixture 1", { exact: true }).waitFor();
    await page.waitForLoadState("networkidle");

    const firstReplyButton = page.getByRole("button", { name: "replies", exact: true }).first();
    const count = firstReplyButton.getByTestId("reply-count");
    await count.filter({ hasText: /^0$/ }).waitFor();
    await firstReplyButton.click();
    const dialog = page.getByRole("dialog", { name: "リプライ" });
    await dialog.getByRole("textbox", { name: "reply-content" }).fill(reply.content);
    statusRequests.length = 0;
    await dialog.getByRole("button", { name: "post-reply" }).click();
    await dialog.waitFor({ state: "hidden" });
    await count.filter({ hasText: /^1$/ }).waitFor();
    await page.waitForLoadState("networkidle");
    assert.deepEqual(statusRequests, [expectedPayload]);
    assert.equal(replied, true);
    return { followingCalls: followingCalls.length, replyCalls: statusRequests.length, replyCount: "0 → 1" };
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const trials = [];
    for (let trial = 0; trial < 3; trial++) trials.push(await verify(browser));
    console.log(JSON.stringify({ baseUrl, trials }));
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
