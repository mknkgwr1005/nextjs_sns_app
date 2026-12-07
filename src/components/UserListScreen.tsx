import Image from "next/image";
import Link from "next/link";

type FollowListUser = {
  userId: number;
  username: string;
  profileImageUrl: string | null;
};

type Props = {
  title: string;
  users: FollowListUser[];
  isLoading: boolean;
  errorMessage: string;
  profileUserId: number;
};

export default function UserListScreen({
  title,
  users,
  isLoading,
  errorMessage,
  profileUserId,
}: Props) {
  return (
    <div className="container mx-auto px-4 py-8" data-testid="user-list-screen">
      <div className="w-full max-w-xl mx-auto">
        <section className="bg-white shadow-md rounded-lg p-6 mb-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-lg font-semibold">{title}</h1>
            <Link
              href={`/profile/${profileUserId}`}
              className="buttonBase buttonPrimary"
            >
              プロフィールへ戻る
            </Link>
          </div>

          {isLoading && <p className="text-sm text-gray-500">読み込み中...</p>}

          {!isLoading && errorMessage && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          {!isLoading && !errorMessage && users.length === 0 && (
            <p className="text-sm text-gray-500">ユーザーが見つかりませんでした。</p>
          )}

          {!isLoading && !errorMessage && users.length > 0 && (
            <ul className="space-y-3">
              {users.map((user) => (
                <li key={user.userId}>
                  <Link
                    href={`/profile/${user.userId}`}
                    className="flex items-center rounded-md border border-gray-200 px-4 py-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        width={40}
                        height={40}
                        src={user.profileImageUrl ?? "/default-profile.png"}
                        alt={`${user.username}のプロフィール画像`}
                        className="rounded-full"
                        unoptimized
                      />
                      <div className="leading-tight">
                        <p className="font-semibold text-sm text-gray-900">
                          {user.username}
                        </p>
                        <p className="text-xs text-gray-500">ID: {user.userId}</p>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
