"use client";

import Home from "@/components/Home";
import Loader from "@/components/Loader";
import { useAuth } from "@/context/auth";
import apiClient from "@/lib/apiClient";
import { fetchLatestPosts } from "@/lib/latestPosts";
import StarSolidIcon from "@/components/icons/StarSolidIcon";
import RepostIcon from "@/components/icons/RepostIcon";
import type { PostDataType } from "@/types/PostDataType";
import type { PostStatusesData } from "@/types/PostStatusesData";
import { useCallback, useEffect, useState } from "react";

const postLength = 10;
const emptyStatuses: PostStatusesData = {
  statuses: [],
  likes: [],
  reposts: [],
};

export default function NotificationsPage() {
  const { user, authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [latestPosts, setLatestPosts] = useState<PostDataType[]>([]);
  const [postStatuses, setPostStatuses] =
    useState<PostStatusesData>(emptyStatuses);

  const fetchNotificationData = useCallback(async () => {
    setLoading(true);

    if (!user) {
      setLatestPosts([]);
      setPostStatuses(emptyStatuses);
      setLoading(false);
      return;
    }

    try {
      const posts = await fetchLatestPosts({ postLength, showAllUsers: true });
      setLatestPosts(posts);

      const postIds = posts.map((postData) => postData.post.id);
      if (postIds.length === 0) {
        setPostStatuses(emptyStatuses);
        return;
      }

      const { data: statuses } = await apiClient.post<PostStatusesData>(
        "/posts/get_post_status",
        {
          postIds,
          userId: user.id,
        },
      );
      setPostStatuses(statuses); //array
    } catch (error) {
      console.error(error);
      setLatestPosts([]);
      setPostStatuses(emptyStatuses);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    void fetchNotificationData();
  }, [authLoading, fetchNotificationData]);

  if (authLoading || loading) {
    return <Loader />;
  }

  if (!user) {
    return <Home />;
  }

  return (
    <section
      aria-labelledby="notifications-title"
      className="px-4 py-5 md:px-6"
    >
      <h1 id="notifications-title" className="mb-4 text-xl font-bold">
        通知
      </h1>
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        {latestPosts.length > 0 && postStatuses.statuses.length > 0 ? (
          <>
            {postStatuses.statuses.map((item: any) =>
              item.authorId === user.id &&
              (item.likes.length > 0 || item.reposts.length > 0) ? (
                <div
                  key={item.id}
                  className="border-b border-[var(--color-border)] py-2"
                >
                  <p className="text-[8px] text-[var(--color-text-muted)]">
                    {item.content}
                  </p>
                  <p className="mt-1 flex items-center gap-1">
                    {item.likes.length > 0 ? (
                      <>
                        <StarSolidIcon
                          dataTestid="notification-like-icon"
                          className="size-3 text-[var(--color-like)]"
                        />
                        <span>いいねが{item.likes.length}つつきました</span>
                      </>
                    ) : null}

                    {item.reposts.length > 0 ? (
                      <>
                        <RepostIcon
                          dataTestid="notification-repost-icon"
                          className="size-3 text-green-400"
                        />
                        <span>RTが{item.reposts.length}つつきました</span>
                      </>
                    ) : null}
                  </p>
                </div>
              ) : null,
            )}
          </>
        ) : (
          <p>投稿がありません</p>
        )}
      </div>
    </section>
  );
}
