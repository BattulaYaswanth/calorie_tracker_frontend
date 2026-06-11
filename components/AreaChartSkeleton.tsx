"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function AreaChartSkeleton() {
  return (
    // Matches your exact height (h-87.5 = 350px) and width constraints
    <div className="h-87.5 w-full flex flex-col justify-between p-4 relative overflow-hidden">
      
      {/* Chart Plot Area Mock */}
      <div className="flex-1 w-full flex flex-col justify-between relative">
        
        {/* Horizontal Grid Lines (Simulating CartesianGrid vertical={false}) */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
          <div className="border-b border-dashed border-muted-foreground/20 w-full h-0" />
          <div className="border-b border-dashed border-muted-foreground/20 w-full h-0" />
          <div className="border-b border-dashed border-muted-foreground/20 w-full h-0" />
          <div className="border-b border-dashed border-muted-foreground/20 w-full h-0" />
          <div className="border-b border-dashed border-muted-foreground/20 w-full h-0" />
        </div>

        {/* Mock Line Chart Waveform */}
        <div className="absolute inset-x-0 top-1/4 bottom-1/4 flex items-center justify-center pointer-events-none">
          <svg
            className="w-full h-full text-muted/40 dark:text-muted/20 animate-pulse"
            viewBox="0 0 100 30"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 25 Q 20 5, 40 18 T 80 10 T 100 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        
      </div>

      {/* X-Axis Labels Placeholder (Simulating XAxis dates) */}
      <div className="h-6 mt-4 flex justify-between items-center px-4 border-t border-muted/20 pt-2">
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-3 w-10" />
      </div>

    </div>
  );
}