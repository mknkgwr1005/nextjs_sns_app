import { Post } from "../types/Post";
import {
  dummyFollower,
  dummyFollowerPost,
  dummyFollows,
  dummyLikes,
  dummyPost,
  dummyPosts,
  dummyProfile,
  dummyUser,
} from "./data/entities";
import {
  followCount,
  followingPosts,
  latestPosts,
  likeResponse,
  postStatuses,
  repostResponse,
  replyResponse,
} from "./data/apiResponses";

export {
  dummyFollower,
  dummyFollowerPost,
  dummyFollows,
  dummyLikes,
  dummyPost,
  dummyPosts,
  dummyProfile,
  dummyUser,
};

const dummyParentId = 1;

// mockApiClientの作成
const mockApiClient = {
  get: jest.fn((url: string, body?: any) => {
    if (url === "/posts/get_latest_post") {
      return Promise.resolve({
        data: latestPosts,
      });
    } else if (url === `/posts/get_parent_post/${dummyParentId}`) {
      return Promise.resolve({
        data: dummyPost,
      });
    } else if (url === "/posts/get_following_post") {
      return Promise.resolve({
        data: followingPosts,
      });
    } else if (url === "/users/follow_count") {
      return Promise.resolve({
        data: followCount,
      });
    }
    return Promise.resolve({ data: [] }); // その他エンドポイントは空データ
  }),
  post: jest.fn((url: string, body?: any) => {
    if (url === "/auth/register") {
      const { username, email, password } = body || {};
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const passwordPattern = /^[\w]{8,}$/;

      if (!username || !email || !password) {
        return Promise.reject({
          response: {
            data: {
              error: "Invalid Value",
            },
          },
        });
      }
      if (!email.match(emailPattern)) {
        return Promise.reject({
          response: {
            data: {
              error: "Invalid email address",
            },
          },
        });
      }
      if (!password.match(passwordPattern)) {
        return Promise.reject({
          response: {
            data: {
              error: "Invalid password",
            },
          },
        });
      }
      return Promise.resolve({
        data: {
          user: dummyUser,
        },
      });
    } else if (url === "/posts/add_like") {
      return Promise.resolve({
        data: likeResponse,
      });
    } else if (url === "/posts/add_repost") {
      return Promise.resolve({
        data: repostResponse,
      });
    } else if (url === `/posts/reply/${dummyParentId}`) {
      return Promise.resolve({
        data: replyResponse,
      });
    } else if (url === "/auth/login") {
      const { identifier, email, password } = body || {};
      if ((identifier ?? email) === "fail@example.com" && password === "failpass") {
        return new Promise((_, reject) => {
          setTimeout(() => {
            // 意図的に遅延させないと、ローディングが表示されない
            reject({
              response: {
                status: 401,
                data: {
                  error: "your email address or password is not registered",
                },
              },
            });
          }, 100);
        });
      } else {
        const token = "12345678ADHRWEWOSAAA";
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              data: {
                token: token,
                dummyUser: dummyUser,
              },
            });
          }, 100);
        });
      }
    } else if (url === "/posts/post") {
      const { content, mediaUrl } = body;

      if (!content) {
        return Promise.reject({
          message: "投稿内容がありません。",
        });
      }

      const newPost = new Post(
        1,
        content,
        "2023-01-01T00:00:00.000Z",
        1,
        dummyUser,
        [],
        [],
        0,
        undefined,
        mediaUrl,
      );

      return Promise.resolve({
        data: {
          type: "post",
          createdAt: "2023-01-01T00:00:00.000Z",
          post: newPost,
        },
      });
    } else if (url === "/posts/get_post_status") {
      return Promise.resolve({
        data: postStatuses,
      });
    }

    return Promise.resolve({ data: [] }); // その他エンドポイントは空データ
  }),
  put: jest.fn((url: any, body: any) => {
    if (url === "/users/profile/edit") {
      const { bio, username, profileImageUrl } = body;
      return Promise.resolve({
        data: {
          username: username,
          profile: {
            update: {
              bio: bio,
              profileImageUrl: profileImageUrl,
            },
          },
        },
      });
    }
  }),
};

export default mockApiClient;
