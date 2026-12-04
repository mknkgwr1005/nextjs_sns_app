import { Cog6ToothIcon } from "@heroicons/react/24/outline";

type SettingsIconProps = {
  className: string;
};

const SettingsIcon = ({ className }: SettingsIconProps) => (
  <Cog6ToothIcon aria-hidden="true" className={className} />
);

export default SettingsIcon;
