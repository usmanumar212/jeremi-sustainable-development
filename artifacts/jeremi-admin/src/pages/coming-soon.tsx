import { AdminLayout } from "@/components/layout/AdminLayout";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <div className="flex h-[400px] shrink-0 items-center justify-center rounded-md border border-dashed">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
            <h3 className="mt-4 text-lg font-semibold">Page in development</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              This module is currently being built.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
