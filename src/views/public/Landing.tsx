import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Ticket, ShoppingBag, BarChart3 } from 'lucide-react';

export default function Landing() {
  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] text-white py-24 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(244,162,40,0.12)_0%,transparent_70%)] rounded-full -translate-y-1/2" />
        
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-[#F4A228] to-[#E05C1A] rounded-2xl flex items-center justify-center text-4xl shadow-[0_8px_32px_rgba(244,162,40,0.4)] mb-8">
            ☀
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black font-serif mb-4 tracking-tight">
            Arunella <span className="text-[#F4A228]">— අරුණැල්ල</span>
          </h1>
          
          <div className="text-[#F9C96B] text-xl md:text-2xl font-medium mb-6 font-sinhala">
            යහපත් වූ අනාගත පරපුරක් උදෙසා
          </div>
          
          <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
            ESU's 17-year O/L science, maths & English program reaching 17 schools across Sri Lanka — taught by University of Peradeniya engineering students, every weekend.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/events" className="px-8 py-4 bg-gradient-to-br from-[#F4A228] to-[#E05C1A] text-white rounded-xl font-semibold shadow-[0_4px_16px_rgba(244,162,40,0.35)] hover:scale-105 transition-transform">
              Support the Project
            </Link>
            <Link to="/gallery" className="px-8 py-4 bg-white/10 border border-white/20 text-white rounded-xl font-semibold hover:bg-white/20 transition-colors">
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-[#0a1522] border-t border-white/10 py-8">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-[#F4A228] font-serif mb-1">17</div>
            <div className="text-sm text-white/50 uppercase tracking-wider font-semibold">Schools</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-[#F4A228] font-serif mb-1">17</div>
            <div className="text-sm text-white/50 uppercase tracking-wider font-semibold">Years</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-[#F4A228] font-serif mb-1">2000+</div>
            <div className="text-sm text-white/50 uppercase tracking-wider font-semibold">Students Helped</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-[#F4A228] font-serif mb-1">500+</div>
            <div className="text-sm text-white/50 uppercase tracking-wider font-semibold">Volunteers</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard 
            icon={<BookOpen className="w-8 h-8 text-[#1A6FA8]" />}
            title="The Program"
            description="Year-long O/L classes in Science, Maths & English every weekend"
            link="/gallery"
          />
          <FeatureCard 
            icon={<Ticket className="w-8 h-8 text-[#E05C1A]" />}
            title="Buy Tickets"
            description="Support us at our annual musical show & fundraising events"
            link="/events"
          />
          <FeatureCard 
            icon={<ShoppingBag className="w-8 h-8 text-[#27AE60]" />}
            title="Shop Merch"
            description="T-shirts, wristbands, bottles, umbrellas — wear your support"
            link="/shop"
          />
          <FeatureCard 
            icon={<BarChart3 className="w-8 h-8 text-[#8E44AD]" />}
            title="Student Portal"
            description="CIC and reps can log in to manage attendance and marks"
            link="/student-portal"
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, link }: { icon: React.ReactNode, title: string, description: string, link: string }) {
  return (
    <Link to={link} className="group p-8 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center">
      <div className="w-16 h-16 rounded-xl bg-gray-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </Link>
  );
}
