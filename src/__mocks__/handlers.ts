import { http, HttpResponse } from "msw";
import type { Post } from "../types/Post";
import type { Profile } from "../types/Profile";
import type { User } from "../types/User";
import {
  followCount,
  followingPosts,
  latestPosts,
  likeResponse,
  postStatuses,
  replyResponse,
} from "./data/apiResponses";
import {
  dummyFollower,
  dummyFollowerPost,
  dummyPost,
  dummyProfile,
  dummyUser,
} from "./data/entities";

const fixedTimestamp = "2023-01-01T00:00:00.000Z";
const accessToken = "12345678ADHRWEWOSAAA";
const likedPosts = new Set<string>();
const repostedPosts = new Set<string>();

type SerializedProfile = {
  id: number;
  bio: string | null;
  profileImageUrl: string | null;
  userId: number;
  user?: SerializedUser;
};

type SerializedUser = {
  id: number;
  username: string;
  accountId?: string;
  email: string;
  profile?: SerializedProfile;
};

type SerializedPost = {
  id: number;
  content: string;
  createdAt: string;
  authorId: number;
  parentId: number | null;
  mediaUrl: string | null;
  author: SerializedUser;
  replies: SerializedPost[];
  likes: { id: number; userId: number; postId: number }[];
  reposts: {
    id: number;
    userId: number;
    postId: number;
    createdAt: string;
  }[];
  _count: { replies: number; likes: number; reposts: number };
};

const serializeUser = (
  user: User,
  includeProfile = true,
): SerializedUser => ({
  id: user.id,
  username: user.username,
  accountId: user.accountId,
  email: user.email,
  ...(includeProfile && user.profile
    ? { profile: serializeProfile(user.profile, false) }
    : {}),
});

const serializeProfile = (
  profile: Profile,
  includeUser = true,
): SerializedProfile => ({
  id: profile.id,
  bio: profile.bio,
  profileImageUrl: profile.profileImageUrl,
  userId: profile.userId,
  ...(includeUser ? { user: serializeUser(profile.user) } : {}),
});

const serializePost = (post: Post): SerializedPost => {
  const replies: SerializedPost[] = post.replies.map(serializePost);
  const likes = post.likes.map((like) => ({
    id: like.id,
    userId: like.userId,
    postId: like.postId,
  }));
  const reposts = (post.reposts ?? []).map((repost) => ({
    id: repost.id,
    userId: repost.authorId,
    postId: post.id,
    createdAt: repost.createdAt,
  }));

  return {
    id: post.id,
    content: post.content,
    createdAt: post.createdAt,
    authorId: post.authorId,
    parentId: post.parentId ?? null,
    mediaUrl: post.mediaUrl ?? null,
    author: serializeUser(post.author),
    replies,
    likes,
    reposts,
    _count: {
      replies: replies.length,
      likes: likes.length,
      reposts: reposts.length,
    },
  };
};

const serializeTimeline = (items: typeof latestPosts) =>
  items.map((item) =>
    item.type === "repost"
      ? {
          type: item.type,
          createdAt: item.createdAt,
          post: serializePost(item.post),
          repostedBy: serializeUser(item.repostedBy),
        }
      : {
          type: item.type,
          createdAt: item.createdAt,
          post: serializePost(item.post),
        },
  );

const timeline = serializeTimeline(latestPosts);
const followingTimeline = serializeTimeline(followingPosts);

export const handlers = [
  http.post("*/api/auth/register", async ({ request }) => {
    const body = (await request.json()) as {
      username?: string;
      accountId?: string;
      email?: string;
      password?: string;
    };
    const { username, accountId, email, password } = body;

    if (!username || !accountId || !email || !password) {
      return HttpResponse.json({ error: "Invalid Value" }, { status: 401 });
    }
    if (!/^[a-zA-Z0-9_-]{3,32}$/.test(accountId)) {
      return HttpResponse.json({ error: "Invalid account ID" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return HttpResponse.json(
        { error: "Invalid email address" },
        { status: 401 },
      );
    }
    if (!/^[\w]{8,}$/.test(password)) {
      return HttpResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    return HttpResponse.json({
      user: { ...serializeUser(dummyUser), accountId: accountId.toLowerCase() },
    });
  }),

  http.post("*/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as {
      identifier?: string;
      email?: string;
      password?: string;
    };
    if ((body.identifier ?? body.email) === "fail@example.com" && body.password === "failpass") {
      return HttpResponse.json(
        { error: "your email address or password is not registered" },
        { status: 401 },
      );
    }
    return HttpResponse.json({ token: accessToken });
  }),

  http.get("*/api/users/find", () =>
    HttpResponse.json({
      user: {
        id: dummyUser.id,
        email: dummyUser.email,
        username: dummyUser.username,
        accountId: dummyUser.accountId,
      },
    }),
  ),

  http.get("*/api/users/profile/:userId", ({ params }) => {
    if (Number(params.userId) !== dummyProfile.userId) {
      return HttpResponse.json(
        { message: "プロフィールが見つかりませんでした。" },
        { status: 404 },
      );
    }
    return HttpResponse.json(serializeProfile(dummyProfile));
  }),

  http.get("*/api/users/follow_count/:userId", () =>
    HttpResponse.json(followCount),
  ),

  http.get("*/api/users/is-following/:followerId/:followingId", () =>
    HttpResponse.json({ isFollowing: false }),
  ),

  http.post("*/api/users/follow", () =>
    HttpResponse.json({ message: "フォローしました。" }),
  ),

  http.post("*/api/users/unfollow", () =>
    HttpResponse.json({ message: "フォロー解除しました。" }),
  ),

  http.put("*/api/users/profile/edit", async ({ request }) => {
    const body = (await request.json()) as {
      bio: string | null;
      username: string;
      profileImageUrl: string | null;
    };
    return HttpResponse.json({
      username: body.username,
      profile: {
        update: {
          bio: body.bio,
          profileImageUrl: body.profileImageUrl,
        },
      },
    });
  }),

  http.get("*/api/posts/get_latest_post", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const postLength = Number(params.get("postLength"));
    const searchWord = params.get("searchWord")?.replace(/　/g, " ").trim();
    const posts = searchWord
      ? timeline.filter(({ type, post }) => type === "post" && post.content.includes(searchWord))
      : timeline;
    return HttpResponse.json(
      Number.isFinite(postLength) && postLength > 0
        ? posts.slice(0, postLength)
        : posts,
    );
  }),

  http.get("*/api/posts/get_following_post", ({ request }) => {
    const postLength = Number(
      new URL(request.url).searchParams.get("postLength"),
    );
    return HttpResponse.json(
      Number.isFinite(postLength) && postLength > 0
        ? followingTimeline.slice(0, postLength)
        : followingTimeline,
    );
  }),

  http.get("*/api/posts/get_parent_post/:parentId", ({ params }) => {
    const post = Number(params.parentId) === dummyPost.id ? dummyPost : null;
    if (!post) {
      return HttpResponse.json(null, { status: 404 });
    }
    return HttpResponse.json({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      authorId: post.authorId,
      mediaUrl: post.mediaUrl ?? null,
      author: {
        id: post.author.id,
        username: post.author.username,
        accountId: post.author.accountId,
        profile: {
          profileImageUrl: post.author.profile?.profileImageUrl ?? null,
        },
      },
    });
  }),

  http.post("*/api/posts/post", async ({ request }) => {
    const body = (await request.json()) as {
      content?: string;
      mediaUrl?: string | null;
    };
    if (!body.content) {
      return HttpResponse.json(
        { message: "投稿内容がありません" },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        type: "post",
        createdAt: fixedTimestamp,
        post: {
          ...serializePost(dummyPost),
          id: 2,
          content: body.content,
          mediaUrl: body.mediaUrl ?? null,
        },
      },
      { status: 201 },
    );
  }),

  http.get("*/api/posts/reply/:userId", ({ params, request }) => {
    if (request.headers.get("authorization") !== `Bearer ${accessToken}`) {
      return HttpResponse.json({ message: "権限がありません。" }, { status: 401 });
    }
    if (params.userId !== String(dummyUser.id)) {
      return HttpResponse.json({ message: "この一覧を取得する権限がありません。" }, { status: 403 });
    }

    return HttpResponse.json([
      {
        id: 20,
        content: "こんにちは！",
        createdAt: fixedTimestamp,
        authorId: 2,
        author: {
          username: dummyFollower.username,
          accountId: dummyFollower.accountId,
          profile: { profileImageUrl: dummyFollower.profile?.profileImageUrl },
        },
        parent: { content: dummyPost.content, mediaUrl: dummyPost.mediaUrl ?? null },
      },
    ]);
  }),

  http.post("*/api/posts/reply/:parentId", async ({ params, request }) => {
    const body = (await request.json()) as { content?: string };
    if (!body.content) {
      return HttpResponse.json(
        { message: "投稿内容がありません" },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        ...replyResponse,
        post: {
          ...serializePost(dummyFollowerPost),
          content: body.content,
          parentId: Number(params.parentId),
        },
      },
      { status: 201 },
    );
  }),

  http.post("*/api/posts/add_like", async ({ request }) => {
    const body = (await request.json()) as {
      postId: number;
      userId: number;
    };
    const key = `${body.userId}:${body.postId}`;
    if (likedPosts.has(key)) {
      likedPosts.delete(key);
      return HttpResponse.json({
        message: "いいね解除しました",
        isLiked: false,
      });
    }

    likedPosts.add(key);
    return HttpResponse.json({
      ...likeResponse,
      newLike: {
        postId: body.postId,
        userId: body.userId,
      },
    });
  }),

  http.post("*/api/posts/add_repost", async ({ request }) => {
    const body = (await request.json()) as {
      postId: number;
      userId: number;
    };
    const key = `${body.userId}:${body.postId}`;
    if (repostedPosts.has(key)) {
      repostedPosts.delete(key);
      return HttpResponse.json(
        { message: "リポストを解除しました", isReposted: false },
        { status: 409 },
      );
    }

    repostedPosts.add(key);
    return HttpResponse.json({
      type: "repost",
      createdAt: fixedTimestamp,
      post: {
        ...serializePost(dummyPost),
        id: body.postId,
      },
      repostedBy: serializeUser(dummyUser),
      isReposted: true,
    });
  }),

  http.post("*/api/posts/get_post_status", () =>
    HttpResponse.json(postStatuses),
  ),

  http.get("*/api/posts/:userId", ({ params }) =>
    Number(params.userId) === dummyUser.id
      ? HttpResponse.json([serializePost(dummyPost)])
      : HttpResponse.json([]),
  ),

  http.delete("*/api/posts/delete_post", () =>
    HttpResponse.json(serializePost(dummyPost), { status: 201 }),
  ),
];
