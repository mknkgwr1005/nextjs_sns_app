"use client";

import Home from "@/components/Home";
import Loader from "@/components/Loader";
import ReplyIcon from "@/components/icons/ReplyIcon";
import RepostIcon from "@/components/icons/RepostIcon";
import { HeartIcon } from "@heroicons/react/24/solid";
import { useAuth } from "@/context/auth";
import apiClient from "@/lib/apiClient";
import { useEffect, useState } from "react";

type Notification = {
  id: number;
  type: "LIKE" | "REPOST" | "REPLY";
  createdAt: string;
  actor: { username: string };
  post: { content: string };
};

type NotificationState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; notifications: Notification[] };

const notificationTypes = {
  LIKE: {
    message: "があなたの投稿にいいねしました",
    icon: (
      <HeartIcon
        data-testid="notification-like-icon"
        className="size-5 text-[var(--color-like)]"
      />
    ),
  },
  REPOST: {
    message: "があなたの投稿をリポストしました",
    icon: (
      <RepostIcon
        dataTestid="notification-repost-icon"
        className="size-5 text-green-600"
      />
    ),
  },
  REPLY: {
    message: "があなたの投稿に返信しました",
    icon: <ReplyIcon className="size-5 text-[var(--color-text-muted)]" />,
  },
};

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function NotificationsPage() {
  const { user, authLoading } = useAuth();

  if (authLoading) return <Loader />;
  if (!user) return <Home />;

  return <NotificationList key={user.id} />;
}

function NotificationList() {
  const [state, setState] = useState<NotificationState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiClient
      .post<Notification[]>("/posts/get_notification", undefined, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setState({ status: "loaded", notifications: data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: "error" });
        }
      });

    return () => controller.abort();
  }, [attempt]);

  return (
    <section
      aria-labelledby="notifications-title"
      className="px-4 py-5 md:px-6"
    >
      <h1 id="notifications-title" className="mb-4 text-xl font-bold">
        通知
      </h1>
      {state.status === "loading" && <Loader />}
      {state.status === "error" && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p role="alert">通知を取得できませんでした。</p>
          <button
            type="button"
            className="mt-2 text-sm font-medium underline"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((current) => current + 1);
            }}
          >
            再読み込み
          </button>
        </div>
      )}
      {state.status === "loaded" &&
        (state.notifications.length === 0 ? (
          <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text-muted)]">
            通知はありません。
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
            {state.notifications.map((notification) => {
              const { icon, message } = notificationTypes[notification.type];

              return (
                <li
                  key={notification.id}
                  className="flex items-start gap-3 p-4"
                >
                  <span aria-hidden="true" className="mt-0.5 shrink-0">
                    {icon}
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm">
                      <strong>{notification.actor.username}</strong>
                      {message}
                    </p>
                    {notification.post.content && (
                      <p className="mt-1 line-clamp-2 break-words text-sm text-[var(--color-text-muted)]">
                        {notification.post.content}
                      </p>
                    )}
                    <time
                      dateTime={notification.createdAt}
                      className="mt-2 block text-xs text-[var(--color-text-muted)]"
                    >
                      {dateFormatter.format(new Date(notification.createdAt))}
                    </time>
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
    </section>
  );
}
