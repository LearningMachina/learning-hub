import { deleteUserAction } from "@/actions/UserActions";
import { PencilIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export function Create() {
  return (
    <Link
      href="/admin/users/create"
      //className="flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      className="flex py-3 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="hidden md:block">Create User</span>{" "}
      <PlusIcon className="h-5 md:ml-4" />
    </Link>
  );
}

export function Update({ id }: { id: string }) {
  return (
    <Link
      href={`/admin/users/${id}/edit`}
      //className="rounded-md border p-2 hover:bg-gray-100"
      className="inline-flex items-center rounded-lg border border-border bg-background p-2 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <PencilIcon className="w-5" />
    </Link>
  );
}

export function Delete({ id }: { id: string }) {
  const deleteActionWithId = deleteUserAction.bind(null, id);

  return (
    <form action={deleteActionWithId}>
      <button
        type="submit"
        //</form>className="rounded-md border p-2 hover:bg-gray-100"
        className="inline-flex items-center rounded-lg border border-border bg-background p-2 text-destructive transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">Delete</span>
        <TrashIcon className="w-5" />
      </button>
    </form>
  );
}
