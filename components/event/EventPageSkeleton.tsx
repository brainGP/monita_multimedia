import { Skeleton } from "@/components/event/Skeleton";

function SectionSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <section className="space-y-5 py-10" aria-hidden="true">
      <Skeleton className="mx-auto h-10 w-2/3 max-w-sm" />
      {children}
    </section>
  );
}

export function EventPageSkeleton() {
  return (
    <div role="status" aria-label="Арга хэмжээний мэдээлэл ачаалж байна" aria-busy="true" className="space-y-4 pb-20">
      <span className="sr-only">Мэдээлэл ачаалж байна</span>

      <section className="flex min-h-[70vh] flex-col items-center justify-center gap-5 py-14" aria-hidden="true">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-14 w-4/5 max-w-2xl" />
        <Skeleton className="h-5 w-3/5 max-w-md" />
        <Skeleton className="h-32 w-32 rounded-full" />
        <div className="flex gap-2"><Skeleton className="h-16 w-16 rounded-2xl" /><Skeleton className="h-16 w-16 rounded-2xl" /><Skeleton className="h-16 w-16 rounded-2xl" /></div>
        <Skeleton className="h-11 w-36 rounded-full" />
      </section>

      <SectionSkeleton>
        <div className="mx-auto grid max-w-4xl gap-3 md:grid-cols-[1fr_auto]" aria-hidden="true">
          <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
          <Skeleton className="mx-auto h-72 w-72 rounded-2xl" />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="mx-auto max-w-3xl space-y-3 rounded-3xl border border-white/10 bg-white/[.025] p-4" aria-hidden="true">
          <Skeleton className="aspect-[16/8] w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <div className="flex justify-center gap-3"><Skeleton className="h-10 w-36 rounded-full" /><Skeleton className="h-10 w-40 rounded-full" /></div>
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <Skeleton className="mx-auto h-16 w-64" />
        <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-white/10 bg-white/[.025] p-6" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-8 rounded-lg" />)}
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <Skeleton className="mx-auto h-12 w-32" />
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[.025] p-7" aria-hidden="true">
          <Skeleton className="mx-auto h-8 w-40" />
          <Skeleton className="mx-auto mt-4 h-20 w-20 rounded-full" />
          <Skeleton className="mx-auto mt-4 h-5 w-3/4" />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="mx-auto max-w-2xl space-y-4 rounded-3xl border border-white/10 bg-white/[.025] p-7" aria-hidden="true">
          <Skeleton className="mx-auto h-10 w-1/2" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[.025] p-7" aria-hidden="true">
          <Skeleton className="h-36 w-36 rounded-full" />
          <Skeleton className="h-11 w-44 rounded-full" />
        </div>
      </SectionSkeleton>
    </div>
  );
}
