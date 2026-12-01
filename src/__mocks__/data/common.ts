import type { PostDataType } from "../../types/PostDataType";

export interface FollowCountData {
  isFollowing: boolean;
  isFollowed: boolean;
  isOwnProfile: boolean;
  followingCount: number;
  followersCount: number;
}

export interface LikeReference {
  userId: number;
  postId: number;
}

export interface LikeRecord extends LikeReference {
  id: number;
}

export interface RepostRecord extends LikeRecord {
  createdAt: string;
}

export interface PostStatusReply {
  id: number;
  content: string;
  createdAt: string;
  authorId: number;
  parentId: number | null;
  mediaUrl: string | null;
}

export interface PostStatus {
  id: number;
  content: string;
  createdAt: string;
  authorId: number;
  parentId: number | null;
  mediaUrl: string | null;
  replies: PostStatusReply[];
  likes: LikeRecord[];
  reposts: RepostRecord[];
}

export interface PostStatusesData {
  likes: LikeRecord[];
  reposts: RepostRecord[];
  statuses: PostStatus[];
}

export interface LikeResponseData {
  isLiked: boolean;
  newLike: LikeReference;
}

export type TimelineData = PostDataType[];
export type RepostResponseData = Extract<PostDataType, { type: "repost" }> & {
  isReposted: boolean;
};
