"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import CommentModal from "./Modals/CommentModal";
import apiClient from "../lib/apiClient";
import { HeartIcon as HeartOutlineIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import CommentIcon from "@/components//icons/CommentIcon";
import RepostIcon from "./icons/RepostIcon";
import TrashIcon from "./icons/TrashIcon";
import type { PostStatusesData } from "../types/PostStatusesData";

type Props = {
  postId: number;
  loginUserId: number;
  fetchLatestPost: () => void;
  postIds: number[];
  postStatuses: PostStatusesData;
  authorId: number;
  content: string;
};

export const PostFooter = ({
  postId,
  loginUserId,
  fetchLatestPost,
  postIds,
  postStatuses,
  authorId,
  content,
}: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isReposted, setIsReposted] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [replyCount, setReplyCount] = useState(0);
  const [repostCount, setRepostCount] = useState(0);

  const handleDelete = async () => {
    try {
      await apiClient
        .delete("/posts/delete_post", {
          params: {
            postId: postId,
            authorId: authorId,
            content: content,
          },
        })
        .then(() => {
          fetchLatestPost();
        });
    } catch (error) {
      window.alert(error);
    }
  };

  useEffect(() => {
    if (!postStatuses.statuses || !postStatuses.likes || !postStatuses.reposts)
      return;
    const getPostStatus = async () => {
      // ポストのステータス（いいね、リポスト、コメントの数）
      const statuses = postStatuses.statuses;
      // すでにいいねされているポスト
      const likes = postStatuses.likes;
      // すでにリポストされているポスト
      const reposts = postStatuses.reposts;

      // 現在のポストIDに絞って値を取得する
      const status = statuses.find((s: any) => s.id === postId);
      const isLiked = likes.some((like: any) => like.postId === postId);
      const isReposted = reposts.some((rp: any) => rp.postId === postId);
      const likesCount = status?.likes.length ?? 0;
      const repliesCount = status?.replies.length ?? 0;
      const repostsCount = status?.reposts.length ?? 0;

      return { isLiked, isReposted, likesCount, repliesCount, repostsCount };
    };
    getPostStatus().then(
      ({ isLiked, isReposted, likesCount, repliesCount, repostsCount }) => {
        setIsLiked(isLiked);
        setIsReposted(isReposted);
        setLikeCount(likesCount);
        setReplyCount(repliesCount);
        setRepostCount(repostsCount);
      },
    );
  }, [postId, postStatuses]);

  const handleAddLike = async () => {
    try {
      const res = await apiClient.post("/posts/add_like", {
        postId: postId,
        userId: loginUserId,
      });
      const newIsLiked = res.data.isLiked;
      setIsLiked(newIsLiked);
      setLikeCount((prev) => prev + (newIsLiked ? 1 : -1));
    } catch (e) {
      // ロールバック: 今回は失敗したので前の状態に戻す
      setIsLiked((prev) => !prev);
      setLikeCount((prev) => prev + (isLiked ? 1 : -1));
    }
  };

  const handleRepost = async () => {
    try {
      const res = await apiClient.post("/posts/add_repost", {
        postId: postId,
        userId: loginUserId,
      });
      const newReposted = res.data.isReposted;
      setIsReposted(newReposted);
      setRepostCount((prev) => prev + (newReposted ? 1 : -1));
    } catch (e) {
      setIsReposted(false);
      setRepostCount((prev) => prev - 1);
    }
  };

  const LikeIcon = isLiked ? HeartSolidIcon : HeartOutlineIcon;

  return (
    <>
      <div>
        <footer className="mt-[10px] flex justify-around gap-8">
          <button
            id="replies"
            aria-label="replies"
            className="buttonBase"
            onClick={() => setIsModalOpen(true)}
          >
            <div className="flex gap-3">
              <CommentIcon className="size-5 text-gray-500 hover:text-gray-700" />
              <div data-testid="reply-count" className="text-muted">
                {replyCount}
              </div>
            </div>
          </button>
          <button
            id="repost"
            aria-label="repost"
            className="buttonBase"
            onClick={handleRepost}
          >
            <div className="flex gap-3">
              <RepostIcon
                dataTestid="repost-icon"
                className={
                  isReposted
                    ? "size-5 text-green-400"
                    : "size-5 text-gray-500 hover:text-gray-700"
                }
              />
              <div data-testid="repost-count" className="text-muted">
                {repostCount}
              </div>
            </div>
          </button>
          <button
            id="like"
            aria-label="like"
            aria-pressed={isLiked}
            className="buttonBase"
            onClick={handleAddLike}
          >
            <div className="flex gap-3">
              <LikeIcon
                data-testid="like-icon"
                className={
                  isLiked
                    ? "size-5 text-[var(--color-like)]"
                    : "size-5 text-gray-500 hover:text-gray-700"
                }
              />
              <div data-testid="like-count" className="text-muted">
                {likeCount}
              </div>
            </div>
          </button>
          {loginUserId === authorId && (
            <button
              id="delete"
              aria-label="delete"
              onClick={handleDelete}
              className="buttonBase buttonDangerIcon"
            >
              <div className="flex">
                <TrashIcon className="size-5" />
              </div>
            </button>
          )}
        </footer>
      </div>
      <CommentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        parentId={postId}
        fetchLatestPost={fetchLatestPost}
        loginUserId={loginUserId}
        postStatuses={postStatuses}
        postIds={postIds}
      />
    </>
  );
};

export default PostFooter;
