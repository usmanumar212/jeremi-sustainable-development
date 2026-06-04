import { Link, useLocation } from "wouter";
import { Menu, X, Phone, Mail, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useRef, createContext, useContext } from "react";
import { ProgressRail } from "@/components/floating-ui";
import { BeforeYouBuild } from "@/components/before-you-build";
import { useGetSiteSettings, getGetSiteSettingsQueryKey } from "@workspace/api-client-react";

import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";

export const MenuOpenContext = createContext(false);
export const useMenuOpen = () => useContext(MenuOpenContext);

const navLinks = [
  { num: "01", name: "Home", href: "/", image: "/images/hero.png", caption: "Designing the Future" },
  { num: "02", name: "About", href: "/about", image: "/images/project-2.png", caption: "Rooted in Africa" },
  { num: "03", name: "Projects", href: "/projects", image: "/images/project-1.png", caption: "Victoria Island Transformation" },
  { num: "04", name: "Sustainability & Innovation", href: "/sustainability", image: "/images/project-3.png", caption: "Future-Ready Communities" },
  { num: "05", name: "Partnerships & Investment", href: "/partnerships", image: "/images/insight-2.png", caption: "Building Together" },
  { num: "06", name: "Insights", href: "/insights", image: "/images/insight-1.png", caption: "Thinking Ahead" },
  { num: "07", name: "Contact", href: "/contact", image: "/images/insight-3.png", caption: "Let's Talk" },
];

const DEFAULT_CAROUSEL_MSGS = [
  "Real Estate · Infrastructure · Industry · Advisory",
  "Sustainable Development Across Nigeria",
  "Designing Africa's Next Generation of Growth",
  "Building Tomorrow's Communities Today",
  "6 Active Cities · 10+ Projects in Pipeline",
];

const GREEN = "#1F7A3A";
const GREEN_BRIGHT = "#3DA84A";

const easeOut = [0.22, 1, 0.36, 1] as const;
const easeInOut = [0.76, 0, 0.24, 1] as const;

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isHome = location === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  // inHero: true while the user is still inside the home-page hero viewport
  const [inHero, setInHero] = useState(isHome);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Carousel band — always visible, hidden only when the full-screen menu is open
  const carouselVisible = !isMenuOpen;
  const [carouselIdx, setCarouselIdx] = useState(0);
  const { data: siteSettings } = useGetSiteSettings({
    query: { queryKey: getGetSiteSettingsQueryKey(), staleTime: 60_000 },
  });
  const carouselMessages = siteSettings?.carouselMessages?.length
    ? siteSettings.carouselMessages
    : DEFAULT_CAROUSEL_MSGS;
  const { scrollY } = useScroll();
  // scrollY still used only to keep the hook; no conditional carousel logic needed
  useMotionValueEvent(scrollY, "change", () => {});
  useEffect(() => {
    const t = setInterval(() => setCarouselIdx((i) => (i + 1) % carouselMessages.length), 4000);
    return () => clearInterval(t);
  }, [carouselMessages.length]);
  useEffect(() => {
    if (carouselIdx >= carouselMessages.length) setCarouselIdx(0);
  }, [carouselMessages.length, carouselIdx]);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      if (isHome) setInHero(window.scrollY < window.innerHeight * 0.75);
    };
    setIsScrolled(window.scrollY > 50);
    setInHero(isHome && window.scrollY < window.innerHeight * 0.75);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        return;
      }
      if (e.key !== "Tab" || !overlayRef.current) return;
      const focusables = overlayRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const prevOpen = useRef(false);
  useEffect(() => {
    if (isMenuOpen && !prevOpen.current) {
      prevOpen.current = true;
    } else if (!isMenuOpen && prevOpen.current) {
      prevOpen.current = false;
      menuButtonRef.current?.focus();
    }
  }, [isMenuOpen]);

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : Math.max(0, navLinks.findIndex((l) => l.href === location));
  const activeLink = navLinks[activeIdx] ?? navLinks[0];

  const carouselPrev = () => setCarouselIdx((i) => (i - 1 + carouselMessages.length) % carouselMessages.length);
  const carouselNext = () => setCarouselIdx((i) => (i + 1) % carouselMessages.length);

  return (
    <MenuOpenContext.Provider value={isMenuOpen}>
    <div className="min-h-screen flex flex-col font-sans">
      {/* ── Header carousel band ── */}
      <AnimatePresence>
        {carouselVisible && !isMenuOpen && (
          <motion.div
            key="carousel-band"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 36, opacity: inHero ? 0 : 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: easeOut }}
            className="fixed top-0 left-0 right-0 z-[45] overflow-hidden pointer-events-none"
            style={{ background: GREEN, pointerEvents: inHero ? "none" : "auto" }}
          >
            <div className="h-9 flex items-center justify-between px-4 md:px-8 gap-4">
              <button
                onClick={carouselPrev}
                aria-label="Previous message"
                className="shrink-0 size-6 grid place-items-center text-white/60 hover:text-white transition-colors rounded"
              >
                <ChevronLeft size={13} strokeWidth={2.5} />
              </button>
              <AnimatePresence mode="wait">
                <motion.span
                  key={carouselIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.28em] text-white/90 truncate"
                >
                  {carouselMessages[carouselIdx]}
                </motion.span>
              </AnimatePresence>
              <button
                onClick={carouselNext}
                aria-label="Next message"
                className="shrink-0 size-6 grid place-items-center text-white/60 hover:text-white transition-colors rounded"
              >
                <ChevronRight size={13} strokeWidth={2.5} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header
        className={`fixed w-full z-[60] transition-all duration-500 ${
          isMenuOpen
            ? "bg-transparent border-transparent shadow-none py-3"
            : inHero
              ? "bg-transparent border-transparent shadow-none py-3"
              : "bg-background/95 backdrop-blur-md border-b border-border shadow-sm py-2"
        }`}
        style={{ top: carouselVisible && !isMenuOpen && !inHero ? 36 : 0 }}
      >
        <div className="container mx-auto px-6 md:px-12 flex items-center justify-between relative">
          <Link href="/" className="flex items-center relative z-50" aria-label="Jeremi Sustainable Development Company, Home">
            <motion.img
              src="/images/logo-full.png"
              alt="Jeremi Sustainable Development Company"
              className={`h-[68px] w-auto transition-[filter] duration-500 ${
                isMenuOpen || inHero ? "brightness-0 invert" : ""
              }`}
              draggable={false}
              animate={{
                y:      [0, -6, 1, -4, 0, -2, 0],
                rotate: [0, -2.5, 2, -1.5, 1, -0.5, 0],
                scale:  [1, 1.04, 1, 1.02, 1, 1.01, 1],
              }}
              transition={{
                duration: 2.2,
                delay: 3,
                repeat: Infinity,
                repeatDelay: 8,
                ease: "easeInOut",
              }}
            />
          </Link>

          {/* Centre brand name */}
          <span
            className={`absolute left-1/2 -translate-x-1/2 hidden md:block text-[8px] font-bold tracking-[0.32em] uppercase pointer-events-none select-none transition-colors duration-500 ${
              isMenuOpen || inHero ? "text-white/65" : "text-foreground/50"
            }`}
          >
            Jeremi Sustainable Development Company
          </span>

          {/* Right cluster: contact icons + menu */}
          <div className="relative z-50 flex items-center gap-2">

            {/* ── Email icon ── */}
            <motion.a
              href="mailto:info@jeremi.ltd"
              aria-label="Email us"
              whileHover={{ scale: 1.1, color: GREEN_BRIGHT }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center justify-center w-9 h-9 transition-colors duration-300 ${
                isMenuOpen || inHero ? "text-white/70" : "text-foreground/60"
              }`}
            >
              <Mail size={15} strokeWidth={2} />
            </motion.a>

            {/* ── Phone ── */}
            <motion.a
              href="tel:+2349114499999"
              aria-label="Call us"
              whileHover={{ scale: 1.1, color: GREEN_BRIGHT }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center justify-center w-9 h-9 transition-colors duration-300 ${
                isMenuOpen || inHero ? "text-white/70" : "text-foreground/60"
              }`}
            >
              <Phone size={15} strokeWidth={2} />
            </motion.a>

            {/* ── WhatsApp icon ── */}
            <motion.a
              href="https://wa.me/2349114499999"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              whileHover={{ scale: 1.1, color: GREEN_BRIGHT }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center justify-center w-9 h-9 transition-colors duration-300 ${
                isMenuOpen || inHero ? "text-white/70" : "text-foreground/60"
              }`}
            >
              {/* WhatsApp SVG */}
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-[15px] h-[15px]">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </motion.a>

            {/* ── Menu button ── */}
            <button
              ref={menuButtonRef}
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="primary-menu"
              className={`flex items-center gap-3 group ml-1 focus:outline-none focus-visible:outline-none ${
                isMenuOpen || inHero ? "text-[#FAF7F2]" : "text-foreground"
              }`}
            >
              <span className="hidden sm:inline text-xs tracking-[0.25em] uppercase font-medium transition-opacity">
                {isMenuOpen ? "Close" : "Menu"}
              </span>
              <span className="relative w-10 h-10 flex items-center justify-center rounded-full border border-current/30 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  {isMenuOpen ? (
                    <motion.span
                      key="x"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.3, ease: easeOut }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <X size={18} strokeWidth={1.5} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.3, ease: easeOut }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Menu size={18} strokeWidth={1.5} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Smart advisory pill */}
      <BeforeYouBuild
        inHero={inHero}
        carouselVisible={carouselVisible}
        isMenuOpen={isMenuOpen}
      />

      {/* Fullscreen Cinematic Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="menu-overlay"
            ref={overlayRef}
            id="primary-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Primary navigation"
            className="fixed inset-0 z-50 bg-[#1C1916] text-[#FAF7F2] font-sans overflow-hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.85, ease: easeInOut }}
          >
            <motion.div
              className="absolute inset-0 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(107,84,64,0.18), transparent 55%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.04), transparent 50%)",
              }}
            />

            <div className="relative h-full w-full flex flex-col pt-24 md:pt-28">
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                <div className="w-full lg:w-1/2 h-full flex flex-col justify-center px-6 md:px-12 xl:px-24 lg:border-r border-white/10 overflow-y-auto">
                  <motion.span
                    className="text-[10px] tracking-[0.4em] uppercase text-white/40 mb-6 md:mb-10 block"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.4, delay: 0.55, ease: easeOut }}
                  >
                    Navigate
                  </motion.span>

                  <nav className="flex flex-col w-full">
                    {navLinks.map((link, i) => {
                      const isActive = link.href === location;
                      const isHovered = hoveredIdx === i;
                      return (
                        <motion.div
                          key={link.href}
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 20, transition: { duration: 0.25, ease: easeOut } }}
                          transition={{
                            duration: 0.6,
                            delay: 0.45 + i * 0.06,
                            ease: easeOut,
                          }}
                          onMouseEnter={() => setHoveredIdx(i)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="relative"
                        >
                          <Link
                            href={link.href}
                            ref={i === 0 ? firstLinkRef : undefined}
                            onClick={() => setIsMenuOpen(false)}
                            onFocus={() => setHoveredIdx(i)}
                            onBlur={() => setHoveredIdx((v) => (v === i ? null : v))}
                            aria-current={isActive ? "page" : undefined}
                            className={`group relative flex items-baseline py-4 md:py-5 border-b border-white/10 last:border-0 overflow-hidden outline-none focus-visible:outline-none focus:outline-none ${
                              isHovered || isActive ? "text-white" : "text-white/40"
                            } transition-colors duration-500`}
                          >
                            <span className="text-[11px] tracking-[0.3em] font-light mr-6 md:mr-10 opacity-60 shrink-0 w-6">
                              {link.num}
                            </span>

                            <motion.span
                              aria-hidden
                              className="absolute left-0 top-1/2 h-[2px] origin-left"
                              style={{ background: GREEN_BRIGHT }}
                              initial={false}
                              animate={{
                                width: isHovered || isActive ? 24 : 0,
                                opacity: isHovered || isActive ? 1 : 0,
                                x: isHovered || isActive ? -32 : -48,
                                y: "-50%",
                              }}
                              transition={{ duration: 0.45, ease: easeOut }}
                            />

                            <motion.span
                              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.05] inline-block"
                              style={{ fontFamily: "'Syne', sans-serif", fontWeight: 500 }}
                              initial={false}
                              animate={{ x: isHovered || isActive ? 12 : 0 }}
                              transition={{ duration: 0.5, ease: easeOut }}
                            >
                              {link.name}
                            </motion.span>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </nav>
                </div>

                <motion.div
                  className="hidden lg:flex w-1/2 h-full p-12 xl:p-20 flex-col justify-between relative"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, delay: 0.5, ease: easeOut }}
                >
                  <div className="relative w-full h-[70%] overflow-hidden border border-white/10">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeLink.href}
                        className="absolute inset-0"
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.02 }}
                        transition={{ duration: 0.7, ease: easeOut }}
                      >
                        <img
                          src={activeLink.image}
                          alt=""
                          className="w-full h-full object-cover"
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916] via-[#1C1916]/30 to-transparent" />
                      </motion.div>
                    </AnimatePresence>

                    <div className="absolute bottom-6 left-6 right-6 pointer-events-none">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeLink.href + "-cap"}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.45, ease: easeOut }}
                        >
                          <span className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2 block">
                            {activeLink.num} / Preview
                          </span>
                          <h3
                            className="text-2xl xl:text-3xl text-white leading-tight"
                            style={{ fontFamily: "'Syne', sans-serif" }}
                          >
                            {activeLink.caption}
                          </h3>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  <motion.div
                    className="mt-8 pt-8 flex flex-wrap gap-6 justify-between items-end border-t border-white/10"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, delay: 0.7, ease: easeOut }}
                  >
                    <div className="space-y-2 text-sm text-white/60 font-light">
                      <p className="flex items-center gap-3">
                        <Phone className="w-4 h-4" style={{ color: GREEN_BRIGHT }} /> +234 911 449 9999
                      </p>
                      <p className="flex items-center gap-3">
                        <Mail className="w-4 h-4" style={{ color: GREEN_BRIGHT }} /> info@jeremi.ltd
                      </p>
                      <p className="flex items-center gap-3">
                        <MapPin className="w-4 h-4" style={{ color: GREEN_BRIGHT }} /> Wumba District, Abuja
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] tracking-[0.35em] uppercase text-white/40 mb-3">
                        Follow
                      </p>
                      <div className="flex gap-5 text-sm text-white/80">
                        <a href="https://www.linkedin.com/company/jeremi-development/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">LinkedIn</a>
                        <a href="https://www.instagram.com/jeremi_dcl/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              <motion.div
                className="shrink-0 px-6 md:px-12 xl:px-24 py-6 border-t border-white/10 flex flex-wrap justify-between items-center gap-4 text-[10px] tracking-[0.3em] uppercase text-white/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.85, ease: easeOut }}
              >
                <span>Jeremi Sustainable Development Company, {new Date().getFullYear()}</span>
                <span className="hidden md:inline">Designing the Future of Sustainable Development in Africa</span>
                <span>Lagos · Abuja · Pan-African</span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProgressRail />
      <main className="flex-1">{children}</main>

      <footer className="bg-foreground text-background py-16">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div>
              <p className="text-background/70 text-sm leading-relaxed max-w-xs">
                Designing the Future of Sustainable Development in Africa.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-background/50">Explore</h4>
              <ul className="space-y-3">
                <li><Link href="/about" className="text-background/80 hover:text-white text-sm transition-colors">About Us</Link></li>
                <li><Link href="/projects" className="text-background/80 hover:text-white text-sm transition-colors">Projects</Link></li>
                <li><Link href="/sustainability" className="text-background/80 hover:text-white text-sm transition-colors">Sustainability</Link></li>
                <li><Link href="/insights" className="text-background/80 hover:text-white text-sm transition-colors">Insights</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-background/50">Contact</h4>
              <ul className="space-y-3">
                <li className="text-background/80 text-sm">Plot 135 Cadastral Zone C10, Wumba District, Abuja, Nigeria</li>
                <li><a href="mailto:info@jeremi.ltd" className="text-background/80 hover:text-white text-sm transition-colors">info@jeremi.ltd</a></li>
                <li className="text-background/80 text-sm">+234 911 449 9999</li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-background/50">Social</h4>
              <ul className="space-y-3">
                <li><a href="https://www.linkedin.com/company/jeremi-development/" target="_blank" rel="noopener noreferrer" className="text-background/80 hover:text-white text-sm transition-colors">LinkedIn</a></li>
                <li><a href="https://www.instagram.com/jeremi_dcl/" target="_blank" rel="noopener noreferrer" className="text-background/80 hover:text-white text-sm transition-colors">Instagram</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-background/10 text-center md:text-left text-background/50 text-xs flex flex-col md:flex-row justify-between items-center gap-4">
            <p>&copy; {new Date().getFullYear()} Jeremi Sustainable Development Company. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </MenuOpenContext.Provider>
  );
}
