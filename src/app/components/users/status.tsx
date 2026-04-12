import {
  CheckIcon,
  ClockIcon,
  KeyIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { Role, ROLES } from "@/libs/auth/roles";

export default function Status({ status }: { status: Role }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-1.5 py-1.5 text-xs w-15 text-gray-800",
        {
          "bg-blue-400": status === ROLES.USER,
          "bg-red-400": status === ROLES.ADMIN,
        },
      )}
    >
      {status === ROLES.ADMIN ? (
        <>
          <KeyIcon className="w-3 mr-0.5" />
          Admin
          {/*<ClockIcon className="ml-1 w-4 text-gray-500" />*/}
        </>
      ) : null}
      {status === ROLES.USER ? (
        <>
          <UserIcon className="w-3 mr-0.5" />
          User
          {/*<CheckIcon className="ml-1 w-4 text-white" />*/}
        </>
      ) : null}
    </span>
  );
}
