import { fetchLatestUsers } from "@/models/UserRepository";
import { getFullName } from "@/models/entities/User";
import { lusitana } from "@/styles/fonts";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import Image from "next/image";

//export default async function LatestInvoices({latestInvoices,}: {latestInvoices: LatestInvoice[];}){...}
export default async function LatestUsers() {
  const latestEntities = await fetchLatestUsers();
  return (
    <div className="flex w-full flex-col md:col-span-4">
      <h2 className={`${lusitana.className} mb-4 text-xl md:text-2xl`}>
        Latest Users
      </h2>
      <div className="flex grow flex-col justify-between rounded-xl p-4 border border-border bg-card text-card-foreground">
        <div className="bg-accent px-6 rounded-md h-full">
          {latestEntities.map((user, i) => {
            return (
              <div
                key={user.id_user}
                className={clsx(
                  "flex flex-row items-center justify-between py-4",
                  {
                    "border-t": i !== 0,
                  },
                )}
              >
                <div className="flex items-center">
                  <Image
                    src={user.image_url}
                    alt={`${user.first_name} ${user.last_name}'s profile picture`}
                    className="mr-4 rounded-full"
                    width={32}
                    height={32}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold md:text-base">
                      {getFullName(user)}
                    </p>
                    <p className="hidden text-sm text-muted-foreground sm:block">
                      {user.email}
                    </p>
                  </div>
                </div>
                <p
                  className={`${lusitana.className} truncate text-sm font-medium md:text-base`}
                >
                  {user.phone_number}
                </p>
              </div>
            );
          })}
        </div>
        <div className="flex items-center pb-2 pt-6">
          <ArrowPathIcon className="h-5 w-5 text-muted-foreground" />
          <h3 className="ml-2 text-sm text-muted-foreground">
            Updated just now
          </h3>
        </div>
      </div>
    </div>
  );
}
