import React, { useState } from "react";
import { ArrowRight, Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

export function VerticalSideRail() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Projects", href: "/projects" },
    { name: "Sustainability & Innovation", href: "/sustainability" },
    { name: "Partnerships & Investment", href: "/partnerships" },
    { name: "Insights", href: "/insights" },
    { name: "Contact", href: "/contact" },
  ];

  const activeIndex = 2; // Projects

  return (
    <div className="w-full min-h-[900px] bg-[#FAF7F2] text-[#1C1916] font-['DM_Sans'] relative overflow-hidden flex flex-col">
      {/* VERTICAL SIDE RAIL */}
      <nav className="absolute left-0 top-0 bottom-0 w-[72px] bg-[#FAF7F2] border-r border-[#1C1916]/10 flex flex-col items-center justify-between py-6 z-50">
        {/* Top: Logo Icon */}
        <div className="w-full flex justify-center mb-8">
          <img
            src="/__mockup/images/logo-icon.png"
            alt="Jeremi DCL Icon"
            className="w-8 h-8 object-contain"
          />
        </div>

        {/* Middle: Navigation Items */}
        <div className="flex-1 w-full flex flex-col justify-center">
          {navLinks.map((link, idx) => {
            const isActive = idx === activeIndex;
            const isHovered = hoveredIndex === idx;
            return (
              <a
                key={link.name}
                href={link.href}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="relative group w-full flex justify-center items-center py-6 border-b border-[#1C1916]/5 last:border-b-0 cursor-pointer transition-colors duration-300"
                style={{ height: '100px' }}
              >
                {/* Active Indicator Bar */}
                <div
                  className={`absolute right-0 top-0 bottom-0 w-[3px] transition-all duration-300 ${
                    isActive ? "bg-[#6B5440]" : isHovered ? "bg-[#1C1916]/20" : "bg-transparent"
                  }`}
                />
                
                {/* Text */}
                <span
                  className={`uppercase tracking-[0.2em] text-[10px] whitespace-nowrap transition-all duration-300 flex items-center justify-center [writing-mode:vertical-rl] rotate-180 ${
                    isActive
                      ? "text-[#1C1916] font-bold"
                      : "text-[#1C1916]/50 group-hover:text-[#1C1916]"
                  }`}
                  style={{ fontFamily: "'Syne', sans-serif" }}
                >
                  {link.name}
                </span>
              </a>
            );
          })}
        </div>

        {/* Bottom: Counter and Socials */}
        <div className="w-full flex flex-col items-center mt-8 space-y-6">
          <div
            className="text-[10px] tracking-widest text-[#1C1916]/60 [writing-mode:vertical-rl] rotate-180 mb-4"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            0{activeIndex + 1} / 0{navLinks.length}
          </div>
          
          <div className="flex flex-col space-y-4">
            <a href="#" className="text-[#1C1916]/40 hover:text-[#6B5440] transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="#" className="text-[#1C1916]/40 hover:text-[#6B5440] transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT AREA (Pushed right by rail) */}
      <div className="ml-[72px] flex-1 flex flex-col w-[calc(100%-72px)]">
        
        {/* HERO SECTION */}
        <section className="relative h-[800px] w-full bg-[#1C1916] flex flex-col overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <img
              src="/__mockup/images/hero.png"
              alt="Sustainable African City"
              className="w-full h-full object-cover object-center opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916] via-transparent to-transparent opacity-80" />
            <div className="absolute inset-0 bg-black/30" />
          </div>

          {/* Header over Hero (Just Logo & Trigger Label) */}
          <header className="relative z-20 w-full px-12 py-8 flex justify-between items-center">
            <img
              src="/__mockup/images/logo-full.png"
              alt="Jeremi DCL"
              className="h-8 object-contain invert brightness-0 contrast-100"
            />
            <div className="text-white/50 text-xs tracking-widest uppercase" style={{ fontFamily: "'Syne', sans-serif" }}>
              Menu Open (Active State Shown)
            </div>
          </header>

          {/* Hero Content */}
          <div className="relative z-20 flex-1 flex flex-col justify-center items-center text-center px-12 pb-20">
            <h1
              className="text-white text-5xl md:text-7xl font-bold max-w-4xl leading-[1.1] tracking-tight mb-8"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              Designing the Future of Sustainable Development in Africa
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl font-light mb-12 leading-relaxed">
              We build premium, future-ready communities that honor African identity while defining global standards for urban transformation and real estate.
            </p>
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <button className="bg-[#6B5440] hover:bg-[#FAF7F2] text-white hover:text-[#1C1916] px-8 py-4 uppercase tracking-wider text-sm transition-all duration-300 flex items-center group font-medium" style={{ fontFamily: "'Syne', sans-serif" }}>
                Explore Projects
                <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="bg-transparent border border-white/30 text-white hover:bg-white/10 px-8 py-4 uppercase tracking-wider text-sm transition-all duration-300 font-medium" style={{ fontFamily: "'Syne', sans-serif" }}>
                Contact Us
              </button>
            </div>
          </div>
        </section>

        {/* NEXT SECTION SLICE */}
        <section className="bg-[#FAF7F2] py-16 px-12 flex-1">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl text-[#1C1916] font-bold tracking-tight mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
                Featured Projects
              </h2>
              <p className="text-[#1C1916]/60">Pioneering sustainable urbanism across the continent.</p>
            </div>
            <a href="/projects" className="text-[#6B5440] text-sm uppercase tracking-widest font-bold hover:text-[#1C1916] transition-colors border-b border-[#6B5440] pb-1" style={{ fontFamily: "'Syne', sans-serif" }}>
              View All
            </a>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div key={item} className="group cursor-pointer">
                <div className="aspect-[4/3] bg-gray-200 overflow-hidden mb-4 relative">
                  <img
                    src={`/__mockup/images/project-${item}.png`}
                    alt={`Project ${item}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-[#1C1916]/0 group-hover:bg-[#1C1916]/20 transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-[#1C1916] mb-1 group-hover:text-[#6B5440] transition-colors" style={{ fontFamily: "'Syne', sans-serif" }}>
                  Eko Atlantic Phase {item}
                </h3>
                <p className="text-[#1C1916]/60 text-sm">Lagos, Nigeria</p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
