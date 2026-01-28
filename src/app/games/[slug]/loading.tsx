import { Skeleton } from "@/components/ui/skeleton";

export default function GameLoading(): React.ReactElement {
  return (
    <main className="flex h-screen flex-col">
      {/* Header skeleton - matches Header.tsx: py-2, h-12 logo */}
      <header className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <Skeleton className="h-12 w-36" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </header>

      {/* Content skeleton */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat panel skeleton (hidden on mobile) - LEFT side */}
        <div className="hidden w-96 flex-shrink-0 border-r md:flex md:flex-col">
          {/* Back button section - matches ChatPanel px-4 py-3 */}
          <div className="border-b border-stone-200 px-4 py-3">
            <Skeleton className="h-5 w-16" />
          </div>

          {/* Title section - matches ChatPanel p-4 with h2 */}
          <div className="border-b border-stone-200 p-4">
            <Skeleton className="h-7 w-32" />
          </div>

          {/* Center content - empty state placeholder */}
          <div className="flex flex-1 items-center justify-center p-4">
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="flex flex-col items-center gap-1">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-44" />
              </div>
              <Skeleton className="h-5 w-5" />
            </div>
          </div>

          {/* Input section - matches ChatPanel border-t p-4, h-16 input */}
          <div className="border-t border-stone-200 p-4">
            <Skeleton className="h-16 w-full rounded-[20px]" />
          </div>
        </div>

        {/* PDF viewer skeleton - RIGHT side */}
        <div className="flex-1 bg-muted/30 p-4">
          <div className="mx-auto max-w-3xl space-y-4">
            <Skeleton className="aspect-[8.5/11] w-full rounded-lg" />
            <Skeleton className="aspect-[8.5/11] w-full rounded-lg" />
          </div>
        </div>
      </div>
    </main>
  );
}
