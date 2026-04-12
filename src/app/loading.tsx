import DashboardSkeleton from "@/app/components/dashboard/admin/skeletons";

export default function Loading() {
  //return <DashboardSkeleton />;

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-6">
        {/* Spinner */}
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-4 border-muted border-t-primary animate-spin" />
        </div>

        {/* Texte */}
        <p className="text-sm text-muted-foreground tracking-wide animate-pulse">
          Loading your experience...
        </p>
      </div>
    </div>
  );
}
