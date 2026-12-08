import Link from "next/link";
import { notFound } from "next/navigation";
import { STORE_CATEGORIES } from "@/lib/constants";
import { getCachedProductList } from "@/lib/data/storefront-cache";
import { ProductCard } from "@/components/store/ProductCard";

export async function generateStaticParams() {
  const paths: { slug: string[] }[] = [];
  for (const cat of STORE_CATEGORIES) {
    paths.push({ slug: [cat.slug] });
    for (const sub of cat.subCategories) {
      paths.push({ slug: [cat.slug, sub.slug] });
    }
  }
  return paths;
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [categorySlug, subCategorySlug] = slug;

  const category = STORE_CATEGORIES.find((c) => c.slug === categorySlug);
  if (!category) {
    notFound();
  }

  const subCategory = subCategorySlug
    ? category.subCategories.find((s) => s.slug === subCategorySlug)
    : undefined;

  if (subCategorySlug && !subCategory) {
    notFound();
  }

  const { items } = await getCachedProductList({
    category: category.name,
    subCategory: subCategory?.name ?? "",
    limit: 50,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/categories" className="hover:text-slate-900">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${category.slug}`}
          className={subCategory ? "hover:text-slate-900" : "font-semibold text-slate-900"}
        >
          {category.name}
        </Link>
        {subCategory && (
          <>
            <span>/</span>
            <span className="font-semibold text-slate-900">{subCategory.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {subCategory ? `${category.name} / ${subCategory.name}` : category.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {subCategory ? subCategory.description : category.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/categories/${category.slug}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !subCategory
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            All {category.name}
          </Link>
          {category.subCategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categories/${category.slug}/${sub.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                sub.slug === subCategory?.slug
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-600">
            No active products in this category right now.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
