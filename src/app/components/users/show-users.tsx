"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  LayoutGrid,
  List,
  Search,
  Users,
  Wifi,
  WifiOff,
  Mail,
  Shield,
  MapPin,
  Clock3,
  UserRound,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, getFullName, getInitials } from "@/models/entities/User";
import { ROLES, getRoleLabel } from "@/libs/auth/roles";

/*type User = {
  id_user: string;
  first_name: string;
  last_name: string;
  username: string;
  gender: string;
  email: string;
  password: string;
  image_url: string | null;
  country_id: string | null;
  city_id: string | null;
  role: number;
  is_online: boolean;
  last_seen: Date | null;
  date_register: string;
  ip_address: string;
};*/

type Props = {
  users: User[];
};

const formatLastSeen = (value: Date | string | null) => {
  if (!value) return "Jamais";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Inconnu";

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
  //return "value";
};

export default function UsersDirectoryUI({ users }: Props) {
  const [view, setView] = useState<"table" | "cards">("table");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "online" | "offline">("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // Créer une liste d’utilisateurs filtrée à partir de plusieurs critères (recherche texte, statut et rôle):
  const filteredUsers = useMemo(() => {
    // Normalisation de la recherche:
    const q = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !q || // Si la recherche est vide (q="" => !q return true) tous les users passent
        getFullName(user).toLowerCase().includes(q) ||
        user.username.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (user.country_id ?? "").toLowerCase().includes(q) ||
        (user.city_id ?? "").toLowerCase().includes(q);

      const matchesStatus =
        status === "all" ||
        (status === "online" && user.is_online) ||
        (status === "offline" && !user.is_online);

      const matchesRole =
        roleFilter === "all" || String(user.role) === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
    // Le useMemo sert à mémoriser un résultat et donc le filtrage ne sera recalculé que si une dépendance change (users...).
  }, [users, search, status, roleFilter]);

  // Calculer les statistiques sur la liste des utilisateurs:
  const stats = useMemo(() => {
    const total = users.length;
    const online = users.filter((u) => u.is_online).length;
    const offline = total - online;
    const admins = users.filter((u) => u.role === ROLES.ADMIN).length;

    return { total, online, offline, admins };
  }, [users]);

  return (
    <div className="min-h-screen bg-muted/30 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              Gestion des utilisateurs
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Utilisateurs
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulte la présence, les rôles et les informations principales de
              tous les comptes.
            </p>
          </div>

          <div className="inline-flex rounded-2xl border bg-background p-1 shadow-sm">
            <Button
              variant={view === "table" ? "default" : "ghost"}
              className="rounded-xl"
              onClick={() => setView("table")}
            >
              <List className="mr-2 h-4 w-4" />
              Table
            </Button>
            <Button
              variant={view === "cards" ? "default" : "ghost"}
              className="rounded-xl"
              onClick={() => setView("cards")}
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Cards
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total"
            value={stats.total}
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            title="En ligne"
            value={stats.online}
            icon={<Wifi className="h-5 w-5" />}
          />
          <StatCard
            title="Hors ligne"
            value={stats.offline}
            icon={<WifiOff className="h-5 w-5" />}
          />
          <StatCard
            title="Admins"
            value={stats.admins}
            icon={<Shield className="h-5 w-5" />}
          />
        </div>

        <Card className="rounded-3xl border-0 shadow-sm">
          <CardContent className="p-4 md:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher par nom, pseudo ou email..."
                  className="h-11 rounded-2xl pl-9"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select
                    value={status}
                    onValueChange={(value: "all" | "online" | "offline") =>
                      setStatus(value)
                    }
                  >
                    <SelectTrigger className="h-11 w-[180px] rounded-2xl">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="online">En ligne</SelectItem>
                      <SelectItem value="offline">Hors ligne</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="h-11 w-[180px] rounded-2xl">
                    <SelectValue placeholder="Rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    <SelectItem value="1">Admin</SelectItem>
                    <SelectItem value="2">Manager</SelectItem>
                    <SelectItem value="3">Editor</SelectItem>
                    <SelectItem value="0">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {view === "table" ? (
          <Card className="overflow-hidden rounded-3xl border-0 shadow-sm">
            <CardHeader className="border-b bg-background/80">
              <CardTitle className="text-base">
                Liste des utilisateurs ({filteredUsers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-sm">
                  <thead className="bg-muted/50 text-left text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 font-medium">Utilisateur</th>
                      <th className="px-6 py-4 font-medium">Statut</th>
                      <th className="px-6 py-4 font-medium">Rôle</th>
                      <th className="px-6 py-4 font-medium">Localisation</th>
                      <th className="px-6 py-4 font-medium">
                        Dernière activité
                      </th>
                      <th className="px-6 py-4 font-medium">Inscription</th>
                      <th className="px-6 py-4 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user, index) => (
                      <tr
                        key={user.id_user}
                        className={
                          index % 2 === 0 ? "bg-background" : "bg-muted/20"
                        }
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar user={user} />
                            <div>
                              <div className="font-medium">
                                {getFullName(user)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                @{user.username}
                              </div>
                              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3.5 w-3.5" />
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge isOnline={user.is_online} />
                        </td>
                        <td className="px-6 py-4">
                          <Badge
                            variant="secondary"
                            className="rounded-full px-3 py-1"
                          >
                            {getRoleLabel(user.role)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>
                              {[user.city_id, user.country_id]
                                .filter(Boolean)
                                .join(", ") || "Non renseigné"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Clock3 className="h-4 w-4" />
                            {user.is_online
                              ? "Actif maintenant"
                              : formatLastSeen(user.last_seen)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {/*user.date_register*/}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {user.ip_address}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredUsers.map((user) => (
              <Card
                key={user.id_user}
                className="rounded-3xl border-0 shadow-sm transition-transform duration-200 hover:-translate-y-1"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="lg" />
                      <div>
                        <h3 className="text-base font-semibold">
                          {getFullName(user)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                    <StatusDot isOnline={user.is_online} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge className="rounded-full px-3 py-1">
                      {getRoleLabel(user.role)}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="rounded-full px-3 py-1"
                    >
                      {user.gender || "Non renseigné"}
                    </Badge>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {[user.city_id, user.country_id]
                          .filter(Boolean)
                          .join(", ") || "Non renseigné"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock3 className="h-4 w-4" />
                      <span>
                        {user.is_online
                          ? "En ligne maintenant"
                          : `Vu le ${formatLastSeen(user.last_seen)}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4" />
                      <span>
                        Inscrit le {user.date_register.toString().split("T")[0]}{" "}
                        à {user.date_register.toString().split("T")[1]}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredUsers.length === 0 && (
          <Card className="rounded-3xl border-dashed shadow-none">
            <CardContent className="flex min-h-[220px] flex-col items-center justify-center gap-3 p-8 text-center">
              <Users className="h-10 w-10 text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">
                  Aucun utilisateur trouvé
                </h3>
                <p className="text-sm text-muted-foreground">
                  Essaie de modifier la recherche ou les filtres pour afficher
                  d'autres résultats.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        <div className="rounded-2xl bg-muted p-3 text-muted-foreground">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function Avatar({ user, size = "md" }: { user: User; size?: "md" | "lg" }) {
  const sizeClasses =
    size === "lg" ? "h-14 w-14 text-base" : "h-11 w-11 text-sm";

  if (user.image_url) {
    return (
      <div className="relative shrink-0">
        <Image
          src={`/users/${user.image_url}`}
          alt={getFullName(user)}
          className={`${sizeClasses} rounded-2xl object-cover`}
          width={25}
          height={25}
        />
        <span
          className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background ${
            user.is_online ? "bg-green-500" : "bg-zinc-400"
          }`}
        />
      </div>
    );
  }

  return (
    <div className="relative shrink-0">
      <div
        className={`${sizeClasses} flex items-center justify-center rounded-2xl bg-muted font-semibold text-foreground`}
      >
        {getInitials(user)}
      </div>
      <span
        className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background ${
          user.is_online ? "bg-green-500" : "bg-zinc-400"
        }`}
      />
    </div>
  );
}

function StatusBadge({ isOnline }: { isOnline: boolean }) {
  return (
    <Badge
      variant={isOnline ? "default" : "secondary"}
      className="rounded-full px-3 py-1"
    >
      <span
        className={`mr-2 inline-block h-2 w-2 rounded-full ${isOnline ? "bg-green-200" : "bg-zinc-400"}`}
      />
      {isOnline ? "En ligne" : "Hors ligne"}
    </Badge>
  );
}

function StatusDot({ isOnline }: { isOnline: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium">
      <span
        className={`h-2.5 w-2.5 rounded-full ${isOnline ? "bg-green-500" : "bg-zinc-400"}`}
      />
      {isOnline ? "En ligne" : "Hors ligne"}
    </div>
  );
}
