"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Home from "@/components/Home";
import ProfileIcon from "@/components/icons/ProfileIcon";
import { useAuth } from "@/context/auth";
import apiClient from "@/lib/apiClient";

type Reply = {
  id: number;
  content: string;
  createdAt: string;
  authorId: number;
  author: {
    username: string;
    accountId: string;
    profile: { profileImageUrl: string | null } | null;
  };
  parent: { content: string } | null;
};

function ReplyList({ userId }: { userId: string }) {
  const [replies, setReplies] = useState<Reply[]>();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .get<Reply[]>(`/posts/reply/${userId}`, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setReplies(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [userId]);

  if (hasError) return <p role="alert">一覧の取得に失敗しました。</p>;
  if (!replies) return <p role="status">読み込み中...</p>;
  if (replies.length === 0) {
    return <p role="status">リプライが見つかりませんでした。</p>;
  }

  return (
    <ul className="space-y-3">
      {replies.map(({ id, author, authorId, content, createdAt, parent }) => (
        <li key={id}>
          <Link
            href={`/profile/${authorId}`}
            className="flex gap-3 rounded-lg bg-white p-4 shadow-sm hover:bg-gray-50 focus-visible:outline focus-visible:outline-2"
          >
            <ProfileIcon
              profileImageUrl={author.profile?.profileImageUrl}
              dataTestid="reply-author-image"
              size={40}
              className="h-10 w-10 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold">{author.username}</span>
                {author.accountId && (
                  <span className="break-all text-sm text-gray-600">
                    @{author.accountId}
                  </span>
                )}
                <span className="text-xs text-gray-600">ID: {authorId}</span>
                <time dateTime={createdAt} className="text-xs text-gray-600">
                  {new Date(createdAt).toLocaleString("ja-JP")}
                </time>
              </div>
              {parent?.content && (
                <p className="mt-2 truncate text-sm text-gray-600">
                  返信先の投稿 {parent.content}
                </p>
              )}
              <p className="mt-2 whitespace-pre-wrap break-words">{content}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function RepliesPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user, authLoading } = useAuth();

  if (!authLoading && !user) return <Home />;

  return (
    <section className="mx-auto max-w-xl px-4 py-6">
      <h1 className="mb-4 text-xl font-semibold">リプライ一覧</h1>
      {authLoading ? (
        <p role="status">読み込み中...</p>
      ) : userId === String(user?.id) ? (
        <>
          <p className="mb-4 text-sm text-gray-600">ログインユーザー ID: {userId}</p>
          <ReplyList key={userId} userId={userId} />
        </>
      ) : (
        <p role="alert">一覧の取得に失敗しました。</p>
      )}
    </section>
  );
}
