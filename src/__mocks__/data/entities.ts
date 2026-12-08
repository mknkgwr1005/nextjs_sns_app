import { Follow } from "../../types/Follow";
import { Like } from "../../types/Like";
import { Post } from "../../types/Post";
import { Profile } from "../../types/Profile";
import { User } from "../../types/User";

export const dummyFollows: Follow[] = [];
export const dummyLikes: Like[] = [];
export const dummyPosts: Post[] = [];

export const dummyUser = new User(
  1,
  "Taro",
  "test@example.com",
  "password",
  [],
  null,
  [],
  [],
  [],
  "taro",
);

export const dummyFollower = new User(
  1,
  "Hanako",
  "hanako@example.com",
  "password",
  [],
  null,
  [],
  [],
  [],
  "hanako",
);

export const dummyProfile = new Profile(
  1,
  "Hello",
  "/racoon.png",
  1,
  dummyUser,
);

dummyUser.profile = dummyProfile;
dummyFollower.profile = dummyProfile;

export const dummyPost = new Post(
  1,
  "Hello world",
  "2023-01-01T00:00:00.000Z",
  1,
  dummyUser,
  [],
  [],
);

export const dummyFollowerPost = new Post(
  1,
  "I am your follower.",
  "2023-01-01T00:00:00.000Z",
  1,
  dummyUser,
  [],
  [],
);
