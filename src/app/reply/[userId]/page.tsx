"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  parent: { content: string; mediaUrl?: string | null } | null;
};

function ReplyList({ userId, accountId }: { userId: string; accountId?: string }) {
  const [replies, setReplies] = useState<Reply[]>();
  const [hasError, setHasError] = useState(false);
  const [parentPost, setParentPost] = useState<Reply["parent"]>(null);
  const parentDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (parentPost) parentDialog.current?.showModal();
  }, [parentPost]);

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
    <>
      <ul className="space-y-3">
        {replies.map(({ id, author, authorId, content, createdAt, parent }) => (
          <li key={id} className="rounded-lg bg-white px-[40px] py-[20px] shadow-sm">
            <Link
              href={`/profile/${authorId}`}
              className="flex gap-3 rounded hover:bg-gray-50 focus-visible:outline focus-visible:outline-2"
            >
              <ProfileIcon
                profileImageUrl={author.profile?.profileImageUrl}
                dataTestid="reply-author-image"
                size={40}
                className="h-10 w-10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{author.username}</p>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  {author.accountId && (
                    <span className="break-all text-sm text-gray-600">
                      @{author.accountId}
                    </span>
                  )}
                  <time dateTime={createdAt} className="text-xs text-gray-600">
                    {new Date(createdAt).toLocaleString("ja-JP")}
                  </time>
                </div>
              </div>
            </Link>
            {accountId && (
              <p className="mt-2 break-all text-sm text-gray-600">
                @{accountId}
              </p>
            )}
            {parent ? (
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`返信先の投稿を表示: ${content}`}
                onClick={() => setParentPost(parent)}
                className="mt-2 block w-full whitespace-pre-wrap break-words rounded text-left hover:bg-gray-50 focus-visible:outline focus-visible:outline-2"
              >
                {content}
              </button>
            ) : (
              <p className="mt-2 whitespace-pre-wrap break-words">{content}</p>
            )}
          </li>
        ))}
      </ul>
      <dialog
        ref={parentDialog}
        aria-labelledby="reply-parent-title"
        onClose={() => setParentPost(null)}
        className="m-auto max-h-[90vh] w-11/12 max-w-xl rounded-lg p-5 backdrop:bg-black/50"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="reply-parent-title" className="font-semibold">返信先の投稿</h2>
          <form method="dialog">
            <button type="submit" className="buttonBase buttonSecondary">閉じる</button>
          </form>
        </div>
        <p className="whitespace-pre-wrap break-words">{parentPost?.content}</p>
        {parentPost?.mediaUrl && (
          <img src={parentPost.mediaUrl} alt="返信先の添付メディア" className="mt-3 max-w-full rounded" />
        )}
      </dialog>
    </>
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
        <ReplyList key={userId} userId={userId} accountId={user?.accountId} />
      ) : (
        <p role="alert">一覧の取得に失敗しました。</p>
      )}
    </section>
  );
}
