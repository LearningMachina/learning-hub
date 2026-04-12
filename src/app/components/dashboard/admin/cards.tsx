import { ROLES } from "@/libs/auth/roles";
import { GENDER } from "@/models/entities/User";
import {
  countUsers,
  countUsersByRole,
  countUsersByGender,
} from "@/models/UserRepository";
import { lusitana } from "@/styles/fonts";
import {
  BanknotesIcon,
  ClockIcon,
  InboxIcon,
  UserGroupIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";
import { VenusIcon, MarsIcon } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/app/components/ui/card";

type CardType = "users" | "admins" | "men" | "women";
const iconMap = {
  users: UserGroupIcon,
  admins: KeyIcon,
  men: MarsIcon,
  women: VenusIcon,
};

export default async function CardWrapper() {
  const data = await Promise.all([
    countUsers(),
    countUsersByRole(ROLES.ADMIN),
    countUsersByGender(GENDER.MAN),
    countUsersByGender(GENDER.WOMAN),
  ]);

  const [totalOfUsers, totalOfAdmins, totalMaleUsers, totalFemaleUsers] = data;
  return (
    <>
      <CardStat title="Users" value={totalOfUsers} type="users" />
      <CardStat title="Admins" value={totalOfAdmins} type="admins" />
      <CardStat title="Total Male Users" value={totalMaleUsers} type="men" />
      <CardStat
        title="Total Female Users"
        value={totalFemaleUsers}
        type="women"
      />
    </>
  );
}

export function CardStat({
  title,
  value,
  type,
}: {
  title: string;
  value: number | string;
  type: CardType;
}) {
  const Icon = iconMap[type];

  return (
    <Card className="rounded-xl bg-card p-0 shadow-lg">
      <CardHeader className="flex p-5 bg-muted rounded-t-xl">
        {Icon ? <Icon className="h-5 w-5" /> : null}
        <h3 className="ml-2 text-sm font-medium">{title}</h3>
      </CardHeader>
      <CardContent
        className={`${lusitana.className}
          truncate rounded-xl  px-4 py-8 text-center text-2xl`}
      >
        {value}
      </CardContent>
    </Card>
  );
}

function StatCard({
  title,
  value,
  type,
}: {
  title: string;
  value: number;
  type: CardType;
}) {
  const Icon = iconMap[type];
  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        <div className="rounded-2xl bg-muted p-3 text-muted-foreground">
          {Icon ? <Icon className="h-5 w-5 text-foreground" /> : null}
        </div>
      </CardContent>
    </Card>
  );
}
