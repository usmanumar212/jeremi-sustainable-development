import React from 'react';
import { ArrowRight, ChevronDown, MoveRight } from 'lucide-react';

export function MagneticFloating() {
  const navItems = [
    { label: 'Home', active: false },
    { label: 'About', active: false },
    { label: 'Projects', active: true },
    { label: 'Sustainability', active: false },
    { label: 'Partnerships', active: false },
    { label: 'Insights', active: false },
    { label: 'Contact', active: false },
  ];

  return (
    <div className="w-full min-h-[900px] bg-[#FAF7F2] text-[#1C1916] relative overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      
      {/* Hero Section */}
      <section className="relative w-full h-[800px] flex flex-col items-center justify-center text-white">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/__mockup/images/hero.png" 
            alt="Hero Background" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/60"></div>
        </div>

        {/* Navigation Bar - Floating Pills */}
        <div className="absolute top-6 left-0 right-0 z-50 px-8 flex justify-between items-center">
          
          {/* Logo Pill */}
          <div className="flex items-center justify-center bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3 h-14">
            <img 
              src="/__mockup/images/logo-full.png" 
              alt="Jeremi DCL" 
              className="h-6 invert brightness-0" 
            />
          </div>

          {/* Main Nav Pill */}
          <nav className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-full p-1.5 h-14 shadow-2xl">
            {navItems.map((item, i) => (
              <a 
                key={i} 
                href="#" 
                className={`relative px-5 py-2.5 rounded-full text-sm font-medium transition-colors duration-300 flex items-center justify-center ${
                  item.active ? 'text-[#6B5440]' : 'text-white/80 hover:text-white'
                }`}
                style={{ fontFamily: "'Syne', sans-serif" }}
              >
                {item.active && (
                  <span className="absolute inset-0 bg-[#FAF7F2] rounded-full shadow-sm z-[-1]"></span>
                )}
                {item.label}
                {item.active && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FAF7F2] rounded-full"></span>
                )}
              </a>
            ))}
          </nav>

          {/* CTA Pill */}
          <button className="flex items-center justify-center bg-[#FAF7F2] text-[#1C1916] hover:bg-white transition-colors rounded-full px-6 py-3 h-14 font-medium text-sm gap-2" style={{ fontFamily: "'Syne', sans-serif" }}>
            Let's build <MoveRight className="w-4 h-4" />
          </button>
        </div>

        {/* Floating Label */}
        <div className="absolute top-24 right-8 z-50">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-medium px-2 py-1 border border-white/20 rounded-sm backdrop-blur-sm">
            Active state shown
          </span>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center mt-20 px-4">
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
            Designing the Future of Sustainable Development in Africa
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 font-light">
            We build future-ready African communities through premium real estate, urban transformation, and visionary partnerships.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button className="bg-[#6B5440] hover:bg-[#5A4533] text-white px-8 py-4 uppercase tracking-widest text-sm font-semibold transition-colors" style={{ fontFamily: "'Syne', sans-serif" }}>
              Explore Projects
            </button>
            <button className="bg-transparent border border-white/30 hover:bg-white/10 text-white px-8 py-4 uppercase tracking-widest text-sm font-semibold transition-colors" style={{ fontFamily: "'Syne', sans-serif" }}>
              Contact Us
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 z-10">
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-white/50 to-transparent"></div>
        </div>
      </section>

      {/* Next Section Slice - Featured Projects */}
      <section className="w-full bg-[#FAF7F2] py-16 px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-[#1C1916] mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Featured Projects</h2>
              <p className="text-[#1C1916]/60">Pioneering spaces that redefine urban living.</p>
            </div>
            <a href="#" className="flex items-center gap-2 text-[#6B5440] font-semibold text-sm hover:underline" style={{ fontFamily: "'Syne', sans-serif" }}>
              View all <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          
          <div className="grid grid-cols-3 gap-8">
            {[1, 2, 3].map((num) => (
              <div key={num} className="group cursor-pointer">
                <div className="w-full aspect-[4/3] bg-gray-200 mb-4 overflow-hidden relative">
                  <img 
                    src={`/__mockup/images/project-${num}.png`} 
                    alt={`Project ${num}`} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300"></div>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-[#6B5440] uppercase tracking-wider mb-1 block">Lagos, Nigeria</span>
                    <h3 className="text-xl font-bold text-[#1C1916]" style={{ fontFamily: "'Syne', sans-serif" }}>Project Name {num}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
