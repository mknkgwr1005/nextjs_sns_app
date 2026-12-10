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
  const [posted, setPosted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  useEffect(() => {
    if (!isOpen || parentId == null) return;
    let active = true;
    const fetchParentPost = async () => {
      try {
        const res = await apiClient.get(
          `/posts/get_parent_post/${parentId}`,
          {},
        );
        if (active) setParentPost(res.data);
      } catch {
        if (active) setParentPost(undefined);
      }
    };
    void fetchParentPost();
    return () => {
      active = false;
    };
  }, [isOpen, parentId]);

  const handleSubmit = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    e.preventDefault();
    if (submitting || !postText.trim()) return;
    setSubmitting(true);
    setSubmitError(false);
    try {
      await apiClient
        .post(`/posts/reply/${parentId}`, {
          content: postText.trim(),
        })
        .then(() => {
          onClose();
        });
      setPostText("");
      setPosted(true);
      fetchLatestPost();
    } catch (error) {
      console.error(error);
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="リプライ"
        className="bg-white rounded shadow-lg md:w-[650px] w-11/12 max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white text-right border-b">
          <button
            aria-label="close-button"
            disabled={submitting}
            onClick={() => {
              setPosted(false);
              setSubmitError(false);
              setParentPost(undefined);
              onClose();
            }}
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

          {posted ? null : ( // <p role="status">リプライを投稿しました。</p>
            <div className="bg-white shadow-md rounded mb-4">
              {submitError && (
                <p role="alert">リプライを投稿できませんでした。</p>
              )}
              <form>
                {parentPost?.author.accountId && (
                  <p
                    id="reply-recipient"
                    className="mb-2 break-all text-sm text-gray-500"
                  >
                    返信先 @{parentPost.author.accountId}
                  </p>
                )}
                <textarea
                  aria-label="reply-content"
                  aria-describedby={
                    parentPost?.author.accountId ? "reply-recipient" : undefined
                  }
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
                  disabled={submitting || !postText.trim()}
                  className="buttonBase buttonPrimary"
                  onClick={handleSubmit}
                >
                  リプライ
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CommentModal;
