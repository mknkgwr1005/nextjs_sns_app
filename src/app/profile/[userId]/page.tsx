"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useParams } from "next/navigation";
import apiClient from "@/lib/apiClient";
import { UserProfileContent } from "@/components/UserProfileContent";

type ProfileData = {
  userId: number;
  bio: string | null;
  profileImageUrl: string | null;
  user: {
    username: string;
    accountId: string;
  };
};

type ProfilePostData = {
  id: number;
  content: string;
  createdAt: string;
  author: {
    username: string;
    accountId: string;
  };
};

export default function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [posts, setPosts] = useState<ProfilePostData[]>([]);
  const [token, setToken] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setToken(
      Cookies.get("token") ?? localStorage.getItem("auth_token") ?? undefined,
    );

    Promise.all([
      apiClient.get<ProfileData>(`/users/profile/${userId}`),
      apiClient.get<ProfilePostData[]>(`/posts/${userId}`),
    ])
      .then(([profileResponse, postsResponse]) => {
        if (!isMounted) return;
        setProfile(profileResponse.data);
        setPosts(postsResponse.data);
      })
      .catch((error: unknown) => {
        console.error("プロフィール情報の取得に失敗しました", error);
        if (isMounted) setHasError(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (isLoading) {
    return <div className="text-center mt-10">読み込み中...</div>;
  }
  if (hasError || !profile) {
    return (
      <div className="text-center mt-10">プロフィールが見つかりません。</div>
    );
  }

  return (
    <UserProfileContent profile={profile} posts={posts} token={token} />
  );
}
