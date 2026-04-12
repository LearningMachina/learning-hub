import { Delete, Update } from "@/app/components/users/user-buttons";
import Gender from "@/app/components/users/gender";
import Status from "@/app/components/users/status";
import IsOnline from "@/app/components/users/is-online";
import { fetchFilteredUsers } from "@/models/UserRepository";
import { formatDateToLocal } from "@/services/Date";
import { formatCurrency } from "@/services/Number";
import Image from "next/image";
import { User } from "@/models/entities/User";
import UsersDirectoryUI from "./show-users";

export default async function Users({
  query,
  currentPage,
}: {
  query: string;
  currentPage: number;
}) {
  const entities = await fetchFilteredUsers(query, currentPage);

  return (
    <>
      <UsersDirectoryUI users={entities} />
    </>
  );
}
