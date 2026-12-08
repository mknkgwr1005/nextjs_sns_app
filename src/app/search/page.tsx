"use client";

import Home from "@/components/Home";
import Loader from "@/components/Loader";
import Post from "@/components/Post";
import { useAuth } from "@/context/auth";
import apiClient from "@/lib/apiClient";
import { POST_CREATED_EVENT } from "@/lib/createPost";
import type { PostDataType } from "@/types/PostDataType";
import type { PostStatusesData } from "@/types/PostStatusesData";
import { useCallback, useEffect, useState, type FormEvent } from "react";

const pageSize = 10;
const emptyStatuses: PostStatusesData = { statuses: [], likes: [], reposts: [] };

type SearchRequest = { searchWord: string; postLength: number };
type SearchResult = {
  request: SearchRequest;
  userId: number;
  posts: PostDataType[];
  postIds: number[];
  statuses: PostStatusesData;
  error?: string;
};

export default function SearchPage() {
  const { user, authLoading } = useAuth();
  const userId = user?.id;
  const [input, setInput] = useState("");
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  const refresh = useCallback(() => {
    setRequest((current) => current && { ...current });
  }, []);

  useEffect(() => {
    window.addEventListener(POST_CREATED_EVENT, refresh);
    return () => window.removeEventListener(POST_CREATED_EVENT, refresh);
  }, [refresh]);

  useEffect(() => {
    if (authLoading || userId === undefined || !request) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function search(activeRequest: SearchRequest, activeUserId: number) {
      const next: SearchResult = {
        request: activeRequest,
        userId: activeUserId,
        posts: [],
        postIds: [],
        statuses: emptyStatuses,
      };
      try {
        const { data } = await apiClient.get<PostDataType[]>(
          "/posts/get_latest_post",
          { params: activeRequest, signal },
        );
        next.posts = data;
        next.postIds = data.flatMap(({ post }) => [
          post.id,
          ...(post.replies ?? []).map((reply) => reply.id),
        ]);
        if (next.postIds.length > 0) {
          try {
            const { data: statuses } = await apiClient.post<PostStatusesData>(
              "/posts/get_post_status",
              { postIds: next.postIds, userId: activeUserId },
              { signal },
            );
            next.statuses = statuses;
          } catch {
            next.error = "投稿のステータスを取得できませんでした";
          }
        }
      } catch {
        next.error = "検索結果を取得できませんでした";
      }
      if (!signal.aborted) setResult(next);
    }

    void search(request, userId);
    return () => controller.abort();
  }, [authLoading, request, userId]);

  const loadMore = useCallback(() => {
    setRequest((current) =>
      current && current === result?.request
        ? { ...current, postLength: current.postLength + pageSize }
        : current,
    );
  }, [result]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchWord = input.trim();
    if (!searchWord) return;
    setResult(null);
    setRequest({ searchWord, postLength: pageSize });
  }

  if (authLoading) return <Loader />;
  if (!user) return <Home />;

  const currentResult = result?.userId === userId ? result : null;
  const loading = Boolean(request && request !== currentResult?.request);
  const posts = currentResult?.posts ?? [];

  return (
    <main className="container mx-auto py-4">
      <form
        role="search"
        onSubmit={submit}
        className="mb-4 flex gap-2 bg-white p-4"
      >
        <input
          type="search"
          aria-label="検索ワード"
          placeholder="ポストを検索"
          value={input}
          onChange={(event) => setInput(event.target.value.replace(/　/g, " "))}
          className="min-w-0 flex-1 rounded border border-gray-300 px-3"
        />
        <button
          type="submit"
          className="buttonBase buttonPrimary"
          disabled={!input.trim()}
        >
          検索
        </button>
      </form>
      {currentResult?.error && <p role="alert">{currentResult.error}</p>}
      {currentResult && !loading && !currentResult.error && posts.length === 0 && (
        <p role="status" className="rounded bg-white p-4">
          該当するポストがありませんでした
        </p>
      )}
      {currentResult?.posts.map((postData, index) => (
        <Post
          key={postData.post.id}
          postData={postData}
          loginUserId={userId}
          fetchLatestPost={refresh}
          postIds={currentResult.postIds}
          postStatuses={currentResult.statuses}
          isLastPost={
            !loading &&
            posts.length === request?.postLength &&
            index === posts.length - 1
          }
          loadMorePosts={loadMore}
        />
      ))}
      {loading && (
        <div role="status" className="p-4 text-center">
          読み込み中…
        </div>
      )}
    </main>
  );
}
