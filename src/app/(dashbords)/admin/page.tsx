import { Suspense } from "react";
import { lusitana } from "@/styles/fonts";
import CardWrapper from "@/app/components/dashboard/admin/cards";
import LatestUsers from "@/app/components/dashboard/admin/latest-users";
import RevenueChart from "@/app/components/dashboard/admin/revenue-chart";
import {
  CardsSkeleton,
  RevenueChartSkeleton,
  LatestUsersSkeleton,
} from "@/app/components/dashboard/admin/skeletons";

export default async function Page() {
  return (
    <main>
      <h1 className={`${lusitana.className} mb-4 text-xl md:text-2xl`}>
        Dashboard
      </h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Suspense fallback={<CardsSkeleton />}>
          <CardWrapper />
        </Suspense>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-8">
        <Suspense fallback={<RevenueChartSkeleton />}>
          <RevenueChart />
        </Suspense>
        <Suspense fallback={<LatestUsersSkeleton />}>
          <LatestUsers />
        </Suspense>
      </div>
    </main>
  );
}
