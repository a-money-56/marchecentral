import { Skeleton } from "@/components/ui/skeleton";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export default function RechercheLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {/* Skeleton des filtres */}
        <div className="mb-6 rounded-lg border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <Skeleton className="h-10 sm:col-span-2 lg:col-span-2" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        </div>

        {/* Skeleton des résultats */}
        <div className="mb-4">
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}