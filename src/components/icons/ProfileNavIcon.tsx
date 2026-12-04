import { UserCircleIcon } from "@heroicons/react/24/outline";

type ProfileNavIconProps = {
  className: string;
};

const ProfileNavIcon = ({ className }: ProfileNavIconProps) => (
  <UserCircleIcon aria-hidden="true" className={className} />
);

export default ProfileNavIcon;
