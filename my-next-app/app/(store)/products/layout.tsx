import { Suspense } from "react";
import { getCatalogMeta } from "@/lib/data/catalog";
import { ProductsSidebar } from "@/components/store/ProductsSidebar";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { brands } = getCatalogMeta();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          }
        >
          <ProductsSidebar brands={brands} />
        </Suspense>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
