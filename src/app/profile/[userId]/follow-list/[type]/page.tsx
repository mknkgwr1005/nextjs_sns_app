"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import apiClient from "@/lib/apiClient";
import UserListScreen from "@/components/UserListScreen";

type FollowListType = "following" | "followers";

type FollowListUser = {
  userId: number;
  username: string;
  profileImageUrl: string | null;
};

export default function FollowListPage() {
  const { userId, type } = useParams<{ userId: string; type: string }>();
  const [users, setUsers] = useState<FollowListUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const listType = useMemo(() => {
    if (type === "following" || type === "followers") {
      return type;
    }
    return null;
  }, [type]);

  const pageTitle = listType === "following" ? "フォロー中一覧" : "フォロワー一覧";
  const parsedUserId = Number(userId);

  useEffect(() => {
    if (!listType) {
      setErrorMessage("一覧種別が不正です。");
      setIsLoading(false);
      return;
    }

    if (Number.isNaN(parsedUserId)) {
      setErrorMessage("ユーザーIDが不正です。");
      setIsLoading(false);
      return;
    }

    const fetchFollowList = async () => {
      setIsLoading(true);
      setErrorMessage("");
      const token = localStorage.getItem("auth_token") || "";

      try {
        const response = await apiClient.get(`/users/follow_list/${parsedUserId}`, {
          params: { type: listType as FollowListType },
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        setUsers(response.data.users ?? []);
      } catch (error) {
        console.error("フォロー一覧の取得に失敗しました", error);
        setErrorMessage("ユーザー一覧の取得に失敗しました。");
      } finally {
        setIsLoading(false);
      }
    };

    fetchFollowList();
  }, [parsedUserId, listType]);

  return (
    <UserListScreen
      title={pageTitle}
      users={users}
      isLoading={isLoading}
      errorMessage={errorMessage}
      profileUserId={parsedUserId}
    />
  );
}
