import { Delete, Update } from "@/app/components/users/user-buttons";
import Status from "@/app/components/users/status";
import IsOnline from "@/app/components/users/is-online";
import { formatDateToLocal } from "@/services/Date";
import Image from "next/image";
import { User, getFullName } from "@/models/entities/User";
import { CityJoinCountry, getLocation } from "@/models/entities/City";
import { Mail, MapPin, Clock, CalendarDays, Phone } from "lucide-react";
import { UserWithLocation } from "@/models/entities/User";

export default async function EntitiesCard({
  entities,
}: {
  entities: UserWithLocation[];
}) {
  return (
    <div className="mt-6 flow-root">
      <div className="rounded-lg border border-border bg-card text-card-foreground grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 p-2">
        {entities?.map((entity: UserWithLocation) => (
          <div
            key={entity.id_user}
            className="w-full rounded-md p-4 border border-border bg-background shadow-sm"
          >
            <div className="flex items-center justify-between pb-4 border-b border-border h-25">
              <div className="flex items-center gap-3">
                <div className="relative w-[70px] h-[70px]">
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
                  <div className="font-medium">{getFullName(entity)}</div>
                  <div className="text-xs text-muted-foreground">
                    @{entity.username}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {entity.email}
                  </div>
                  {entity.phone_country_code !== "null" && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" />({entity.phone_country_code}){" "}
                      {entity.phone_number}
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>
                      {getLocation(
                        entity.cityJoinCountry?.name_en,
                        entity.cityJoinCountry?.name,
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex w-full items-center justify-between pt-4">
              <div className="space-y-1">
                <Status status={entity.role} />
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  {formatDateToLocal(entity.date_register)}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Update id={entity.id_user} />
                <Delete id={entity.id_user} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
