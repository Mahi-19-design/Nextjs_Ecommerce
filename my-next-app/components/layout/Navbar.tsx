import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Heart } from "lucide-react";
import { NavLinks } from "./NavLinks";
import { CartBadge } from "./CartBadge";
import { UserMenu, type NavbarUser } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";

interface NavbarProps {
  user?: NavbarUser | null;
}

export function Navbar({ user = null }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/images/logo.svg"
              alt="NovaCart logo"
              width={148}
              height={34}
              priority
              className="h-8 w-auto"
            />
          </Link>
          <Suspense fallback={<div className="hidden md:block h-8 w-72" />}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="hidden sm:inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <CartBadge />
          <UserMenu user={user} />
          <Suspense fallback={<div className="md:hidden h-9 w-9" />}>
            <MobileMenu isLoggedIn={Boolean(user)} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
