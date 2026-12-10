"use client";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import Post from "./Post";
import { useAuth } from "../context/auth";
import { PostDataType } from "../types/PostDataType";
import Loader from "./Loader";
import Home from "./Home";
import { PostStatusesData } from "../types/PostStatusesData";
import ImageIcon from "./icons/ImageIcon";
import Image from "next/image";
import { commonContext } from "@/context/context";
import { createPost, POST_CREATED_EVENT } from "../lib/createPost";
import { fetchLatestPosts } from "@/lib/latestPosts";
import apiClient from "@/lib/apiClient";

const Timeline = () => {
  const [postText, setPostText] = useState<string>("");
  const [latestPosts, setLatestPosts] = useState<PostDataType[]>([]);
  const [showAllUsers, setShowAllUsers] = useState(true);
  const [loading, setLoading] = useState(true);
  const [postIds, setPostIds] = useState<number[]>([]);
  const [postLength, setPostLength] = useState(10);
  const [postStatuses, setPostStatuses] = useState<PostStatusesData>({
    statuses: [],
    likes: [],
    reposts: [],
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>("");
  const { user, authLoading } = useAuth();
  const userId = user?.id;
  const lastAutomaticRequest = useRef<string | null>(null);

  /**
   * ポストの取得
   */
  const fetchLatestPost = useCallback(async () => {
    try {
      if (userId == null) {
        return;
      }

      const posts = await fetchLatestPosts({
        postLength,
        showAllUsers,
      });
      setLatestPosts(posts);
    } catch (error) {
      console.error(error);
      window.alert("ログインしてください");
    } finally {
      setLoading(false);
    }
  }, [showAllUsers, postLength, userId]);

  const loadMorePosts = useCallback(() => {
    setPostLength((currentLength) => currentLength + 10);
  }, []);

  /**
   * ポストのいいね、リプライ、リポスト数の表示
   * 無限にAPIを呼ぶのを避けるため、useCallbackを使ってキャッシュに残しています
   */
  const fetchPostStatus = useCallback(async () => {
    const res = await apiClient.post("/posts/get_post_status", {
      postIds: postIds,
      userId: user?.id,
    });
    setPostStatuses(res.data);
  }, [postIds, user?.id]);

  //ポストのいいね数やリプライ数、リポスト数を取得するためにpostIdsをセットする
  useEffect(() => {
    if (user && latestPosts.length > 0) {
      const ids = latestPosts.map((post) => post.post.id);
      setPostIds(ids);
    }
  }, [user, latestPosts]);

  useEffect(() => {
    // 条件①: userが存在する
    // 条件②: latestPostsが空じゃない
    // 条件③: postIds.lengthが期待通り
    if (
      user &&
      latestPosts.length > 0 &&
      postIds.length === latestPosts.length
    ) {
      // すべてそろったときだけ実行
      fetchPostStatus();
    }
  }, [user, latestPosts, postIds.length, fetchPostStatus]);

  useEffect(() => {
    if (authLoading) return;
    if (userId == null) {
      lastAutomaticRequest.current = null;
      return;
    }

    const requestKey = JSON.stringify([userId, showAllUsers, postLength]);
    if (lastAutomaticRequest.current === requestKey) return;
    lastAutomaticRequest.current = requestKey;
    void fetchLatestPost();
  }, [authLoading, fetchLatestPost, postLength, showAllUsers, userId]);

  useEffect(() => {
    const handlePostCreated = (event: Event) => {
      const createdPost = (event as CustomEvent<PostDataType>).detail;
      if (createdPost) {
        setLatestPosts((prevPosts) => [createdPost, ...prevPosts]);
        setPostIds((prevPostIds) => [createdPost.post.id, ...prevPostIds]);
      } else {
        void fetchLatestPost();
      }
    };

    window.addEventListener(POST_CREATED_EVENT, handlePostCreated);
    return () => {
      window.removeEventListener(POST_CREATED_EVENT, handlePostCreated);
    };
  }, [fetchLatestPost]);

  /**
   * 投稿機能
   * @param 投稿ボタンのイベント
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await post();
  };
  const { shouldStartMocks } = useContext(commonContext);

  const post = async () => {
    try {
      const newPost = await createPost({
        content: postText,
        imageFile,
        imagePreviewUrl,
        shouldStartMocks,
      });

      setLatestPosts((prevPosts) => [newPost.data, ...prevPosts]);
      setPostIds((prevPostIds) => [newPost.data.post.id, ...prevPostIds]);

      setPostText("");
      setImageFile(null);
      setImagePreviewUrl("");
    } catch (error) {
      console.error(error);
      alert("投稿に失敗しました");
    }
  };
  /**
   * 画像の投稿機能
   * @param e 画像投稿ボタンのイベント
   */
  const postImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  return (
    <div data-testid="timeline" className="timeline">
      <div className="min-h-screen ">
        {authLoading ? (
          <Loader />
        ) : !user ? (
          <Home />
        ) : loading ? (
          <Loader />
        ) : (
          <>
            <main className="container mx-auto py-4 ">
              <div className="bg-white">
                <header
                  role="group"
                  aria-label="タイムライン表示"
                  className="flex border-b border-[var(--color-border)]"
                >
                  <button
                    className={`buttonBase buttonTab w-1/2 ${
                      !showAllUsers ? "buttonTabActive" : "buttonTabInactive"
                    }`}
                    id="following"
                    aria-label="following-only"
                    aria-pressed={!showAllUsers}
                    onClick={() => setShowAllUsers(false)}
                  >
                    フォロー
                  </button>
                  <button
                    className={`buttonBase buttonTab w-1/2 ${
                      showAllUsers ? "buttonTabActive" : "buttonTabInactive"
                    }`}
                    id="allUsers"
                    aria-label="all-users"
                    aria-pressed={showAllUsers}
                    onClick={() => setShowAllUsers(true)}
                  >
                    すべて
                  </button>
                </header>
              </div>
              <div className="bg-white shadow-md rounded p-4 mb-4">
                <form id="post-composer" onSubmit={handleSubmit}>
                  <textarea
                    className="w-full h-24 p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="What's on your mind?"
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                  />
                  {/* 画像プレビュー */}
                  {imagePreviewUrl && (
                    <div className="my-2">
                      <Image
                        alt="投稿する画像"
                        src={imagePreviewUrl}
                        width={64}
                        height={64}
                        className="rounded"
                      />
                    </div>
                  )}
                  <div className="flex flex-row items-center">
                    {/* 画像アイコン＋ファイル選択 */}
                    <label className="cursor-pointer flex items-center">
                      <ImageIcon className="size-6 text-sky-400" />
                      <input
                        data-testid="image-file"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={postImage}
                      />
                    </label>
                    <div className="w-full text-right">
                      <button
                        type="submit"
                        aria-label="post"
                        className="buttonBase buttonPrimary"
                      >
                        投稿
                      </button>
                    </div>
                  </div>
                </form>
              </div>
              {latestPosts && latestPosts.length > 0 ? (
                latestPosts.map((postData: PostDataType, index) => (
                  <Post
                    key={`${postData.type}-${postData.post.id}-${postData.createdAt}`}
                    postData={postData}
                    loginUserId={user?.id}
                    fetchLatestPost={fetchLatestPost}
                    postIds={postIds}
                    postStatuses={postStatuses}
                    isLastPost={index === latestPosts.length - 1}
                    loadMorePosts={loadMorePosts}
                  />
                ))
              ) : (
                <div className="bg-white shadow-md rounded p-4 mb-4">
                  <div>投稿がありません</div>
                </div>
              )}
            </main>
          </>
        )}
      </div>
    </div>
  );
};

export default Timeline;
