import React, { useRef, useMemo, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "motion/react";
import { Cpu, ArrowUpRight, Zap, Globe, MessageSquare, Layers, Code, BarChart, Terminal, ChevronRight, Search, Plus, MapPin, ArrowRight, User } from "lucide-react";
import { cn } from "@/src/lib/utils";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Float, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

// --- Vekt 3D Scene (Real 3D Implementation) ---

const Orb = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: -(e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle rotation
      meshRef.current.rotation.x += 0.005;
      meshRef.current.rotation.y += 0.005;
      
      // Mouse interaction: slight tilt
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, mouse.x * 0.5, 0.1);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, mouse.y * 0.5, 0.1);
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={meshRef} args={[1, 100, 100]} scale={2.2}>
        <MeshDistortMaterial
          color="#F4E3B2"
          envMapIntensity={0.5}
          clearcoat={1}
          clearcoatRoughness={0}
          metalness={0.9}
          roughness={0.1}
          distort={0.4}
          speed={4}
        />
      </Sphere>
    </Float>
  );
};

const VektScene = () => {
  return (
    <div className="w-full h-full relative flex items-center justify-center">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} color="#74070E" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#45462A" />
        <pointLight position={[10, -10, 10]} intensity={0.8} color="#310E10" />
        <Orb />
      </Canvas>
      
      {/* Background Glow Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-brand-plum/10 to-bg-main" />
    </div>
  );
};

// --- Custom Cursor ---

const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      if (cursorRef.current && trailRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        trailRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("button, a, .interactive")) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleHover);
    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleHover);
    };
  }, []);

  return (
    <>
      <div 
        ref={cursorRef} 
        className={cn(
          "custom-cursor",
          isHovered && "active"
        )} 
      />
      <div ref={trailRef} className="cursor-trail" />
    </>
  );
};

// --- Magnetic Element ---

const Magnetic = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current!.getBoundingClientRect();
    const x = clientX - (left + width / 2);
    const y = clientY - (top + height / 2);
    ref.current!.style.transform = `translate3d(${x * 0.3}px, ${y * 0.3}px, 0)`;
  };

  const handleMouseLeave = () => {
    ref.current!.style.transform = `translate3d(0, 0, 0)`;
  };

  return (
    <div 
      ref={ref} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      className="magnetic-wrap"
    >
      {children}
    </div>
  );
};

// --- Kinetic Typography ---

const KineticText = ({ text, className, delay = 0 }: { text: string, className?: string, delay?: number }) => {
  return (
    <div className={cn("flex flex-wrap", className)}>
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 20, rotateX: -90 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ 
            duration: 0.5, 
            delay: delay + i * 0.03,
            ease: [0.215, 0.61, 0.355, 1]
          }}
          className="kinetic-char"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </div>
  );
};

// --- Infinite Marquee ---

const Marquee = ({ items }: { items: string[] }) => {
  return (
    <div className="marquee-container">
      <div className="marquee-content">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="text-4xl md:text-6xl font-display font-black mx-12 text-brand-primary/10 hover:text-brand-accent transition-colors cursor-default">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

// --- Image Reveal ---

const ImageReveal = ({ src, alt, className }: { src: string, alt: string, className?: string }) => {
  const [isActive, setIsActive] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsActive(true);
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("image-reveal-mask", isActive && "active", className)}>
      <img src={src} alt={alt} className="w-full h-full object-cover scroll-scale" referrerPolicy="no-referrer" />
    </div>
  );
};

// --- UI Components ---

const Overlays = () => null;

const Navbar = ({ onNavigate }: { onNavigate?: (id: string) => void }) => {
  const [scrolled, setScrolled] = useState(false);
  const navItems = [
    { label: "Vision", id: "hero" },
    { label: "Expertise", id: "expertise" },
    { label: "Projets", id: "projects" },
    { label: "Contact", id: "contact" }
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const offset = 80;
      const elementPosition = el.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
    onNavigate?.(id);
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-[100] px-6 py-4 transition-all duration-300",
      scrolled ? "bg-white/90 backdrop-blur-md shadow-sm border-b border-black/5 py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => handleClick("hero")}
        >
          <div className="w-8 h-8 bg-black flex items-center justify-center rounded-lg group-hover:bg-brand-accent transition-colors duration-300">
            <Terminal className="text-white w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-display font-bold tracking-tighter text-black leading-none">VEKT</span>
            <span className="text-[6px] font-bold tracking-[0.4em] text-brand-accent uppercase">Intelligence</span>
          </div>
        </div>
        
        <div className="hidden md:flex items-center space-x-10">
          {navItems.map((item) => (
            <button 
              key={item.label}
              onClick={() => handleClick(item.id)}
              className="text-[10px] font-bold tracking-[0.2em] uppercase text-black/50 hover:text-black transition-all duration-300"
            >
              {item.label}
            </button>
          ))}
          <button 
            className="px-6 py-2 rounded-lg bg-black text-white font-display font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-brand-accent transition-all duration-300"
            onClick={() => handleClick("contact")}
          >
            S'entretenir
          </button>
        </div>
      </div>
    </nav>
  );
};

const Hero = () => {
  return (
    <section id="hero" className="relative min-h-screen w-full bg-[#FDFCFB] flex flex-col justify-center px-6 md:px-12 py-20">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-brand-accent mb-6 block">
              Conseil Stratégique • IA & Data Science
            </span>
            <h1 className="text-6xl md:text-8xl font-display font-bold text-black leading-[1.1] tracking-tight mb-8">
              L'excellence algorithmique<br />
              <span className="text-brand-accent italic font-serif font-normal">au service</span> de votre vision.
            </h1>
            <p className="text-lg text-black/60 leading-relaxed max-w-xl mb-10">
              VEKT accompagne les entreprises dans la valorisation de leur capital data par le déploiement d'architectures décisionnelles et cognitives de pointe.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="px-8 py-4 bg-black text-white text-[10px] uppercase tracking-[0.2em] font-bold rounded-lg hover:bg-brand-accent transition-colors duration-300 shadow-lg">
                Nos Solutions
              </button>
              <button className="px-8 py-4 border border-black/10 text-black text-[10px] uppercase tracking-[0.2em] font-bold rounded-lg hover:bg-black hover:text-white transition-all duration-300">
                Audit de maturité
              </button>
            </div>
          </motion.div>
        </div>
        
        <div className="lg:col-span-5 relative hidden lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
            className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl relative"
          >
            <img 
              src="https://images.unsplash.com/photo-1518186285589-2f7649de83e0?q=80&w=2000&auto=format&fit=crop" 
              alt="Data Infrastructure" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/5" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Expertise = () => {
  return (
    <section id="expertise" className="py-32 px-6 md:px-12 bg-white relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20">
          <span className="text-[10px] font-bold tracking-[0.4em] text-brand-accent uppercase mb-4 block">Notre Savoir-Faire</span>
          <h2 className="text-4xl md:text-6xl font-display font-bold text-black mb-6">Expertise Algorithmique</h2>
          <p className="text-black/50 max-w-2xl text-lg">
            Nous transformons des problématiques complexes en solutions technologiques performantes et scalables.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { title: "IA Générative", icon: <Zap />, desc: "Déploiement de LLMs souverains et agents cognitifs." },
            { title: "Data Science", icon: <BarChart />, desc: "Modélisation prédictive et analyse de patterns complexes." },
            { title: "Architecture ML", icon: <Cpu />, desc: "Pipelines MLOps robustes et scalables." },
            { title: "Stratégie Data", icon: <Globe />, desc: "Gouvernance et valorisation de vos actifs numériques." }
          ].map((item, i) => (
            <div key={i} className="p-8 rounded-2xl border border-black/5 bg-black/[0.02] hover:bg-black/[0.04] transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center text-brand-accent mb-6">
                {React.cloneElement(item.icon as React.ReactElement, { className: "w-6 h-6" } as any)}
              </div>
              <h3 className="text-xl font-bold text-black mb-3">{item.title}</h3>
              <p className="text-black/50 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturedSection = () => {
  return (
    <section id="projects" className="py-32 px-6 md:px-12 bg-[#F9FAFB] border-y border-black/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        <div>
          <span className="text-[10px] font-bold tracking-[0.4em] text-brand-accent uppercase mb-4 block">Projets Clés</span>
          <h2 className="text-4xl md:text-6xl font-display font-bold text-black mb-8 leading-tight">
            Intelligence <span className="text-brand-accent italic font-serif font-normal">Décisionnelle</span>
          </h2>
          <p className="text-black/60 text-lg mb-10 leading-relaxed">
            De la finance à la santé, nous accompagnons les leaders dans l'intégration de l'IA au cœur de leurs processus métiers.
          </p>
          <ul className="space-y-4 mb-10">
            {["Prédiction de churn en temps réel", "Optimisation de supply chain par IA", "Analyse sémantique de documents légaux"].map((text, i) => (
              <li key={i} className="flex items-center gap-3 text-black/70 font-medium">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                {text}
              </li>
            ))}
          </ul>
          <button className="px-8 py-4 bg-black text-white text-[10px] uppercase tracking-[0.2em] font-bold rounded-lg hover:bg-brand-accent transition-colors duration-300">
            Voir nos études de cas
          </button>
        </div>
        
        <div className="rounded-3xl overflow-hidden shadow-xl aspect-video lg:aspect-auto h-full min-h-[400px]">
          <img 
            src="https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=1200&auto=format&fit=crop" 
            alt="Data Synergy" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer id="contact" className="py-24 px-6 md:px-12 bg-white border-t border-black/5">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-20">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-black flex items-center justify-center rounded-lg">
                <Terminal className="text-white w-5 h-5" />
              </div>
              <span className="text-2xl font-display font-bold tracking-tighter text-black">VEKT</span>
            </div>
            <p className="text-black/40 text-sm leading-relaxed max-w-xs">
              L'excellence algorithmique au service de votre vision stratégique.
            </p>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-6 block">Expertises</span>
            <div className="flex flex-col gap-3">
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">IA Générative</a>
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">Data Science</a>
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">Architecture ML</a>
            </div>
          </div>
          
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-6 block">Société</span>
            <div className="flex flex-col gap-3">
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">Notre Vision</a>
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">Méthodologie</a>
              <a href="#" className="text-black/50 hover:text-black text-sm transition-colors">Carrières</a>
            </div>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-6 block">Contact</span>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-black/50">
                <MapPin className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Paris • SF</span>
              </div>
              <div className="flex items-center gap-3 text-black/50">
                <MessageSquare className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">hello@vekt.ai</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="pt-12 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-black/30">
            © 2026 VEKT AI SOLUTIONS. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-8">
            <a href="#" className="text-[10px] font-bold tracking-[0.2em] uppercase text-black/30 hover:text-black transition-colors">Mentions Légales</a>
            <a href="#" className="text-[10px] font-bold tracking-[0.2em] uppercase text-black/30 hover:text-black transition-colors">Confidentialité</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Opening Poster (Inspired by Image 1) ---

// --- Opening Poster (Inspired by Image 1) ---

const OpeningPoster = ({ children, progress }: { children: React.ReactNode, progress: any }) => {
  const leftX = useTransform(progress, [0.05, 0.06], ["0%", "-100%"]);
  const rightX = useTransform(progress, [0.05, 0.06], ["0%", "100%"]);
  const panelsOpacity = useTransform(progress, [0.06, 0.07], [1, 0]);
  
  const lineOpacity = useTransform(progress, [0.04, 0.05, 0.06, 0.07], [0, 0.2, 0.2, 0]);
  const backgroundScale = useTransform(progress, [0.05, 0.06], [0.95, 1]);
  const backgroundOpacity = useTransform(progress, [0.04, 0.05], [0, 1]);

  return (
    <div className="relative h-screen w-full overflow-hidden flex items-center justify-center bg-bg-main">
      {/* Neural Network Background Decor */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-brand-accent)_1px,_transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* The revealed content (Hero) */}
      <motion.div 
        style={{ 
          scale: backgroundScale, 
          opacity: backgroundOpacity,
          pointerEvents: useTransform(progress, [0, 0.2], ["none", "auto"])
        }}
        className="absolute inset-0 z-0 bg-transparent"
      >
        {children}
      </motion.div>

      {/* Left Half Panel */}
      <motion.div 
        style={{ x: leftX, opacity: panelsOpacity }}
        className="absolute inset-y-0 left-0 w-1/2 bg-bg-main overflow-hidden z-20"
      >
        <div className="absolute inset-y-0 left-0 w-[100vw]">
          <PosterContent />
        </div>
      </motion.div>

      {/* Right Half Panel */}
      <motion.div 
        style={{ x: rightX, opacity: panelsOpacity }}
        className="absolute inset-y-0 right-0 w-1/2 bg-bg-main overflow-hidden z-20"
      >
        <div className="absolute inset-y-0 right-0 w-[100vw] left-[-50vw]">
          <PosterContent />
        </div>
      </motion.div>

      {/* Vertical Fold Line (Center) */}
      <motion.div 
        style={{ opacity: lineOpacity }}
        className="absolute inset-y-0 left-1/2 w-px bg-brand-primary/30 z-30 shadow-[0_0_20px_rgba(244,227,178,0.1)]" 
      />

      {/* Scroll Indicator */}
      <motion.div 
        style={{ opacity: useTransform(progress, [0, 0.1], [1, 0]) }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-4"
      >
        <span className="text-[8px] font-bold tracking-[0.5em] uppercase text-brand-primary/40">Scroll to Initialize</span>
        <div className="w-px h-12 bg-gradient-to-b from-brand-accent to-transparent" />
      </motion.div>
    </div>
  );
};

const PosterContent = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center py-24 overflow-hidden">
      {/* Grainy Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Abstract Geometric Shapes representing Logic */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            rotate: [0, 90, 180, 270, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -left-20 w-[600px] h-[600px] border border-brand-accent/5 rounded-full" 
        />
        <motion.div 
          animate={{ 
            rotate: [360, 270, 180, 90, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -right-20 w-[700px] h-[700px] border border-brand-primary/5 rounded-full" 
        />
      </div>

      <div className="container relative z-20 h-full flex flex-col justify-between min-h-[80vh] px-12 max-w-7xl mx-auto">
        {/* Top Text */}
        <div className="flex justify-between items-start w-full opacity-40">
          <p className="text-[10px] font-sans font-bold tracking-[0.3em] uppercase max-w-[250px] leading-relaxed">
            DATA IS THE RAW MATERIAL OF THE 21ST CENTURY
          </p>
          <p className="text-[10px] font-sans font-bold tracking-[0.3em] uppercase text-right max-w-[250px] leading-relaxed">
            INTELLIGENCE IS THE REFINERY
          </p>
        </div>

        {/* Center Content */}
        <div className="flex flex-col items-center justify-center py-20 relative">
          <div className="absolute -top-10 opacity-10">
            <BarChart className="w-48 h-48 text-brand-accent" />
          </div>
          
          <h2 className="text-8xl md:text-[14rem] font-sans font-black text-brand-primary tracking-[-0.05em] leading-none mb-8 relative z-10">
            VEKT
          </h2>
          
          <div className="text-center relative z-10">
            <p className="text-[12px] font-bold tracking-[0.6em] uppercase text-brand-accent mb-4">
              AI & DATA SCIENCE CONSULTING
            </p>
            <p className="text-[9px] font-medium tracking-[0.4em] uppercase text-brand-primary/30">
              ESTD 2026 / PARIS • SF
            </p>
          </div>
        </div>

        {/* Bottom Text */}
        <div className="flex justify-between items-end w-full opacity-40">
          <div className="text-[9px] font-medium tracking-[0.4em] uppercase leading-loose">
            <p>ALGORITHMIC STRATEGY</p>
            <p>NEURAL ARCHITECTURES</p>
            <p>PREDICTIVE MODELING</p>
          </div>
          <div className="text-[9px] font-medium tracking-[0.4em] uppercase text-right leading-loose">
            <p>LLM SYNTHESIS</p>
            <p>DATA GOVERNANCE</p>
            <p>COGNITIVE AUTOMATION</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export { Overlays, Navbar, Hero, Expertise, FeaturedSection, Footer, OpeningPoster };

