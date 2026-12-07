"use client";

import type { ReactNode } from "react";

interface SectionWrapperProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Client wrapper component that renders server-rendered content via children,
 * providing interactive container styling and transitions without turning children into Client Components.
 */
export function SectionWrapper({
  title,
  subtitle,
  action,
  children,
  className = "",
}: SectionWrapperProps) {
  return (
    <section className={`rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs ${className}`}>
      {(title || subtitle || action) && (
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {title && (
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
