"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FollowButtons from "./FollowButtons";
import Loader from "./Loader";
import { fetchFollowStatus } from "../context/fetchFollowStatus";

type Props = {
  profileUserId: number;
  token: string;
};

export default function FollowStatusInfo({
  profileUserId,
  token,
}: Props) {
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowed, setIsFollowed] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState<boolean | null>(null);
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const value = await fetchFollowStatus({ profileUserId, token });
        if (value) {
          setIsFollowing(value.isFollowing);
          setIsFollowed(value.isFollowed);
          setIsOwnProfile(value.isOwnProfile);
          setFollowingCount(value.followingCount);
          setFollowersCount(value.followersCount);
        }
      } catch (error) {
        console.error("フォロー状態の取得に失敗しました", error);
      }
    };
    fetchStatus();
  }, [profileUserId, token]);

  if (isOwnProfile === null) {
    return <Loader />; // ローディング中はローダーを表示
  }
  return (
    <div className="mt-4">
      {/* フォロー状態表示 */}
      {!isOwnProfile && isFollowing !== null && (
        <>
          {/* フォローボタンの表示 */}
          <FollowButtons
            profileUserId={profileUserId}
            isFollowing={isFollowing}
          />
        </>
      )}
      {/* フォロー数表示 */}
      <div className="mt-4">
        <button
          type="button"
          className="font-semibold hover:underline"
          onClick={() => router.push(`/profile/${profileUserId}/follow-list/following`)}
        >
          フォロー中: {followingCount}人
        </button>
        <button
          type="button"
          className="ml-4 font-semibold hover:underline"
          onClick={() => router.push(`/profile/${profileUserId}/follow-list/followers`)}
        >
          フォロワー: {followersCount}人
        </button>
      </div>
    </div>
  );
}
