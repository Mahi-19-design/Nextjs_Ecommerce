import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STORE_CATEGORIES } from "@/lib/constants";
import { INITIAL_PRODUCTS } from "@/lib/data/catalog";
import { slugifyCategory } from "@/lib/format";

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Shop by Category
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Explore every department and subcategory across the NovaCart catalog.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STORE_CATEGORIES.map((category) => {
          const catCount = INITIAL_PRODUCTS.filter(
            (p) => p.isActive && slugifyCategory(p.category) === category.slug
          ).length;

          return (
            <div
              key={category.slug}
              className={`rounded-2xl border border-slate-200 bg-gradient-to-br ${category.accent} p-6 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900">
                    {category.name}
                  </h2>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {catCount} items
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {category.description}
                </p>

                <div className="mt-5 space-y-2">
                  {category.subCategories.map((sub) => {
                    const subCount = INITIAL_PRODUCTS.filter(
                      (p) =>
                        p.isActive &&
                        slugifyCategory(p.category) === category.slug &&
                        slugifyCategory(p.subCategory) === sub.slug
                    ).length;

                    return (
                      <Link
                        key={sub.slug}
                        href={`/categories/${category.slug}/${sub.slug}`}
                        className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:border-sky-400 hover:text-sky-700 transition-colors"
                      >
                        <span>{sub.name}</span>
                        <span className="text-xs text-slate-500">{subCount}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <Link
                href={`/categories/${category.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-sky-700"
              >
                View all {category.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
