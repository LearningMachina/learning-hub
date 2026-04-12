import { Delete, Update } from "@/app/components/users/user-buttons";
import Gender from "@/app/components/users/gender";
import Status from "@/app/components/users/status";
import IsOnline from "@/app/components/users/is-online";
import { formatDateToLocal } from "@/services/Date";
import Image from "next/image";
import { User, getFullName } from "@/models/entities/User";
import { getLocation } from "@/models/entities/City";
import { Mail, MapPin, Clock, CalendarDays, Phone } from "lucide-react";
import { UserWithLocation } from "@/models/entities/User";

export default async function EntitiesTable({
  entities,
}: {
  entities: UserWithLocation[];
}) {
  return (
    <div className="mt-6 flow-root">
      <div className="inline-block min-w-full align-middle">
        <div className="rounded-lg p-1 border border-border bg-card text-card-foreground">
          <div className="md:hidden">
            {entities?.map((entity: User) => (
              <div
                key={entity.id_user}
                className="mb-2 w-full rounded-md p-4 border border-border bg-background shadow-sm"
              >
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div>
                    <div className="mb-2 flex items-center">
                      <Image
                        src={`${entity.image_url}`}
                        className="mr-2 rounded-full"
                        width={28}
                        height={28}
                        alt="picto"
                      />
                      <p className="font-medium text-foreground">
                        {entity.first_name} {entity.last_name}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {entity.email}
                    </p>
                  </div>
                  <Gender status={entity.gender} />
                </div>

                <div className="flex w-full items-center justify-between pt-4">
                  <div>
                    <p className="text-xl font-medium text-foreground">
                      {entity.role}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateToLocal(entity.date_register)}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Update id={entity.id_user} />
                    <Delete id={entity.id_user} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <table className="hidden min-w-full md:table text-sm text-foreground">
            <thead className="text-left text-sm font-normal bg-muted/50 text-muted-foreground">
              <tr>
                <th
                  scope="col"
                  className="px-3 py-3 font-medium rounded-tl-2xl"
                >
                  User
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Role
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Location
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Registration
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Last activity
                </th>
                <th scope="col" className="px-3 py-3 rounded-tr-2xl">
                  <span className="">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-background">
              {entities?.map((entity: UserWithLocation) => {
                return (
                  <tr
                    key={entity.id_user}
                    className="w-full border-b py-3 border-border text-sm transition-colors hover:bg-accent/40"
                  >
                    <td className="whitespace-nowrap py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-[60px] h-[60px]">
                          <Image
                            src={entity.image_url}
                            className="rounded-full object-cover"
                            fill
                            alt={entity.image_url}
                          />
                          {/* Status */}
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full">
                            <IsOnline status={Boolean(entity.is_online)} />
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">
                            {getFullName(entity)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            @{entity.username}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {entity.email}
                          </div>
                          {entity.phone_country_code !== "null" && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3" />(
                              {entity.phone_country_code}) {entity.phone_number}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <Status status={entity.role} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>
                          {getLocation(
                            entity.cityJoinCountry?.name_en,
                            entity.cityJoinCountry?.name,
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDateToLocal(entity.date_register).split(" ")[1]}
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {formatDateToLocal(entity.date_register).split(" ")[0]}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDateToLocal(entity.last_seen).split(" ")[1]}
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {formatDateToLocal(entity.last_seen).split(" ")[0]}
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-3 px-3">
                      <div className="flex justify-left gap-3">
                        <Update id={entity.id_user} />
                        <Delete id={entity.id_user} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
