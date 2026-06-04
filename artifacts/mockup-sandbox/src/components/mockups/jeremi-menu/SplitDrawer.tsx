import React from 'react';
import { X, ArrowRight, ArrowUpRight, Facebook, Twitter, Instagram, Linkedin, Mail, Phone } from 'lucide-react';

export function SplitDrawer() {
  const navLinks = [
    { num: '01', title: 'Home', active: false },
    { num: '02', title: 'About', active: false },
    { num: '03', title: 'Projects', active: true },
    { num: '04', title: 'Sustainability & Innovation', active: false },
    { num: '05', title: 'Partnerships & Investment', active: false },
    { num: '06', title: 'Insights', active: false },
    { num: '07', title: 'Contact', active: false },
  ];

  return (
    <div className="w-full min-h-[900px] bg-[#FAF7F2] text-[#1C1916] font-['DM_Sans'] relative overflow-hidden flex flex-col">
      {/* Background Hero */}
      <div className="relative w-full h-[800px] shrink-0">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <img 
          src="/__mockup/images/hero.png" 
          alt="African sustainable city" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Header Base */}
        <header className="absolute top-0 left-0 w-full flex items-center justify-between px-12 py-8 z-20 text-white">
          <img 
            src="/__mockup/images/logo-full.png" 
            alt="Jeremi DCL" 
            className="h-8 invert brightness-0" 
          />
          <div className="flex items-center gap-8 text-sm uppercase tracking-widest">
            <button className="hidden md:block border border-white/30 px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300">
              Contact Us
            </button>
            <button className="flex items-center gap-2 hover:opacity-70 transition-opacity">
              <span>Menu</span>
              <div className="w-8 h-px bg-white" />
            </button>
          </div>
        </header>

        {/* Hero Content */}
        <div className="absolute inset-0 flex flex-col justify-center px-12 z-10 w-[60%]">
          <h1 
            style={{ fontFamily: "'Syne', sans-serif" }} 
            className="text-white text-7xl font-bold leading-[1.1] mb-6 tracking-tight"
          >
            Designing the Future of Sustainable Development in Africa
          </h1>
          <p className="text-white/80 text-xl max-w-xl mb-10 leading-relaxed">
            Pioneering premium real estate and urban transformation for future-ready communities across the continent.
          </p>
          <div className="flex items-center gap-4">
            <button className="bg-[#6B5440] text-white px-8 py-4 uppercase tracking-widest text-sm hover:bg-[#1C1916] transition-colors flex items-center gap-2">
              Explore Projects <ArrowRight size={16} />
            </button>
            <button className="bg-white/10 text-white px-8 py-4 uppercase tracking-widest text-sm backdrop-blur-sm border border-white/20 hover:bg-white hover:text-black transition-all">
              Our Vision
            </button>
          </div>
        </div>
      </div>

      {/* Slice of next section */}
      <div className="w-full bg-[#FAF7F2] py-20 px-12 flex items-center justify-between border-t border-[#1C1916]/10">
        <div className="grid grid-cols-3 w-full gap-8">
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif" }} className="text-5xl font-bold text-[#6B5440] mb-2">15+</div>
            <div className="text-sm uppercase tracking-widest text-[#1C1916]/60">Years Experience</div>
          </div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif" }} className="text-5xl font-bold text-[#6B5440] mb-2">₦50B</div>
            <div className="text-sm uppercase tracking-widest text-[#1C1916]/60">Assets Managed</div>
          </div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif" }} className="text-5xl font-bold text-[#6B5440] mb-2">2M+</div>
            <div className="text-sm uppercase tracking-widest text-[#1C1916]/60">Sq Meters Developed</div>
          </div>
        </div>
      </div>

      {/* 
        SPLIT DRAWER OVERLAY 
      */}
      <div className="absolute inset-0 z-50 flex pointer-events-none">
        {/* Scrim over the left ~45% */}
        <div className="w-[45%] h-full bg-black/40 backdrop-blur-[2px] pointer-events-auto flex items-end p-12">
           <div className="text-white/50 text-xs tracking-widest uppercase">Open state shown</div>
        </div>
        
        {/* The Drawer Panel ~55% */}
        <div className="w-[55%] h-full bg-[#FAF7F2] shadow-[-20px_0_40px_rgba(0,0,0,0.2)] pointer-events-auto flex flex-col relative">
          
          {/* Drawer Header */}
          <div className="flex justify-between items-center p-12 border-b border-[#1C1916]/10 shrink-0">
            <div className="text-xs uppercase tracking-[0.2em] font-medium text-[#1C1916]/50">Navigation</div>
            <button className="w-12 h-12 flex items-center justify-center border border-[#1C1916]/10 hover:bg-[#1C1916] hover:text-[#FAF7F2] transition-colors rounded-none">
              <X strokeWidth={1.5} />
            </button>
          </div>

          {/* Nav Links Area */}
          <div className="flex-1 overflow-y-auto px-16 py-12 flex flex-col justify-center gap-6">
            {navLinks.map((link) => (
              <div 
                key={link.num}
                className="group relative flex items-baseline justify-between cursor-pointer"
              >
                <div className="flex items-baseline gap-6 relative">
                  <span className="text-sm text-[#1C1916]/40 font-mono">{link.num}</span>
                  <span 
                    style={{ fontFamily: "'Syne', sans-serif" }}
                    className={`text-5xl tracking-tight transition-colors duration-300
                      ${link.active ? 'text-[#6B5440]' : 'text-[#1C1916] group-hover:text-[#6B5440]'}
                    `}
                  >
                    {link.title}
                  </span>
                  
                  {/* Underline for active / hover */}
                  <div 
                    className={`absolute -bottom-2 left-0 h-px bg-[#6B5440] transition-all duration-500 ease-out
                      ${link.active ? 'w-full' : 'w-0 group-hover:w-full'}
                    `}
                  />
                </div>
                <ArrowUpRight 
                  className={`opacity-0 -translate-x-4 transition-all duration-300 text-[#6B5440]
                    ${link.active ? 'opacity-100 translate-x-0' : 'group-hover:opacity-100 group-hover:translate-x-0'}
                  `} 
                  size={32} 
                />
              </div>
            ))}
          </div>

          {/* Stay In Touch Footer */}
          <div className="shrink-0 p-12 bg-[#1C1916]/[0.02] border-t border-[#1C1916]/10 flex justify-between items-end">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] font-medium text-[#1C1916]/50 mb-6">Stay in touch</div>
              <div className="flex flex-col gap-2 text-lg">
                <a href="mailto:hello@jeremi.dcl" className="hover:text-[#6B5440] transition-colors flex items-center gap-3">
                  <Mail size={16} className="text-[#1C1916]/50" /> hello@jeremi.dcl
                </a>
                <a href="tel:+2341234567890" className="hover:text-[#6B5440] transition-colors flex items-center gap-3">
                  <Phone size={16} className="text-[#1C1916]/50" /> +234 123 456 7890
                </a>
              </div>
            </div>
            
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 border border-[#1C1916]/20 flex items-center justify-center hover:bg-[#6B5440] hover:text-white hover:border-[#6B5440] transition-all">
                <Linkedin size={16} />
              </a>
              <a href="#" className="w-10 h-10 border border-[#1C1916]/20 flex items-center justify-center hover:bg-[#6B5440] hover:text-white hover:border-[#6B5440] transition-all">
                <Twitter size={16} />
              </a>
              <a href="#" className="w-10 h-10 border border-[#1C1916]/20 flex items-center justify-center hover:bg-[#6B5440] hover:text-white hover:border-[#6B5440] transition-all">
                <Instagram size={16} />
              </a>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
