import { ArrowUturnLeftIcon } from "@heroicons/react/24/outline";

type ReplyIconProps = {
  className: string;
};

const ReplyIcon = ({ className }: ReplyIconProps) => (
  <ArrowUturnLeftIcon aria-hidden="true" className={className} />
);

export default ReplyIcon;
