import {
  CheckIcon,
  ClockIcon,
  KeyIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { Role, ROLES } from "@/libs/auth/roles";

export default function IsOnline({ status }: { status: boolean }) {
  return (
    <span
      className={clsx("inline-flex items-center rounded-full text-xs", {
        "border-gray-400 px-1 py-1 border-3": status === false,
        "bg-green-500 px-1.5 py-1.5": status === true,
      })}
    >
      {status === false ? (
        <>{/*<ClockIcon className="ml-1 w-4 text-gray-500" />*/}</>
      ) : null}
      {status === true ? (
        <>{/*<CheckIcon className="ml-1 w-4 text-white" />*/}</>
      ) : null}
    </span>
  );
}
