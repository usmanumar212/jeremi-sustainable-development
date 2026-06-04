import React from 'react';
import { ArrowRight } from 'lucide-react';

export function MegaPreviews() {
  const syne = { fontFamily: "'Syne', sans-serif" };
  
  return (
    <div className="w-full min-h-[900px] bg-[#FAF7F2] text-[#1C1916] font-['DM_Sans'] relative overflow-hidden">
      {/* Hero Background */}
      <div className="absolute top-0 left-0 w-full h-[800px]">
        <img src="/__mockup/images/hero.png" alt="Hero" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      {/* Header Overlay */}
      <header className="absolute top-0 left-0 w-full z-50">
        <div className="w-full h-24 flex items-center justify-between px-12">
          {/* Logo */}
          <div className="flex-shrink-0">
            <img src="/__mockup/images/logo-full.png" alt="Jeremi DCL" className="h-8 invert opacity-90" />
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-8" style={syne}>
            <a href="#" className="text-white/50 hover:text-white transition-colors text-sm tracking-wide">Home</a>
            <a href="#" className="text-white/50 hover:text-white transition-colors text-sm tracking-wide">About</a>
            
            {/* Active Projects Link */}
            <div className="relative h-24 flex items-center">
              <a href="#" className="text-white transition-colors text-sm tracking-wide border-b border-[#6B5440] pb-1">Projects</a>
            </div>

            <a href="#" className="text-white/50 hover:text-white transition-colors text-sm tracking-wide">Sustainability & Innovation</a>
            <a href="#" className="text-white/50 hover:text-white transition-colors text-sm tracking-wide">Partnerships & Investment</a>
            <a href="#" className="text-white/50 hover:text-white transition-colors text-sm tracking-wide">Insights</a>
            <a href="#" className="px-6 py-3 bg-[#6B5440] text-white text-sm hover:bg-[#5A4534] transition-colors uppercase tracking-wider ml-4">Contact</a>
          </nav>
        </div>

        {/* Mega Menu Dropdown */}
        <div className="w-full h-[480px] bg-[#FAF7F2] border-b border-[#1C1916]/10 shadow-2xl relative">
          <div className="max-w-[1600px] mx-auto w-full h-full flex p-12">
            
            {/* Left 1/3 */}
            <div className="w-1/3 pr-12 flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#6B5440] font-semibold mb-4 block" style={syne}>Sector Focus</span>
                <h2 className="text-4xl text-[#1C1916] mb-6" style={syne}>Our Projects</h2>
                <p className="text-[#1C1916]/70 leading-relaxed max-w-md text-sm">
                  We design and develop future-ready African communities. Our portfolio spans residential, commercial, and large-scale urban transformations that prioritize sustainability and cultural heritage.
                </p>
              </div>
              <div>
                <a href="#" className="inline-flex items-center gap-2 text-[#6B5440] hover:text-[#1C1916] transition-colors border-b border-[#6B5440] pb-1 font-medium group text-sm uppercase tracking-wider" style={syne}>
                  View all projects
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>

            {/* Middle/Right 2/3 */}
            <div className="w-2/3 border-l border-[#1C1916]/10 pl-12">
              <div className="grid grid-cols-3 gap-8 h-full">
                {/* Project 1 */}
                <div className="group cursor-pointer flex flex-col h-full">
                  <div className="w-full h-40 mb-4 overflow-hidden bg-gray-200">
                    <img src="/__mockup/images/project-1.png" alt="Project 1" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs text-[#1C1916]/50 uppercase tracking-wider mb-2 block font-medium">Lagos</span>
                    <h3 className="text-lg text-[#1C1916] group-hover:text-[#6B5440] transition-colors leading-tight" style={syne}>Eko Atlantic Residences</h3>
                  </div>
                </div>

                {/* Project 2 */}
                <div className="group cursor-pointer flex flex-col h-full">
                  <div className="w-full h-40 mb-4 overflow-hidden bg-gray-200">
                    <img src="/__mockup/images/project-2.png" alt="Project 2" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs text-[#1C1916]/50 uppercase tracking-wider mb-2 block font-medium">Abuja</span>
                    <h3 className="text-lg text-[#1C1916] group-hover:text-[#6B5440] transition-colors leading-tight" style={syne}>Centenary City Hub</h3>
                  </div>
                </div>

                {/* Project 3 */}
                <div className="group cursor-pointer flex flex-col h-full">
                  <div className="w-full h-40 mb-4 overflow-hidden bg-gray-200">
                    <img src="/__mockup/images/project-3.png" alt="Project 3" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs text-[#1C1916]/50 uppercase tracking-wider mb-2 block font-medium">Port Harcourt</span>
                    <h3 className="text-lg text-[#1C1916] group-hover:text-[#6B5440] transition-colors leading-tight" style={syne}>Garden City Eco-Park</h3>
                  </div>
                </div>
              </div>
            </div>

          </div>
          
          <div className="absolute bottom-4 right-4 bg-[#1C1916]/5 text-[#1C1916]/50 px-3 py-1.5 text-xs rounded-full font-medium">
            Open state shown
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 w-full h-[800px] flex flex-col justify-center px-12 pt-[480px]">
        <div className="max-w-4xl">
          <h1 className="text-5xl md:text-7xl text-white mb-6 leading-[1.1]" style={syne}>
            Designing the Future of Sustainable Development in Africa
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mb-10 leading-relaxed font-light">
            We are a premium real estate and urban transformation company creating future-ready communities rooted in African identity.
          </p>
          <div className="flex gap-4">
            <button className="px-8 py-4 bg-white text-[#1C1916] hover:bg-[#FAF7F2] transition-colors uppercase tracking-wider text-sm font-medium" style={syne}>
              Explore Projects
            </button>
            <button className="px-8 py-4 border border-white/30 text-white hover:bg-white/10 transition-colors uppercase tracking-wider text-sm font-medium" style={syne}>
              Contact Us
            </button>
          </div>
        </div>
      </main>

      {/* Slice of next section */}
      <section className="relative z-10 bg-[#FAF7F2] w-full pt-20 pb-8 px-12">
        <div className="flex justify-between items-end border-b border-[#1C1916]/10 pb-8">
          <h2 className="text-4xl text-[#1C1916]" style={syne}>Featured Work</h2>
          <button className="text-sm uppercase tracking-widest text-[#1C1916]/60 hover:text-[#1C1916] transition-colors pb-1 border-b border-transparent hover:border-[#1C1916]" style={syne}>
            View Portfolio
          </button>
        </div>
      </section>
    </div>
  );
}
