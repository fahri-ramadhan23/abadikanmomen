import { Skeleton } from "@/components/ui/skeleton";

export default function TemaLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl space-y-3 text-center">
        <Skeleton className="mx-auto h-4 w-32" />
        <Skeleton className="mx-auto h-10 w-80" />
        <Skeleton className="mx-auto h-4 w-full" />
      </div>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        <Skeleton className="aspect-[3/4] w-full" />
        <Skeleton className="aspect-[3/4] w-full" />
        <Skeleton className="aspect-[3/4] w-full" />
      </div>
    </div>
  );
}
