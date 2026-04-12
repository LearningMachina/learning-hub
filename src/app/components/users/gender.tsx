import { CheckIcon, ClockIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { Gender as GenderType, GENDER } from "@/models/entities/User";

export default function Gender({ status }: { status: GenderType }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-1 text-xs",
        {
          "bg-blue-400 text-gray-500": status === GENDER.MAN,
          "bg-pink-400 text-white": status === GENDER.WOMAN,
        },
      )}
    >
      {status === GENDER.MAN ? (
        <>
          H
          <ClockIcon className="ml-1 w-4 text-gray-500" />
        </>
      ) : null}
      {status === GENDER.WOMAN ? (
        <>
          F
          <CheckIcon className="ml-1 w-4 text-white" />
        </>
      ) : null}
    </span>
  );
}
