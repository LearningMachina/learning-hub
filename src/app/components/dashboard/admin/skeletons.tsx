import { VenusIcon, MarsIcon } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/app/components/ui/card";

// Loading animation
const shimmer =
  "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent";

export function CardSkeleton() {
  return (
    <Card
      className={`${shimmer} relative overflow-hidden rounded-xl bg-card p-0 shadow-sm`}
    >
      <CardHeader className="flex p-5 bg-muted rounded-t-xl m-0">
        <div className="h-5 w-5 rounded-md bg-muted-foreground" />
        <div className="ml-2 h-6 w-16 rounded-md bg-muted-foreground text-sm font-medium" />
      </CardHeader>
      <CardContent className="flex items-center justify-center truncate rounded-xl  px-4 py-8 text-center text-2xl">
        <div className="h-7 w-20 rounded-md bg-muted-foreground" />
      </CardContent>
    </Card>
  );
}

export function CardsSkeleton() {
  return (
    <>
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </>
  );
}

export function RevenueChartSkeleton() {
  return (
    <div className={`${shimmer} relative w-full overflow-hidden md:col-span-4`}>
      <div className="mb-4 h-8 w-36 rounded-md bg-muted" />
      <div className="rounded-xl p-4 border border-border bg-card text-card-foreground">
        <div className="sm:grid-cols-13 mt-0 grid h-[410px] grid-cols-12 items-end gap-2 rounded-md bg-accent p-4 md:gap-4" />
        <div className="flex items-center pb-2 pt-6">
          <div className="h-5 w-5 rounded-full bg-muted-foreground" />
          <div className="ml-2 h-4 w-20 rounded-md bg-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

export function UserSkeleton() {
  return (
    <div className="flex flex-row items-center justify-between border-b border-gray-100 py-4">
      <div className="flex items-center">
        <div className="mr-2 h-8 w-8 rounded-full bg-muted-foreground" />
        <div className="min-w-0">
          <div className="h-5 w-40 rounded-md bg-muted-foreground" />
          <div className="mt-2 h-4 w-12 rounded-md bg-muted-foreground" />
        </div>
      </div>
      <div className="mt-2 h-4 w-12 rounded-md bg-muted-foreground" />
    </div>
  );
}

export function LatestUsersSkeleton() {
  return (
    <div
      className={`${shimmer} relative flex w-full flex-col overflow-hidden md:col-span-4`}
    >
      <div className="mb-4 h-8 w-36 rounded-md bg-accent text-foreground" />
      <div className="flex grow flex-col justify-between rounded-xl bg-card p-4">
        <div className="bg-muted h-[410px] rounded-md px-6">
          <UserSkeleton />
          <UserSkeleton />
          <UserSkeleton />
          <UserSkeleton />
          <UserSkeleton />
        </div>
        <div className="flex items-center pb-2 pt-6">
          <div className="h-5 w-5 rounded-full bg-muted-foreground" />
          <div className="ml-2 h-4 w-20 rounded-md bg-muted-foreground text-foreground" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardSkeleton() {
  return (
    <>
      <div
        className={`${shimmer} relative mb-4 h-8 w-36 overflow-hidden rounded-md bg-accent text-foreground`}
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-8">
        <RevenueChartSkeleton />
        <LatestUsersSkeleton />
      </div>
    </>
  );
}
