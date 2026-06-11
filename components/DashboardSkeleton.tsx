import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export default function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            {/* Title: AI Nutrition Tracker */}
            <Skeleton className="h-9 w-64" />
            {/* Subtitle */}
            <Skeleton className="h-4 w-48" />
          </div>
          {/* Log Meal Dialog Button */}
          <Skeleton className="h-10 w-32" />
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                {/* Metric Label */}
                <Skeleton className="h-4 w-32" />
                {/* Metric Icon */}
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent className="space-y-2">
                {/* Main Stat Value */}
                <Skeleton className="h-8 w-20" />
                {/* Context Subtext */}
                <Skeleton className="h-3 w-36" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Meals Section */}
        <div className="space-y-4">
          {/* Section Title: Recent Meals */}
          <Skeleton className="h-7 w-40" />

          {/* Meals Cards Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="overflow-hidden flex flex-col h-full">
                
                {/* Aspect-Video Image Container */}
                <div className="relative aspect-video w-full bg-muted">
                  <Skeleton className="h-full w-full rounded-none" />
                  {/* Absolute Badge Placeholder */}
                  <Skeleton className="absolute top-3 right-3 h-5 w-24 rounded-full bg-slate-300 dark:bg-zinc-700" />
                </div>

                {/* Card Header matching custom font spacing */}
                <CardHeader className="space-y-2">
                  {/* Food Name (Simulating 2 lines) */}
                  <div className="min-h-14 space-y-2">
                    <Skeleton className="h-5 w-[90%]" />
                    <Skeleton className="h-5 w-[60%]" />
                  </div>
                  {/* Quantity Description */}
                  <Skeleton className="h-4 w-1/3" />
                </CardHeader>

                {/* Card Content Placeholder */}
                <CardContent className="space-y-3 flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[85%]" />
                </CardContent>

                {/* Card Footer */}
                <CardFooter className="border-t pt-4 flex justify-between mt-auto">
                  {/* Confidence metrics text line */}
                  <Skeleton className="h-3 w-32" />
                </CardFooter>
                
              </Card>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}