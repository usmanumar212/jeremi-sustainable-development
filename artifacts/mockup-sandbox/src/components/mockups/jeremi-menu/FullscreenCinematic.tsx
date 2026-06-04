import React from 'react';
import { X, Phone, Mail, MapPin } from 'lucide-react';

export function FullscreenCinematic() {
  const links = [
    { num: '01', label: 'Home' },
    { num: '02', label: 'About' },
    { num: '03', label: 'Projects', active: true },
    { num: '04', label: 'Sustainability & Innovation' },
    { num: '05', label: 'Partnerships & Investment' },
    { num: '06', label: 'Insights' },
    { num: '07', label: 'Contact' },
  ];

  return (
    <div className="w-full min-h-[900px] bg-[#FAF7F2] text-[#1C1916] font-['DM_Sans'] relative overflow-hidden">
      {/* Background Hero (Behind Overlay) */}
      <div className="absolute inset-0 z-0">
        <img src="/__mockup/images/hero.png" alt="Hero" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60"></div>
        {/* Fake content for context */}
        <div className="absolute top-1/2 left-12 -translate-y-1/2 max-w-3xl">
           <h1 className="text-white text-6xl md:text-8xl leading-[1.1]" style={{ fontFamily: "'Syne', sans-serif" }}>
             Designing the Future of Sustainable Development in Africa
           </h1>
           <p className="text-white/80 text-xl mt-6 font-light max-w-xl">
             We build future-ready African communities through premium real estate and urban transformation.
           </p>
           <div className="flex gap-4 mt-10">
              <button className="bg-white text-black px-8 py-4 text-sm tracking-widest uppercase hover:bg-opacity-90 transition-colors">Explore Projects</button>
              <button className="border border-white text-white px-8 py-4 text-sm tracking-widest uppercase hover:bg-white/10 transition-colors">Contact Us</button>
           </div>
        </div>
      </div>

      {/* The Overlay */}
      <div className="absolute inset-0 z-50 bg-[#1C1916] text-[#FAF7F2] flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]">
        
        {/* Header */}
        <div className="w-full flex items-center justify-between px-12 py-8 border-b border-[#FAF7F2]/10 shrink-0">
          <img src="/__mockup/images/logo-full.png" alt="Jeremi DCL" className="h-8 invert opacity-90" />
          <div className="flex items-center gap-6">
            <span className="text-xs tracking-[0.2em] uppercase text-[#FAF7F2]/50">← Back to site</span>
            <button className="w-12 h-12 flex items-center justify-center rounded-full border border-[#FAF7F2]/20 hover:bg-[#FAF7F2]/10 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Nav Links */}
          <div className="w-1/2 h-full flex flex-col justify-center px-12 xl:px-24 border-r border-[#FAF7F2]/10">
            <nav className="flex flex-col w-full">
              {links.map((link, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className={`group relative flex items-baseline py-6 border-b border-[#FAF7F2]/10 last:border-0 overflow-hidden ${link.active ? 'text-[#FAF7F2]' : 'text-[#FAF7F2]/40 hover:text-[#FAF7F2]/80'} transition-colors duration-500`}
                >
                  <span className="text-sm tracking-widest font-light mr-8 opacity-50 shrink-0 transform group-hover:translate-x-2 transition-transform duration-300">
                    {link.num}
                  </span>
                  
                  {link.active && (
                    <div className="absolute left-[-2rem] top-1/2 -translate-y-1/2 w-1 h-12 bg-[#6B5440]" />
                  )}

                  <span 
                    className="text-5xl lg:text-6xl xl:text-7xl tracking-tight transform group-hover:translate-x-4 transition-transform duration-500" 
                    style={{ fontFamily: "'Syne', sans-serif" }}
                  >
                    {link.label}
                  </span>
                </a>
              ))}
            </nav>
          </div>

          {/* Right: Image Preview & Details */}
          <div className="w-1/2 h-full p-12 xl:p-24 flex flex-col justify-between relative bg-[#1C1916]">
            {/* Background Image / Image Preview */}
            <div className="relative w-full h-[60%] lg:h-[70%] overflow-hidden group cursor-pointer border border-[#FAF7F2]/10">
              <div className="absolute inset-0 bg-[#FAF7F2]/5 animate-pulse rounded-none"></div>
              <img 
                src="/__mockup/images/project-1.png" 
                alt="Active Preview" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-1000 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1916] to-transparent opacity-80 mix-blend-multiply pointer-events-none"></div>
              
              <div className="absolute bottom-8 left-8 right-8 pointer-events-none">
                <span className="text-xs tracking-widest uppercase text-[#FAF7F2]/70 mb-2 block">Featured Project</span>
                <h3 className="text-4xl text-[#FAF7F2]" style={{ fontFamily: "'Syne', sans-serif" }}>Victoria Island Transformation</h3>
                <div className="flex items-center gap-2 mt-4 text-sm text-[#FAF7F2]/60">
                  <MapPin className="w-4 h-4" />
                  <span>Lagos, Nigeria</span>
                </div>
              </div>
            </div>

            {/* Contact Strip */}
            <div className="mt-auto pt-12 flex justify-between items-end border-t border-[#FAF7F2]/10">
              <div className="space-y-4 text-sm text-[#FAF7F2]/60 font-light">
                <p className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#6B5440]" /> +234 1 234 5678</p>
                <p className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#6B5440]" /> contact@jeremidcl.com</p>
              </div>
              <div className="text-right">
                <p className="text-xs tracking-widest uppercase text-[#FAF7F2]/40 mb-2">Connect with us</p>
                <div className="flex gap-6 text-sm text-[#FAF7F2]/80">
                  <a href="#" className="hover:text-[#FAF7F2] transition-colors">LinkedIn</a>
                  <a href="#" className="hover:text-[#FAF7F2] transition-colors">Instagram</a>
                  <a href="#" className="hover:text-[#FAF7F2] transition-colors">Twitter</a>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
