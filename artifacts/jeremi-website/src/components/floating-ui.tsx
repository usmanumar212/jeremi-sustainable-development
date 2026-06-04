import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Instagram,
  Linkedin,
  Mail,
  X,
} from "lucide-react";

// Brand greens — pulled from the logo (forest J + leaf accent).
const GREEN = "#1F7A3A";
const GREEN_BRIGHT = "#3DA84A";

/* ------------------------------------------------------------------ */
/*  Right edge progress rail                                          */
/*  A long vertical track pinned to the right edge; the green fill    */
/*  grows from top → bottom as the user scrolls, so by the time you   */
/*  reach the page footer the entire rail is filled.                  */
/* ------------------------------------------------------------------ */
export function ProgressRail() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });
  // Convert 0→1 progress into a CSS scaleY (origin top).
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-3 md:right-5 top-24 bottom-24 z-20 hidden sm:block"
    >
      <div className="relative h-full w-[3px] rounded-full bg-white/10 backdrop-blur-sm overflow-hidden">
        <motion.div
          className="absolute inset-x-0 top-0 origin-top rounded-full"
          style={{
            scaleY: smooth,
            height: "100%",
            background: `linear-gradient(180deg, ${GREEN_BRIGHT} 0%, ${GREEN} 100%)`,
            boxShadow: `0 0 14px ${GREEN_BRIGHT}55, 0 0 4px ${GREEN_BRIGHT}aa`,
          }}
        />
        {/* Subtle leading dot that travels with the head of the fill */}
        <motion.span
          className="absolute left-1/2 -translate-x-1/2 size-[7px] rounded-full"
          style={{
            top: useTransform(smooth, (v) => `calc(${v * 100}% - 3.5px)`),
            background: GREEN_BRIGHT,
            boxShadow: `0 0 10px ${GREEN_BRIGHT}, 0 0 22px ${GREEN_BRIGHT}80`,
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Scroll hint (centred, non-interactive)                            */
/*  Shows "scroll" with a bouncing chevron. Hides as user nears the   */
/*  bottom of the page.                                               */
/* ------------------------------------------------------------------ */
function ScrollHint() {
  const { scrollYProgress } = useScroll();
  const [show, setShow] = useState(true);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    // Small hysteresis avoids flicker right at the boundary.
    setShow((prev) => (prev ? v < 0.93 : v < 0.90));
  });
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="scroll-hint"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.45 }}
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-6 md:bottom-8 z-20 select-none"
        >
          <div className="flex flex-col items-center gap-1.5">
            <span
              className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/70 mix-blend-difference"
            >
              Scroll
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="size-9 rounded-full grid place-items-center border"
              style={{
                borderColor: `${GREEN_BRIGHT}80`,
                background: `${GREEN}22`,
                boxShadow: `0 0 18px ${GREEN_BRIGHT}33`,
              }}
            >
              <ChevronDown size={16} color={GREEN_BRIGHT} strokeWidth={2.5} />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Side contact popup (kept for future use on project/other pages)   */
/*  NOT mounted in FloatingUI — kept here as a reusable component.    */
/* ------------------------------------------------------------------ */
const PROJECT_CONTACT_POPUP_DISMISSED_KEY = "jeremi_project_contact_popup_dismissed";

export function ContactPopup() {
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(PROJECT_CONTACT_POPUP_DISMISSED_KEY) === "1",
  );

  const dismiss = () => {
    sessionStorage.setItem(PROJECT_CONTACT_POPUP_DISMISSED_KEY, "1");
    setDismissed(true);
    setVisible(false);
  };

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (dismissed) return;
    setVisible(v > 0.35 && v < 0.88);
  });
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="contact-popup"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          className="fixed left-4 md:left-6 bottom-20 md:bottom-24 z-20 max-w-[19rem]"
        >
          <div
            className="relative overflow-hidden rounded-2xl shadow-2xl border backdrop-blur-xl"
            style={{
              background:
                "linear-gradient(135deg, rgba(28,25,22,0.94) 0%, rgba(15,40,25,0.94) 100%)",
              borderColor: `${GREEN_BRIGHT}40`,
            }}
          >
            <motion.div
              aria-hidden="true"
              className="absolute -right-12 -top-12 size-32 rounded-full"
              style={{
                background: `radial-gradient(circle, ${GREEN_BRIGHT}55 0%, transparent 70%)`,
              }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <button
              onClick={dismiss}
              aria-label="Dismiss"
              className="absolute top-2.5 right-2.5 z-10 size-7 rounded-full grid place-items-center text-white/60 hover:text-white hover:bg-white/10 transition"
            >
              <X size={14} />
            </button>
            <div className="relative p-5 pr-9">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] mb-2 block" style={{ color: GREEN_BRIGHT }}>
                Let's talk
              </span>
              <h3 className="font-display text-lg leading-tight text-white mb-3">
                Building something<br />ambitious in Africa?
              </h3>
              <p className="text-xs text-white/70 leading-relaxed mb-4">
                Investors, municipalities, and partners. We'd love to hear what you have in mind.
              </p>
              <Link
                href="/contact"
                onClick={dismiss}
                className="group inline-flex items-center gap-2 font-bold text-sm rounded-full px-4 py-2 transition"
                style={{ background: GREEN_BRIGHT, color: "#0B1A10" }}
              >
                Contact us
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Home page centered contact modal                                   */
/*  A full-screen overlay modal that appears once the user has        */
/*  scrolled ~40 % down the home page. Construction site background,  */
/*  large headline, and a centred green CTA pill. Dismissible.        */
/* ------------------------------------------------------------------ */
const HOME_MODAL_DISMISSED_KEY = "jeremi_home_modal_v3";

function HomeCenteredContactModal() {
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(HOME_MODAL_DISMISSED_KEY) === "1",
  );

  const dismiss = () => {
    sessionStorage.setItem(HOME_MODAL_DISMISSED_KEY, "1");
    setDismissed(true);
    setVisible(false);
  };

  // Show via scroll (35 %+) or after 12 s on the page — whichever comes first.
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (dismissed) return;
    setVisible((prev) => (prev ? v >= 0.32 && v < 0.92 : v >= 0.35 && v < 0.90));
  });

  useEffect(() => {
    if (dismissed) return;
    const t = setTimeout(() => {
      if (!dismissed) setVisible((prev) => prev || true);
    }, 17000);
    return () => clearTimeout(t);
  }, [dismissed]);

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Dark scrim */}
          <motion.div
            key="modal-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="fixed inset-0 z-[25] bg-black/70 backdrop-blur-sm"
            onClick={dismiss}
          />

          {/* Modal card */}
          <motion.div
            key="home-contact-modal"
            initial={{ opacity: 0, scale: 0.96, y: 20, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.96, y: 12, filter: "blur(4px)" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[26] flex items-center justify-center px-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.8)] pointer-events-auto"
              style={{ minHeight: "480px" }}
            >
              {/* Full-bleed construction background */}
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/images/construction-bg.jpg')" }}
              />
              {/* Heavy dark overlay for legibility */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/55 to-black/80" />
              {/* Green tint bleed from bottom */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/2"
                style={{
                  background: `linear-gradient(to top, ${GREEN}55 0%, transparent 100%)`,
                }}
              />

              {/* Dismiss button */}
              <button
                onClick={dismiss}
                type="button"
                aria-label="Close"
                className="absolute top-4 right-4 z-30 size-10 rounded-full grid place-items-center text-white/70 hover:text-white hover:bg-white/15 active:bg-white/25 transition"
              >
                <X size={18} />
              </button>

              {/* Content — everything centred */}
              <div className="relative z-10 flex flex-col items-center justify-center text-center px-8 py-16 md:py-20 h-full" style={{ minHeight: "480px" }}>
                {/* Eyebrow pill */}
                <motion.span
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block text-[10px] font-bold uppercase tracking-[0.35em] px-3.5 py-1.5 rounded-full border mb-6"
                  style={{
                    color: GREEN_BRIGHT,
                    borderColor: `${GREEN_BRIGHT}60`,
                    background: `${GREEN}30`,
                  }}
                >
                  Let's Build Together
                </motion.span>

                {/* Headline */}
                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display font-bold leading-[0.95] tracking-tight text-white mb-6"
                  style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
                >
                  Building something
                  <br />
                  <span style={{ color: GREEN_BRIGHT }}>ambitious</span> in Africa?
                </motion.h2>

                {/* Body */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.46, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="text-white/70 text-base md:text-lg leading-relaxed max-w-md mb-10"
                >
                  Investors, municipalities, and development partners. Jeremi DCL is ready to collaborate on Africa's next generation of sustainable infrastructure.
                </motion.p>

                {/* CTA button — centred */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.58, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href="/contact"
                    onClick={dismiss}
                    className="group inline-flex items-center gap-3 font-bold text-base rounded-full px-8 py-4 transition-all duration-300 hover:brightness-110 hover:shadow-[0_8px_32px_rgba(61,168,74,0.45)]"
                    style={{
                      background: `linear-gradient(135deg, ${GREEN_BRIGHT} 0%, ${GREEN} 100%)`,
                      color: "#0B1A10",
                      boxShadow: `0 4px 24px ${GREEN}70`,
                    }}
                  >
                    Contact Our Team
                    <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </motion.div>

                {/* Subtle bottom note */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.4, ease: "easeOut" }}
                  className="mt-6 text-xs text-white/35 tracking-wide"
                >
                  or{" "}
                  <button
                    onClick={dismiss}
                    className="underline underline-offset-2 hover:text-white/60 transition-colors"
                  >
                    continue exploring
                  </button>
                </motion.p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Back-to-top + socials                                             */
/*  Reveals from below near the bottom of the page (>= 88 % scroll).  */
/* ------------------------------------------------------------------ */
function BackToTopSocials() {
  const { scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setShow((prev) => (prev ? v >= 0.85 : v >= 0.88));
  });
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="back-to-top"
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: "spring", stiffness: 160, damping: 22 }}
          className="fixed right-4 md:right-8 bottom-6 md:bottom-8 z-20"
        >
          <div
            className="flex flex-col items-center gap-3 rounded-full p-2 border backdrop-blur-xl"
            style={{
              background: "rgba(15,20,15,0.85)",
              borderColor: `${GREEN_BRIGHT}40`,
            }}
          >
            {[
              { Icon: Instagram, href: "https://www.instagram.com/jeremi_dcl/",                   label: "Instagram" },
              { Icon: Linkedin,  href: "https://www.linkedin.com/company/jeremi-development/", label: "LinkedIn"  },
            ].map(({ Icon, href, label }, i) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                whileHover={{ scale: 1.15, color: GREEN_BRIGHT }}
                whileTap={{ scale: 0.92 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.06 }}
                className="size-9 grid place-items-center rounded-full text-white/85 hover:bg-white/5 transition-colors"
              >
                <Icon size={16} />
              </motion.a>
            ))}

            {/* ── Direct contact ── */}
            <motion.a
              href="mailto:info@jeremi.ltd"
              aria-label="Email us"
              whileHover={{ scale: 1.15, color: GREEN_BRIGHT }}
              whileTap={{ scale: 0.92 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36 }}
              className="size-9 grid place-items-center rounded-full text-white/85 hover:bg-white/5 transition-colors"
            >
              <Mail size={16} />
            </motion.a>
            <motion.a
              href="https://wa.me/2348000000000"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              whileHover={{ scale: 1.15, color: GREEN_BRIGHT }}
              whileTap={{ scale: 0.92 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.44 }}
              className="size-9 grid place-items-center rounded-full text-white/85 hover:bg-white/5 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </motion.a>

            <div
              aria-hidden="true"
              className="h-px w-6"
              style={{ background: `${GREEN_BRIGHT}55` }}
            />
            <motion.button
              onClick={() =>
                window.scrollTo({ top: 0, behavior: "smooth" })
              }
              aria-label="Back to top"
              whileHover={{ y: -2, scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              className="size-11 grid place-items-center rounded-full"
              style={{
                background: `linear-gradient(135deg, ${GREEN_BRIGHT} 0%, ${GREEN} 100%)`,
                color: "#0B1A10",
                boxShadow: `0 6px 20px ${GREEN}80`,
              }}
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Cookie consent banner                                              */
/* ------------------------------------------------------------------ */
function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("jeremi-cookie-consent");
    if (!consent) setVisible(true);
  }, []);

  const respond = (accepted: boolean) => {
    localStorage.setItem("jeremi-cookie-consent", accepted ? "accepted" : "rejected");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cookie-banner"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-[60]"
        >
          <div
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 md:px-12 py-4 backdrop-blur-md border-t"
            style={{
              background: "rgba(28,25,22,0.96)",
              borderColor: `${GREEN_BRIGHT}30`,
            }}
          >
            <p className="text-sm text-white/80 leading-relaxed max-w-2xl">
              We use cookies on our website to see how you interact with it. By accepting, you agree to our use of such cookies.
            </p>
            <div className="flex items-center gap-3 flex-shrink-0">
              <motion.button
                onClick={() => respond(false)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-5 py-2 rounded-full text-sm font-medium text-white/70 border border-white/20 hover:border-white/40 hover:text-white transition-colors duration-200"
              >
                Reject
              </motion.button>
              <motion.button
                onClick={() => respond(true)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-5 py-2 rounded-full text-sm font-semibold text-[#0B1A10] transition-colors duration-200"
                style={{ background: GREEN_BRIGHT }}
              >
                Accept
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Public surface — mount once at the bottom of the page             */
/* ------------------------------------------------------------------ */
export function FloatingUI() {
  return (
    <>
      <ScrollHint />
      <HomeCenteredContactModal />
      <BackToTopSocials />
      <CookieBanner />
    </>
  );
}
