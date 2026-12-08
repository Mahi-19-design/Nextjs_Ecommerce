import { Suspense } from "react";
import { getCachedCatalogBrands } from "@/lib/data/storefront-cache";
import { ProductsSidebar } from "@/components/store/ProductsSidebar";

async function ProductsSidebarLoader() {
  const brands = await getCachedCatalogBrands();
  return <ProductsSidebar brands={brands} />;
}

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          }
        >
          <ProductsSidebarLoader />
        </Suspense>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
