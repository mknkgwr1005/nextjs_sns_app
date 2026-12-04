import { BellIcon as HeroBellIcon } from "@heroicons/react/24/outline";

type NotificationIconProps = {
  className: string;
};

const NotificationIcon = ({ className }: NotificationIconProps) => (
  <HeroBellIcon aria-hidden="true" className={className} />
);

export default NotificationIcon;
