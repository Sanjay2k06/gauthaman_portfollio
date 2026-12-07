"use client";

import * as React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROFILE } from "@/data/portfolioData";

export interface StaggeredMenuItem {
  label: string;
  to: string;
  ariaLabel?: string;
}

export interface StaggeredMenuProps {
  items: StaggeredMenuItem[];
  className?: string;
}

export function StaggeredMenu({ items, className }: StaggeredMenuProps) {
  const [open, setOpen] = React.useState(false);
  const location = useLocation();

  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      {/* Minimal Floating Header (Top-right Menu trigger only) */}
      <header
        className={cn(
          "cinema-stagger-header pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-end px-6 py-5 transition-all duration-700 md:px-10",
          className
        )}
      >
        <div className="pointer-events-auto flex items-center">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-black/20 px-4 py-2 text-xs font-bold italic uppercase tracking-[0.14em] backdrop-blur-md transition-colors duration-300",
              open
                ? "bg-[#0b0b0e] text-[#fbe4d2]"
                : "bg-[#fbe4d2]/88 text-[#0b0b0e] hover:bg-[#0b0b0e] hover:text-[#fbe4d2]"
            )}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <motion.span
              animate={{ rotate: open ? 45 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="inline-flex items-center justify-center"
            >
              <Plus size={16} />
            </motion.span>
          </button>
        </div>
      </header>

      {/* Staggered Multi-Layer Slide-In Navigation Panel */}
      <AnimatePresence>
        {open && (
          <div
            id="staggered-menu-panel"
            className="fixed inset-0 z-40 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0 }}
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-full max-w-[540px] bg-[#f5d0b5]"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-full max-w-[540px] bg-[#0b0b0e]"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
              className="relative flex h-full w-full max-w-[540px] flex-col justify-between overflow-y-auto bg-[#fbe4d2] px-8 pb-10 pt-28 text-[#0b0b0e] shadow-[-30px_0_80px_rgba(0,0,0,0.25)] sm:px-12"
            >
              <nav aria-label="Primary Navigation">
                <ul className="grid gap-3">
                  {items.map((item, idx) => {
                    const isActive =
                      item.to === "/"
                        ? location.pathname === "/"
                        : location.pathname.startsWith(item.to);

                    return (
                      <li key={item.to} className="overflow-hidden">
                        <motion.div
                          initial={{ y: "110%", rotate: 3, opacity: 0 }}
                          animate={{ y: 0, rotate: 0, opacity: 1 }}
                          exit={{ y: "80%", opacity: 0 }}
                          transition={{
                            duration: 0.55,
                            ease: [0.22, 1, 0.36, 1],
                            delay: 0.22 + idx * 0.065,
                          }}
                        >
                          <NavLink
                            to={item.to}
                            end={item.to === "/"}
                            aria-label={item.ariaLabel ?? item.label}
                            onClick={() => setOpen(false)}
                            className="group flex items-baseline gap-4 py-1.5"
                          >
                            <span className="text-xs font-bold italic tracking-widest text-[#524139]">
                              0{idx + 1}
                            </span>
                            <span
                              className={cn(
                                "text-4xl font-extrabold italic uppercase tracking-tight transition-all duration-300 group-hover:translate-x-2 sm:text-5xl",
                                isActive
                                  ? "text-[#0b0b0e] underline decoration-2 underline-offset-8"
                                  : "text-[#0b0b0e]/75 group-hover:text-[#0b0b0e]"
                              )}
                            >
                              {item.label}
                            </span>
                          </NavLink>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: 0.48 }}
                className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/15 pt-6"
              >
                <div>
                  <p className="text-[11px] font-bold italic uppercase tracking-[0.16em] text-[#524139]">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-medium italic text-[#0b0b0e]">
                    {PROFILE.availability}
                  </p>
                </div>
                <a
                  href={PROFILE.legacyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold italic uppercase tracking-wider text-[#0b0b0e] hover:underline"
                >
                  Original Portfolio <ArrowUpRight size={14} />
                </a>
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default StaggeredMenu;
