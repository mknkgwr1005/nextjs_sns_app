import type {
  FollowCountData,
  LikeResponseData,
  PostStatusesData,
  RepostResponseData,
  TimelineData,
} from "./common";
import { dummyFollowerPost, dummyPost, dummyUser } from "./entities";

export const latestPosts: TimelineData = [
  {
    type: "post",
    createdAt: "2023-01-01T00:00:00.000Z",
    post: dummyPost,
  },
];

export const followingPosts: TimelineData = [
  {
    type: "post",
    createdAt: "2023-01-01T00:00:00.000Z",
    post: dummyFollowerPost,
  },
];

export const followCount: FollowCountData = {
  isFollowing: false,
  isFollowed: false,
  isOwnProfile: true,
  followingCount: 3,
  followersCount: 2,
};

export const likeResponse: LikeResponseData = {
  isLiked: true,
  newLike: {
    postId: 1,
    userId: 2,
  },
};

export const repostResponse: RepostResponseData = {
  type: "repost",
  createdAt: "2023-01-01T00:00:00.000Z",
  post: dummyPost,
  repostedBy: dummyUser,
  isReposted: true,
};

export const replyResponse = {
  type: "post" as const,
  createdAt: "2023-01-01T00:00:00.000Z",
  post: dummyPost,
};

export const postStatuses: PostStatusesData = {
  likes: [
    {
      id: 8,
      userId: 1,
      postId: 6,
    },
  ],
  reposts: [
    {
      id: 3,
      userId: 1,
      postId: 31,
      createdAt: "2025-06-26T05:42:57.242Z",
    },
  ],
  statuses: [
    {
      id: 1,
      content: "hello",
      createdAt: "2025-06-06T02:05:41.730Z",
      authorId: 1,
      parentId: null,
      mediaUrl: null,
      replies: [
        {
          id: 20,
          content: "こんちは",
          createdAt: "2025-06-19T05:37:35.068Z",
          authorId: 2,
          parentId: 1,
          mediaUrl: null,
        },
      ],
      likes: [
        {
          id: 16,
          userId: 2,
          postId: 1,
        },
      ],
      reposts: [],
    },
  ],
};
