import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Undo2 } from "lucide-react";
import { STORE_CATEGORIES } from "@/lib/constants";
import { INITIAL_PRODUCTS } from "@/lib/data/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { SectionWrapper } from "@/components/store/SectionWrapper";

export default function HomePage() {
  const activeProducts = INITIAL_PRODUCTS.filter((p) => p.isActive);
  const featuredProducts = activeProducts.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = activeProducts.slice(0, 4);

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.22),_transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
              New Season Collection
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Precision gear for work, travel, and everyday living.
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              Discover flagship electronics, weatherproof outerwear, and modern
              workspace essentials—delivered across India with Cash on Delivery
              and 7-day easy returns.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Explore Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Free Express Shipping
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Complimentary shipping on all orders above ₹999.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Cash on Delivery
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Pay securely at your doorstep with real-time order tracking.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <Undo2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                7-Day Easy Returns
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Request returns directly from your order page within 7 days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Jump directly into curated departments.
            </p>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-sky-700 hover:text-sky-800"
          >
            All Categories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STORE_CATEGORIES.map((category) => (
            <div
              key={category.slug}
              className={`rounded-2xl border border-slate-200 bg-gradient-to-br ${category.accent} p-6 flex flex-col justify-between`}
            >
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {category.name}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {category.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {category.subCategories.map((sub) => (
                    <Link
                      key={sub.slug}
                      href={`/categories/${category.slug}/${sub.slug}`}
                      className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 hover:border-sky-400 hover:text-sky-700 transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href={`/categories/${category.slug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-sky-700"
              >
                Explore {category.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products (Client wrapper wrapping server-rendered children) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionWrapper
          title="Featured Picks"
          subtitle="Top-rated gear handpicked by our merchandising team."
          action={
            <Link
              href="/products?sort=rating"
              className="text-sm font-semibold text-sky-700 hover:text-sky-800"
            >
              View top rated &rarr;
            </Link>
          }
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </SectionWrapper>
      </div>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              New Arrivals
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Fresh additions to the NovaCart catalog.
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-sky-700 hover:text-sky-800"
          >
            Browse all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
