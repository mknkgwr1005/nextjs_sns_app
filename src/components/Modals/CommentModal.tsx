"use client";
import React, { useEffect, useState } from "react";
import apiClient from "../../lib/apiClient";
import { Post as PostType } from "../../types/Post";
import Post from "../Post";
import type { PostStatusesData } from "../../types/PostStatusesData"; // Adjust the path as needed

type Props = {
  isOpen: boolean;
  onClose: () => void;
  parentId: number;
  loginUserId: number;
  fetchLatestPost: () => void;
  postIds: number[];
  postStatuses: PostStatusesData;
};

export const CommentModal = ({
  isOpen,
  onClose,
  parentId,
  loginUserId,
  fetchLatestPost,
  postIds,
  postStatuses,
}: Props) => {
  const [postText, setPostText] = useState<string>("");
  const [parentPost, setParentPost] = useState<PostType>();

  useEffect(() => {
    if (!isOpen || parentId == null) return;
    const fetchParentPost = async () => {
      const res = await apiClient.get(`/posts/get_parent_post/${parentId}`, {});
      setParentPost(res.data);
    };
    fetchParentPost();
  }, [isOpen, parentId]);

  const handleSubmit = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    e.preventDefault();
    try {
      const res = await apiClient.post(`/posts/reply/${parentId}`, {
        content: postText,
      });
      return res;
    } catch (error) {
      console.error(error);
    } finally {
      fetchLatestPost();
      onClose();
    }
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded shadow-lg md:w-[650px] w-11/12 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white text-right border-b">
          <button
            aria-label="close-button"
            onClick={onClose}
            className="buttonBase buttonSecondary"
          >
            ×
          </button>
        </div>

        <main className="p-6">
          {parentPost && (
            <Post
              postData={{
                type: "post",
                createdAt: parentPost.createdAt,
                post: parentPost,
              }}
              key={parentPost.id}
              loginUserId={loginUserId}
              fetchLatestPost={fetchLatestPost}
              postIds={postIds} // Pass appropriate postIds if available
              postStatuses={postStatuses} // Pass appropriate postStatuses if available
            />
          )}

          <div className="bg-white shadow-md rounded mb-4">
            <form>
              {parentPost?.author.accountId && (
                <p id="reply-recipient" className="mb-2 break-all text-sm text-gray-500">
                  返信先 @{parentPost.author.accountId}
                </p>
              )}
              <textarea
                aria-label="reply-content"
                aria-describedby={parentPost?.author.accountId ? "reply-recipient" : undefined}
                className="w-full h-24 p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                placeholder="What's on your mind?"
                value={postText}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setPostText(e.target.value);
                }}
              ></textarea>
            </form>
            <div className="flex justify-end w-full">
              <button
                aria-label="post-reply"
                type="submit"
                className="buttonBase buttonPrimary"
                onClick={handleSubmit}
              >
                リプライ
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CommentModal;
