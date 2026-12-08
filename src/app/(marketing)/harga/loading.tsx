import { Skeleton } from "@/components/ui/skeleton";

export default function HargaLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl space-y-3 text-center">
        <Skeleton className="mx-auto h-4 w-36" />
        <Skeleton className="mx-auto h-10 w-72" />
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <Skeleton className="h-[440px] w-full" />
        <Skeleton className="h-[440px] w-full" />
        <Skeleton className="h-[440px] w-full" />
      </div>
    </div>
  );
}
