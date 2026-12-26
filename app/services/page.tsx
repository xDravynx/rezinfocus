"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import InquiryModal from '../components/InquiryModel';
import { 
  Briefcase, 
  Users, 
  Sparkles,
  Camera, 
  Clock, 
  CheckCircle2, 
  ArrowRight
} from 'lucide-react';

interface ServiceDetail {
  id: string;
  title: string;
  tagline: string;
  description: string;
  price: string;
  duration: string;
  deliverables: string[];
  icon: React.ReactNode;
  images: string[]; // Image sequence for the transformation effect
}

const detailedServices: ServiceDetail[] = [
  {
    id: "commercial",
    title: "Commercial & Branding",
    tagline: "Elevate your visual identity.",
    description: "High-contrast, bold imagery designed to elevate your brand identity and make your products stand out in a saturated market. Perfect for look-books, product launches, and editorial campaigns.",
    price: "Starting at $100",
    duration: "Half Day (4 hours) or Full Day (8 hours)",
    deliverables: [
      "Pre-shoot brand consultation & mood board",
      "High-resolution edited images (Print & Web ready)",
      "Commercial usage rights",
      "Online delivery gallery"
    ],
    icon: <Briefcase className="h-8 w-8 text-purple-500" />,
    images: []
  },
  {
    id: "event",
    title: "Event & Wedding Coverage",
    tagline: "Authentic, candid storytelling.",
    description: "Documenting weddings, elopements, and intimate family events with a focus on candid, unseen moments and raw emotional storytelling. We capture the day as it naturally unfolds.",
    price: "Starting at $250",
    duration: "6 to 10 hours coverage",
    deliverables: [
      "Complimentary engagement session",
      "Private digital gallery with print release"
    ],
    icon: <Users className="h-8 w-8 text-purple-500" />,
    images: ["/wedding.png", "/wedding1.jpeg", "/wedding3.jpeg", "/wedding4.jpeg"]
  },
  {
    id: "portraiture",
    title: "Creative Portraiture",
    tagline: "Striking, stylized individuality.",
    description: "Stylized, striking portraits that capture raw individuality through expert lighting, deep shadows, and bold compositions. Ideal for artists, musicians, models, and personal branding.",
    price: "Starting at $75",
    duration: "1 to 2 hours",
    deliverables: [
      "Multiple wardrobe changes (2-3x) (3+ additional fees may apply)",
      "Studio or on-location lighting setup",
      "15 high-end retouched final images",
      "Style and posing guidance"
    ],
    icon: <Sparkles className="h-8 w-8 text-purple-500" />,
    images: ["/port.jpeg", "/port1.jpeg", "/port2.jpeg"]
  },
  {
    id: "minis",
    title: "Minis",
    tagline: "Quick, impactful, and seasonal.",
    description: "Short and sweet sessions perfect for quick family updates, couples, or seasonal portraits. High energy, fast-paced, and beautifully curated at a pre-selected location.",
    price: "$25",
    duration: "30 minutes",
    deliverables: [
      "Pre-selected stylized location",
      "5 to 10 high-resolution edited images",
      "Online delivery gallery",
      "Print release included"
    ],
    icon: <Camera className="h-8 w-8 text-purple-500" />,
    images: ["/mini1.jpeg", "/mini2.jpeg", "/mini3.jpeg", "/mini4.jpeg", "/mini5.jpeg", "/mini6.jpeg", "/mini7.jpeg"]
  }
];

// Sub-component to manage the transforming photo carousel effect
function TransformingImageGallery({ images }: { images: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3500); // Changes image every 3.5 seconds
    return () => clearInterval(interval);
  }, [images.length]);

  if (images.length === 0) {
    return (
      <div className="w-full md:w-1/2 aspect-square md:aspect-[4/5] bg-zinc-900 rounded-sm border border-zinc-800 flex items-center justify-center text-stone-500 text-sm">
        Photos coming soon
      </div>
    );
  }

  return (
    <div className="w-full md:w-1/2 aspect-square md:aspect-[4/5] bg-zinc-900 rounded-sm border border-zinc-800 relative overflow-hidden group shadow-2xl">
      {images.map((src, idx) => (
        <div
          key={src + idx}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            idx === currentIndex ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-105'
          }`}
        >
          <Image 
            src={src} 
            alt="Service transformation stage" 
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent pointer-events-none z-20" />
      <div className="absolute bottom-4 left-4 z-30 bg-black/60 backdrop-blur-md px-3 py-1 rounded text-xs text-stone-300 border border-white/10 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
        Stage {currentIndex + 1} of {images.length}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string>("General Inquiry");

  const handleBookNow = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setIsModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-stone-200 font-sans selection:bg-purple-900 selection:text-white pt-24 pb-12 overflow-hidden">
      
      {/* Navigation */}
      <nav className="border-b border-purple-900/30 bg-zinc-950/80 backdrop-blur-md fixed w-full top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image src='/rezLogo.png' className="text-purple-700 h-24 w-24 object-contain" alt="Rez in Focus Logo" width={96} height={96} />
          </Link>
          <div className="flex gap-6 text-sm font-medium tracking-wide">
            <Link href="/" className="hover:text-purple-500 transition-colors">Home</Link>
            <Link href="/services" className="text-purple-500 transition-colors">Services</Link>
          </div>
        </div>
      </nav>

      {/* Page Header */}
      <section className="max-w-6xl mx-auto px-4 mb-20 mt-12 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-6 bg-gradient-to-br from-stone-100 to-stone-500 bg-clip-text text-transparent">
          Investment & Services
        </h1>
        <p className="text-lg md:text-xl text-stone-400 max-w-2xl mx-auto leading-relaxed">
          Transparent pricing and tailored packages designed to bring your boldest visual concepts to life. 
        </p>
      </section>

      {/* Detailed Services Layout */}
      <section className="max-w-6xl mx-auto px-4 space-y-24">
        {detailedServices.map((service, index) => (
          <div 
            key={service.id} 
            className={`flex flex-col md:flex-row gap-12 items-center ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}
          >
            {/* Transforming Photo Sequence Container */}
            <TransformingImageGallery images={service.images} />

            {/* Content Side */}
            <div className="w-full md:w-1/2 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  {service.icon}
                  <span className="text-purple-500 font-semibold tracking-wide uppercase text-sm">{service.tagline}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-stone-100 mb-4">{service.title}</h2>
                <p className="text-stone-400 leading-relaxed text-lg">
                  {service.description}
                </p>
              </div>

              <div className="bg-zinc-900/40 border border-purple-900/20 rounded-sm p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                  <div>
                    <p className="text-sm text-stone-500 uppercase tracking-wider mb-1">Investment</p>
                    <p className="text-2xl font-bold text-stone-200">{service.price}</p>
                  </div>
                  <div className="flex items-center gap-2 text-stone-400">
                    <Clock className="h-5 w-5 text-purple-600" />
                    <span>{service.duration}</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-stone-500 uppercase tracking-wider mb-4">What's Included</p>
                  <ul className="space-y-3">
                    {service.deliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-stone-300">
                        <CheckCircle2 className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button type="button" 
                onClick={() => handleBookNow(service.title)}
                className="cursor-pointer group flex items-center gap-2 bg-stone-100 hover:bg-stone-300 text-zinc-950 px-8 py-4 rounded-sm font-bold tracking-wide transition-all"
              >
                Inquire Now
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* The Process Section */}
      <section className="mt-32 border-t border-purple-900/20 bg-zinc-900/20 py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-stone-100 mb-4">How It Works</h2>
            <p className="text-stone-400">A seamless process from the first email to the final gallery.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-[1px] bg-gradient-to-r from-purple-900/0 via-purple-600/50 to-purple-900/0 z-0" />
            
            {[
              { step: "01", title: "Consultation", desc: "We discuss your vision, vibe, and requirements to ensure we're the perfect fit." },
              { step: "02", title: "The Shoot", desc: "Relax and let the creative process happen. I guide you through posing and lighting." },
              { step: "03", title: "Delivery", desc: "Receive your high-resolution, professionally retouched gallery within the agreed timeline." }
            ].map((item, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center p-6 bg-zinc-950 border border-zinc-800 rounded-sm">
                <div className="w-16 h-16 rounded-full bg-zinc-900 border-2 border-purple-800 flex items-center justify-center text-xl font-bold text-purple-400 mb-6 shadow-[0_0_15px_rgba(153,27,27,0.2)]">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-stone-200 mb-3">{item.title}</h3>
                <p className="text-stone-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {isModalOpen && (
        <InquiryModal initialService={selectedService} onClose={() => setIsModalOpen(false)} />
      )}
    </main>
  );
}