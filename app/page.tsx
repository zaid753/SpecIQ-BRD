'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useAuthContext } from '@/lib/auth-context';
import Footer from '@/components/layout/Footer';
import { useTheme } from 'next-themes';
import {
  Sparkles,
  Menu,
  X,
  Mail,
  MessageSquare,
  FileText,
  ArrowRight,
  ChevronDown,
  Database,
  Filter,
  Link as LinkIcon,
  AlertTriangle,
  Plug,
  FileCheck,
  Download,
  Brain,
  BarChart3,
  Clock,
  Shield,
  Zap,
  CheckCircle2,
  Star,
  Users,
  Globe,
  Lock,
  Layers,
  Target,
  TrendingUp,
  Quote,
  Play,
  Sun,
  Moon,
} from 'lucide-react';

/* ─── Animated Counter Hook ─── */
function useAnimatedCounter(target: number, duration = 2000, startOnView = true) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(!startOnView);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOnView) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHasStarted(true); },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [startOnView]);

  useEffect(() => {
    if (!hasStarted) return;
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [hasStarted, target, duration]);

  return { count, ref };
}

/* ─── Scroll Animation Hook ─── */
function useScrollAnimations() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );
    const elements = document.querySelectorAll('.scroll-animate');
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ─── Typing Animation ─── */
function TypingAnimation() {
  const texts = [
    'meeting transcripts',
    'Slack threads',
    'email chains',
    'uploaded documents',
    'stakeholder notes',
  ];
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const text = texts[currentIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(text.substring(0, currentText.length + 1));
        if (currentText.length === text.length) {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        setCurrentText(text.substring(0, currentText.length - 1));
        if (currentText.length === 0) {
          setIsDeleting(false);
          setCurrentIndex((prev) => (prev + 1) % texts.length);
        }
      }
    }, isDeleting ? 30 : 80);
    return () => clearTimeout(timeout);
  }, [currentText, currentIndex, isDeleting, texts]);

  return (
    <span className="inline-block min-w-[200px] text-left">
      <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 bg-clip-text text-transparent">
        {currentText}
      </span>
      <span className="animate-blink ml-0.5 inline-block h-[1em] w-[2px] bg-indigo-500 align-middle" />
    </span>
  );
}

/* ─── Animated Flow Diagram ─── */
function FlowDiagram() {
  return (
    <div className="relative mx-auto mt-16 flex max-w-3xl items-center justify-center gap-4 px-4 lg:mt-20">
      <div className="flex flex-col gap-4">
        {[
          { icon: Mail, label: 'Email', delay: '0s' },
          { icon: MessageSquare, label: 'Slack', delay: '0.3s' },
          { icon: FileText, label: 'Files', delay: '0.6s' },
        ].map(({ icon: Icon, label, delay }) => (
          <div key={label} className="animate-fade-in-up flex flex-col items-center gap-1" style={{ animationDelay: delay }}>
            <div className="flow-card flex h-14 w-14 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md hover:-translate-y-1 dark:border-gray-700 dark:bg-gray-800 lg:h-16 lg:w-16">
              <Icon className="h-6 w-6 text-indigo-500 lg:h-7 lg:w-7" />
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
          </div>
        ))}
      </div>

      <div className="relative flex-1">
        <svg className="h-32 w-full" viewBox="0 0 200 120" fill="none">
          <path d="M0 20 Q100 20 180 60" stroke="url(#line-gradient)" strokeWidth="2" strokeDasharray="6 4" className="animate-pulse opacity-60" />
          <path d="M0 60 Q100 60 180 60" stroke="url(#line-gradient)" strokeWidth="2" strokeDasharray="6 4" className="opacity-80" />
          <path d="M0 100 Q100 100 180 60" stroke="url(#line-gradient)" strokeWidth="2" strokeDasharray="6 4" className="animate-pulse opacity-60" />
          <circle r="3" fill="#818cf8">
            <animateMotion dur="2s" repeatCount="indefinite" path="M0 20 Q100 20 180 60" />
          </circle>
          <circle r="3" fill="#a78bfa">
            <animateMotion dur="2.5s" repeatCount="indefinite" path="M0 60 Q100 60 180 60" />
          </circle>
          <circle r="3" fill="#818cf8">
            <animateMotion dur="3s" repeatCount="indefinite" path="M0 100 Q100 100 180 60" />
          </circle>
          <defs>
            <linearGradient id="line-gradient" x1="0" y1="0" x2="200" y2="0">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="animate-pulse-glow flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xl lg:h-24 lg:w-24">
          <Sparkles className="h-10 w-10 text-white lg:h-12 lg:w-12" />
        </div>
        <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">AI Engine</span>
      </div>

      <div className="flex items-center">
        <ArrowRight className="h-8 w-8 animate-pulse text-violet-500" />
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-emerald-200 bg-emerald-50 shadow-sm dark:border-emerald-700 dark:bg-emerald-900/30 lg:h-20 lg:w-20">
          <FileCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400 lg:h-10 lg:w-10" />
        </div>
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">BRD</span>
      </div>
    </div>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode; title: string; description: string; color: string }) {
  return (
    <div className="scroll-animate group rounded-2xl border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-indigo-200 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-800">
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${color} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
      <p className="leading-relaxed text-gray-600 dark:text-gray-400 text-sm">{description}</p>
    </div>
  );
}

/* ─── Step Card ─── */
function StepCard({ number, icon, title, description }: { number: number; icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="scroll-animate flex flex-col items-center text-center group">
      <div className="relative mb-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-indigo-500/30">
          {icon}
        </div>
        <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold text-indigo-600 shadow-md ring-2 ring-indigo-100 dark:bg-gray-800 dark:text-indigo-400 dark:ring-gray-700">
          {number}
        </span>
      </div>
      <h3 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
      <p className="max-w-[160px] text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}

/* ─── Testimonial Card ─── */
function TestimonialCard({ quote, name, role, company }: { quote: string; name: string; role: string; company: string }) {
  return (
    <div className="scroll-animate rounded-2xl border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">
      <Quote className="mb-4 h-8 w-8 text-indigo-200 dark:text-indigo-800" />
      <p className="mb-6 text-gray-600 dark:text-gray-400 leading-relaxed italic">&ldquo;{quote}&rdquo;</p>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
          {name.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">{name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{role}, {company}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Floating Particles Background ─── */
function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const numParticles = Math.min(Math.floor(window.innerWidth / 15), 100);
    
    const mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseOut = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseOut);

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      
      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.size = Math.random() * 2 + 0.5;
      }
      
      update() {
        if (this.x < 0 || this.x > canvas!.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas!.height) this.vy = -this.vy;
        
        this.x += this.vx;
        this.y += this.vy;

        // Mouse interaction repel effect
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 120;
        
        if (distance < maxDist) {
           const force = (maxDist - distance) / maxDist;
           this.x -= (dx / distance) * force * 2;
           this.y -= (dy / distance) * force * 2;
        }
      }
      
      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        const isDark = document.documentElement.classList.contains('dark');
        ctx.fillStyle = isDark ? 'rgba(129, 140, 248, 0.5)' : 'rgba(79, 70, 229, 0.3)';
        ctx.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];
      for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark = document.documentElement.classList.contains('dark');
      const lineColor = isDark ? '129, 140, 248' : '79, 70, 229';
      
      particles.forEach((p, index) => {
        p.update();
        p.draw();
        
        for (let j = index; j < particles.length; j++) {
          const dx = p.x - particles[j].x;
          const dy = p.y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${lineColor}, ${0.15 - distance / 120 * 0.15})`;
            ctx.lineWidth = 1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    const handleResize = () => {
      init();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="h-full w-full opacity-60 transition-opacity duration-1000" 
      />
    </div>
  );
}

/* ─── Main Landing Page ─── */
export default function LandingPage() {
  const { user, isLoading, setShowLoginModal } = useAuthContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useScrollAnimations();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGetStarted = () => {
    if (user) {
      window.location.href = '/workspace';
    } else {
      setShowLoginModal(true);
    }
  };

  return (
    <div className="min-h-screen">
      {/* ─── Navbar ─── */}
      <nav
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-gray-200/50 bg-white/80 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-950/80'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-xl font-bold text-transparent dark:from-indigo-400 dark:to-violet-400">
              SpecIQ
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">How It Works</a>
            <a href="#testimonials" className="text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">Testimonials</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            )}
            {user ? (
              <Link href="/dashboard" className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:brightness-110">
                Dashboard
              </Link>
            ) : (
              <>
                <button onClick={() => setShowLoginModal(true)} className="rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                  Log In
                </button>
                <button onClick={() => setShowLoginModal(true)} className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:brightness-110">
                  Get Started Free
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            )}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="animate-fade-in border-t border-gray-200 bg-white/95 px-6 pb-4 pt-2 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95 md:hidden">
            <div className="flex flex-col gap-2">
              <a href="#features" className="rounded-lg px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300">Features</a>
              <a href="#how-it-works" className="rounded-lg px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300">How It Works</a>
              {user ? (
                <Link href="/dashboard" className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-center text-sm font-medium text-white">Dashboard</Link>
              ) : (
                <>
                  <button onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false); }} className="rounded-lg px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300">Log In</button>
                  <button onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false); }} className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white">Get Started Free</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden px-6 pb-20 pt-32 lg:pt-44">
        <ParticleBackground />
        <div className="absolute left-1/4 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-200/30 blur-[100px] dark:bg-indigo-900/20" />
        <div className="absolute right-1/4 top-20 -z-10 h-[400px] w-[400px] rounded-full bg-violet-200/25 blur-[100px] dark:bg-violet-900/15" />
        <div className="absolute left-1/2 top-1/2 -z-10 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-200/20 blur-[80px] dark:bg-purple-900/10" />

        <div className="mx-auto max-w-5xl text-center">
          {/* H1 with typing animation */}
          <h1 className="animate-fade-in-up mx-auto max-w-4xl text-4xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-[3.5rem]">
            Turn{' '}
            <TypingAnimation />
            <br className="hidden sm:block" />
            Into{' '}
            <span className="animate-gradient bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-[length:200%_auto] bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400">
              Professional BRDs
            </span>
            {' '}— In Minutes
          </h1>

          <p className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400 lg:text-xl" style={{ animationDelay: '200ms' }}>
            SpecIQ ingests emails, Slack threads, meeting transcripts, and files — then
            intelligently structures them into complete, citation-backed Business Requirements
            Documents with AI.
          </p>

          {/* CTAs */}
          <div className="animate-fade-in-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row" style={{ animationDelay: '400ms' }}>
            <button
              onClick={handleGetStarted}
              className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:shadow-indigo-500/40"
            >
              <span className="relative z-10 flex items-center gap-2">
                Generate My First BRD
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-violet-600 to-purple-600 transition-transform duration-500 group-hover:translate-x-0" />
            </button>
            <a
              href="#how-it-works"
              className="group flex items-center gap-2 rounded-xl border border-gray-300 px-8 py-4 text-base font-medium text-gray-700 transition-all hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              <Play className="h-4 w-4 text-indigo-500" />
              See How It Works
            </a>
          </div>

          {/* Social proof mini */}
          <div className="animate-fade-in-up mt-8 flex flex-col items-center gap-2" style={{ animationDelay: '600ms' }}>
            <div className="flex -space-x-2">
              {['bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500'].map((bg, i) => (
                <div key={i} className={`flex h-8 w-8 items-center justify-center rounded-full ${bg} text-xs font-bold text-white ring-2 ring-white dark:ring-gray-950`}>
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-gray-700 dark:text-gray-300">1,500+</span> BRDs generated by teams worldwide
            </p>
          </div>

          <FlowDiagram />
        </div>
      </section>


      {/* ─── Features Section ─── */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="scroll-animate mb-16 text-center">
            <span className="mb-3 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              Features
            </span>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white lg:text-4xl">
              Everything You Need to Generate<br className="hidden sm:block" /> Professional BRDs
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
              From multi-source ingestion to AI-powered editing, SpecIQ handles the entire requirements documentation workflow.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard icon={<Database className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />} title="Multi-Source Ingestion" description="Import from Gmail, Slack, meeting transcripts, and uploaded files. SpecIQ normalizes everything into a unified format." color="bg-indigo-50 dark:bg-indigo-950/50" />
            <FeatureCard icon={<Filter className="h-6 w-6 text-violet-600 dark:text-violet-400" />} title="Intelligent Noise Filtering" description="AI automatically separates actionable requirements from casual chatter, pleasantries, and off-topic discussions." color="bg-violet-50 dark:bg-violet-950/50" />
            <FeatureCard icon={<FileText className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />} title="Structured BRD Output" description="Every document follows a standardized template with executive summary, scope, requirements, constraints, and acceptance criteria." color="bg-emerald-50 dark:bg-emerald-950/50" />
            <FeatureCard icon={<MessageSquare className="h-6 w-6 text-amber-600 dark:text-amber-400" />} title="Natural Language Editing" description='Edit your BRD using plain English commands like "Make the scope section more detailed" or "Add a performance requirement."' color="bg-amber-50 dark:bg-amber-950/50" />
            <FeatureCard icon={<LinkIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />} title="Citation & Explainability" description="Every requirement is linked back to its source conversation, providing full traceability and stakeholder attribution." color="bg-blue-50 dark:bg-blue-950/50" />
            <FeatureCard icon={<AlertTriangle className="h-6 w-6 text-rose-600 dark:text-rose-400" />} title="Conflict Detection" description="Automatically identifies contradictory requirements from different stakeholders and surfaces them for resolution." color="bg-rose-50 dark:bg-rose-950/50" />
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="scroll-animate mb-16 text-center">
            <span className="mb-3 inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
              How It Works
            </span>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white lg:text-4xl">
              Five Steps to a Professional BRD
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-gray-600 dark:text-gray-400">
              From scattered conversations to polished requirements document in minutes.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-gradient-to-r from-indigo-300 via-violet-300 to-purple-300 dark:from-indigo-700 dark:via-violet-700 dark:to-purple-700 lg:block" />
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
              <StepCard number={1} icon={<Plug className="h-7 w-7 text-white" />} title="Connect Sources" description="Link Gmail, Slack, or upload documents directly." />
              <StepCard number={2} icon={<Sparkles className="h-7 w-7 text-white" />} title="AI Ingestion" description="AI parses and extracts requirements from all sources." />
              <StepCard number={3} icon={<FileCheck className="h-7 w-7 text-white" />} title="Review BRD" description="Review the structured document with citations." />
              <StepCard number={4} icon={<MessageSquare className="h-7 w-7 text-white" />} title="Edit with AI" description="Refine sections using natural language commands." />
              <StepCard number={5} icon={<Download className="h-7 w-7 text-white" />} title="Export" description="Download as PDF, DOCX, or share a live link." />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Interactive Demo Preview ─── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="scroll-animate mb-16 text-center">
            <span className="mb-3 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              Live Preview
            </span>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white lg:text-4xl">
              See SpecIQ in Action
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-gray-600 dark:text-gray-400">
              Watch how raw communication data transforms into a structured BRD.
            </p>
          </div>

          <div className="scroll-animate mx-auto max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-200/50 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none">
            {/* Mock browser chrome */}
            <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <div className="ml-4 flex-1 rounded-md bg-gray-200/60 px-3 py-1.5 text-xs text-gray-400 dark:bg-gray-800">
                app.speciq.ai/workspace
              </div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-gray-200 dark:divide-gray-800">
              {/* Left: Input sources */}
              <div className="p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Sources</p>
                {['Team standup notes.txt', 'Client email thread.eml', 'Sprint planning.md'].map((file, i) => (
                  <div key={i} className="mb-2 flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 dark:bg-indigo-950/30" style={{ animationDelay: `${i * 200}ms` }}>
                    <FileText className="h-3.5 w-3.5 text-indigo-500" />
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{file}</span>
                  </div>
                ))}
              </div>
              {/* Center: Processing */}
              <div className="flex flex-col items-center justify-center p-5">
                <div className="mb-3 animate-pulse-glow rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-4">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Processing...</p>
                <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div className="animate-progress h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" />
                </div>
              </div>
              {/* Right: Output */}
              <div className="p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Generated BRD</p>
                <div className="space-y-2">
                  {['Executive Summary', 'Scope & Objectives', 'Functional Requirements', 'Acceptance Criteria'].map((section, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-xs text-gray-700 dark:text-gray-300">{section}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Advanced Capabilities ─── */}
      <section className="border-y border-gray-200 bg-gray-50/50 px-6 py-24 dark:border-gray-800 dark:bg-gray-900/50">
        <div className="mx-auto max-w-4xl">
          <div className="scroll-animate mb-12 text-center">
            <span className="mb-3 inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
              Advanced
            </span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white lg:text-3xl">
              Enterprise-Grade Capabilities
            </h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Built for teams that demand precision and traceability.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: <BarChart3 className="h-5 w-5 text-indigo-500" />, title: 'Requirement Traceability Matrix', description: 'Automatically generate an RTM mapping requirements to source conversations and stakeholders.' },
              { icon: <Brain className="h-5 w-5 text-violet-500" />, title: 'Stakeholder Sentiment Analysis', description: 'Gauge stakeholder enthusiasm and resistance for each requirement to prioritize effectively.' },
              { icon: <Shield className="h-5 w-5 text-rose-500" />, title: 'Conflict Detection', description: 'Surface contradictory requirements from different stakeholders before they become costly issues.' },
              { icon: <TrendingUp className="h-5 w-5 text-emerald-500" />, title: 'Automated Status Reports', description: 'Generate progress reports and requirement coverage summaries for stakeholder updates.' },
            ].map(({ icon, title, description }) => (
              <div key={title} className="scroll-animate group rounded-xl border border-gray-200 bg-white p-5 transition-all duration-300 hover:bg-indigo-50/30 hover:shadow-md hover:border-indigo-200 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-indigo-950/20 dark:hover:border-indigo-800">
                <div className="mb-3 flex items-center gap-3">
                  <div className="transition-transform duration-300 group-hover:scale-110">{icon}</div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section id="testimonials" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="scroll-animate mb-16 text-center">
            <span className="mb-3 inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              Testimonials
            </span>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white lg:text-4xl">
              Loved by Product Teams
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-gray-600 dark:text-gray-400">
              See how teams are transforming their requirements process with SpecIQ.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <TestimonialCard quote="SpecIQ cut our BRD creation time from 2 weeks to 2 hours. The AI understands context from our Slack threads better than most junior BAs." name="Sarah Chen" role="VP of Product" company="TechCorp" />
            <TestimonialCard quote="The conflict detection feature alone saved us from a costly miscommunication. It flagged contradictory requirements from two different stakeholders instantly." name="Marcus Rivera" role="Senior PM" company="InnovateLabs" />
            <TestimonialCard quote="I love that every requirement in the BRD is traceable back to the exact email or meeting note. It makes stakeholder reviews a breeze." name="Priya Sharma" role="Business Analyst" company="DataFlow" />
          </div>
        </div>
      </section>



      {/* ─── FAQ Section ─── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-3xl">
          <div className="scroll-animate mb-16 text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: 'What is a BRD?', a: 'A Business Requirements Document (BRD) is a formal document that outlines the business needs, objectives, and requirements for a project. It serves as a contract between stakeholders and the development team.' },
              { q: 'How does SpecIQ use AI?', a: 'SpecIQ uses Google Gemini AI to analyze your communication data, extract requirements, detect conflicts, and generate structured documents. The AI understands context, separates noise from signal, and produces professional output.' },
              { q: 'Is my data secure?', a: 'Yes. All data is encrypted in transit and at rest. We use Firebase Authentication for secure access control. Your documents are private and only accessible to you and people you explicitly share them with.' },
              { q: 'Can I edit the generated BRD?', a: 'Absolutely! SpecIQ provides a natural language editing bar where you can instruct the AI to make changes like "Make the scope section more detailed" or "Add a security requirement." You can also manually edit any section.' },
              { q: 'What file formats can I export?', a: 'You can export your BRDs as PDF, DOCX (Word), Markdown, or JSON. Each format is professionally formatted with proper headings, tables, and styling.' },
            ].map(({ q, a }, i) => (
              <details key={i} className="scroll-animate group rounded-xl border border-gray-200 bg-white transition-all hover:shadow-sm dark:border-gray-800 dark:bg-gray-900 [&[open]]:shadow-md">
                <summary className="flex cursor-pointer items-center justify-between px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                  {q}
                  <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
