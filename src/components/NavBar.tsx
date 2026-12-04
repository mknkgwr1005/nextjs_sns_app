"use client";
import Link from "next/link";
import { useAuth } from "../context/auth";
import apiClient from "../lib/apiClient";
import { useEffect, useState } from "react";
import ProfileIcon from "./icons/ProfileIcon";
import SearchIcon from "./icons/SearchIcon";
import NotificationIcon from "./icons/NotificationIcon";
import ReplyIcon from "./icons/ReplyIcon";
import ProfileNavIcon from "./icons/ProfileNavIcon";
import SettingsIcon from "./icons/SettingsIcon";
import {
  ArrowRightOnRectangleIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";

const NavBar = () => {
  const { user, logout } = useAuth();
  const [imageUrl, setImageUrl] = useState("");
  const navItemClassName =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[10px] font-medium leading-tight text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:py-3 md:text-left md:text-base";
  const unavailableItemClassName =
    "flex min-w-0 flex-1 cursor-not-allowed flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[10px] font-medium leading-tight text-gray-400 md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:py-3 md:text-left md:text-base";

  const getProfileInfo = async () => {
    if (!user) return;
    try {
      const res = await apiClient.get(`/users/profile/${user.id}`);
      setImageUrl(res.data.profileImageUrl);
    } catch (error) {
      console.error("プロフィール画像の取得に失敗しました", error);
    }
  };

  useEffect(() => {
    getProfileInfo();
  }, [user]);

  if (!user) return null;

  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed inset-x-0 bottom-0 z-50 flex w-full flex-col border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-lg md:sticky md:top-0 md:h-screen md:w-[220px] md:shrink-0 md:border-r md:border-t-0 md:pb-0 md:shadow-none"
    >
      <div className="hidden w-full p-5 md:block" data-testid="nav-bar">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="shrink-0 text-2xl font-bold text-gray-900">
            <Link href="/" aria-label="go_home">
              Twittor!
            </Link>
          </h1>
          <Link
            href={`/profile/${user.id}`}
            aria-label="profile_image"
            className="shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <ProfileIcon
              profileImageUrl={imageUrl}
              size={56}
              className="h-10 w-10 md:h-14 md:w-14"
              dataTestid="profile-image"
            />
          </Link>
        </div>
      </div>

      <div className="flex w-full items-stretch justify-around gap-0 p-1 md:flex-1 md:flex-col md:items-stretch md:justify-start md:gap-2 md:p-5 md:pt-0">
        <Link href="/" aria-label="ホーム" className={navItemClassName}>
          <HomeIcon aria-hidden="true" className="h-6 w-6 shrink-0" />
          <span>ホーム</span>
        </Link>
        <button
          type="button"
          aria-label="検索"
          title="検索（未対応）"
          disabled
          className={unavailableItemClassName}
        >
          <SearchIcon className="h-6 w-6 shrink-0" />
          <span>検索</span>
        </button>
        <button
          type="button"
          aria-label="通知"
          title="通知（未対応）"
          disabled
          className={unavailableItemClassName}
        >
          <NotificationIcon className="h-6 w-6 shrink-0" />
          <span>通知</span>
        </button>
        <button
          type="button"
          aria-label="リプライ"
          title="リプライ（未対応）"
          disabled
          className={unavailableItemClassName}
        >
          <ReplyIcon className="h-6 w-6 shrink-0" />
          <span>リプライ</span>
        </button>
        <Link
          href={`/profile/${user.id}`}
          aria-label="プロフィール"
          className={navItemClassName}
        >
          <ProfileNavIcon className="h-6 w-6 shrink-0" />
          <span>プロフィール</span>
        </Link>
        <button
          type="button"
          aria-label="設定"
          title="設定（未対応）"
          disabled
          className={unavailableItemClassName}
        >
          <SettingsIcon className="h-6 w-6 shrink-0" />
          <span>設定</span>
        </button>
        <button
          type="button"
          aria-label="logout"
          onClick={logout}
          className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[10px] font-medium leading-tight text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600 md:mt-auto md:w-full md:flex-none md:flex-row md:justify-start md:gap-2 md:px-3 md:py-3 md:text-left md:text-base"
        >
          <ArrowRightOnRectangleIcon aria-hidden="true" className="h-6 w-6 shrink-0" />
          <span>ログアウト</span>
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
