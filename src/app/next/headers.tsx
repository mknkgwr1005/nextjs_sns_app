"use client";
import { useState } from "react";
import EditProfileModal from "../../components/Modals/EditProfileModal";
import Image from "next/image";
import { useAuth } from "@/context/auth";
import { profile } from "console";
import ProfileIcon from "@/components/icons/ProfileIcon";

type Props = {
  username: string;
  accountId?: string;
  userId: number;
  bio: string;
  profileImageUrl: string;
};

export default function ProfileHeader({
  username,
  accountId,
  userId,
  bio,
  profileImageUrl,
}: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localUsername, setLocalUsername] = useState(username);
  const [localBio, setLocalBio] = useState(bio);
  const [localImageUrl, setLocalImageUrl] = useState(profileImageUrl);

  const { user } = useAuth();

  return (
    <>
      <div
        className="flex items-start justify-between w-full"
        data-testid="profile-header"
      >
        <div className="flex items-start">
          <ProfileIcon
            profileImageUrl={localImageUrl}
            size={80}
            dataTestid="profile-image"
          />

          <div className="ml-4">
            <h2
              className="text-2xl font-semibold mb-1"
              data-testid="profile-username"
            >
              {localUsername}
            </h2>
            {accountId && (
              <p className="mb-1 break-all text-sm text-gray-500">@{accountId}</p>
            )}

            <p className="text-gray-600" data-testid="profile-bio">
              {localBio}
            </p>
          </div>
        </div>

        {user?.id === userId && (
          <button
            data-testid="edit-profile"
            onClick={() => setIsModalOpen(true)}
            className="buttonBase buttonPrimary"
            aria-label="edit-profile"
          >
            編集
          </button>
        )}
      </div>

      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentProfileImageUrl={localImageUrl}
        currentUsername={localUsername}
        currentBio={localBio}
        onSave={({
          username: username,
          bio: bio,
          profileImageUrl: profileImageUrl,
        }: {
          username: string;
          bio: string;
          profileImageUrl: string;
        }) => {
          setLocalUsername(username);
          setLocalBio(bio);
          setLocalImageUrl(profileImageUrl);
          setIsModalOpen(false);
        }}
      />
    </>
  );
}
