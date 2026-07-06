'use client';

import { BRD } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ShieldAlert, Clock, CheckCircle2, ChevronRight, FileText, Activity, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DocumentViewer({ brd, onSectionEdit }: { brd: BRD; onSectionEdit?: (sectionId: string) => void }) {
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id.replace('sec-', ''));
          }
        });
      },
      { rootMargin: '-20% 0px -60% 0px' }
    );

    brd.sections?.forEach((section) => {
      const el = document.getElementById(`sec-${section.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [brd.sections]);

  if (!brd.sections) return null;

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'must':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 ring-1 ring-red-500/20"><ShieldAlert className="w-3.5 h-3.5" /> Must Have</span>;
      case 'should':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 ring-1 ring-amber-500/20"><Clock className="w-3.5 h-3.5" /> Should Have</span>;
      case 'could':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 ring-1 ring-blue-500/20"><CheckCircle2 className="w-3.5 h-3.5" /> Could Have</span>;
      default:
        return null;
    }
  };

  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mt-8 mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2"><span class="w-1.5 h-6 bg-primary rounded-full inline-block"></span>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mt-10 mb-6 text-gray-900 dark:text-white border-b pb-2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-extrabold mb-8">$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong class="font-bold text-gray-900 dark:text-white">$1</strong>')
      .replace(/\*(.*)\*/gim, '<em class="italic text-gray-700 dark:text-gray-300">$1</em>')
      .replace(/^\s*-\s(.*)/gim, '<li class="ml-4 list-disc marker:text-primary mb-2">$1</li>')
      .replace(/\n\n/gim, '</p><p class="mb-4 leading-relaxed">')
      .replace(/^\n/gim, '<br />');

    return { __html: `<p class="leading-relaxed">${html}</p>` };
  };

  return (
    <div className="flex gap-8 max-w-[1400px] mx-auto">
      {/* Sidebar Navigation */}
      <div className="w-64 hidden lg:block flex-shrink-0">
        <div className="sticky top-24 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-5 shadow-lg shadow-gray-200/20 dark:shadow-black/20">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-4 h-4 text-primary" />
            <h4 className="font-bold text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest">Document Outline</h4>
          </div>
          <nav className="space-y-1.5 relative">
            <div className="absolute left-2.5 top-2 bottom-2 w-px bg-gradient-to-b from-gray-200 via-gray-200 to-transparent dark:from-gray-800 dark:via-gray-800 z-0"></div>
            {brd.sections.map(section => {
              const isActive = activeSection === section.id;
              return (
                <a 
                  key={section.id} 
                  href={`#sec-${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`sec-${section.id}`)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={cn(
                    "relative z-10 flex items-center gap-3 py-2 px-3 rounded-lg text-sm transition-all duration-300 group",
                    isActive 
                      ? "text-primary font-semibold bg-primary/10 dark:bg-primary/20 shadow-sm" 
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full transition-all duration-300",
                    isActive ? "bg-primary scale-150 shadow-[0_0_8px_rgba(var(--primary-rgb),0.6)]" : "bg-gray-300 dark:bg-gray-700 group-hover:scale-125 group-hover:bg-gray-400"
                  )} />
                  <span className="truncate">{section.title}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 space-y-8">
        {brd.sections.map(section => (
          <section 
            key={section.id} 
            id={`sec-${section.id}`} 
            className="scroll-mt-24 group relative bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 overflow-hidden"
          >
            {/* Ambient background glow */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="p-8 md:p-10">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-gray-800 relative">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 tracking-tight">
                    {section.title}
                  </h2>
                </div>

                {onSectionEdit && (
                  <button 
                    onClick={() => onSectionEdit(section.id)}
                    className="opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 flex items-center gap-2 text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-xl"
                  >
                    Edit Section <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div 
                className="prose-brd max-w-none mb-10 text-gray-700 dark:text-gray-300 text-lg leading-relaxed selection:bg-primary/20"
                dangerouslySetInnerHTML={renderMarkdown(section.content)}
              />

              {section.requirements && section.requirements.length > 0 && (
                <div className="mt-12 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-3 mb-6">
                    <AlertCircle className="w-5 h-5 text-gray-400" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Extracted Requirements</h3>
                    <span className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {section.requirements.length}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {section.requirements.map(req => (
                      <div 
                        key={req.id} 
                        className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group/req relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent to-transparent group-hover/req:from-primary/50 group-hover/req:to-primary transition-all duration-300"></div>
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <span className="inline-flex items-center px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-mono font-bold rounded">
                            {req.id}
                          </span>
                          {getPriorityBadge(req.priority)}
                        </div>
                        <p className="text-gray-800 dark:text-gray-200 font-medium mb-4 leading-snug">
                          {req.text}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-auto pt-4 border-t border-gray-100 dark:border-gray-800/50">
                          <span className="font-medium">Source:</span>
                          <span className="truncate max-w-[200px]" title={req.source}>{req.source}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
