import React, { useState, useEffect, useRef } from 'react';
import { GeminiVoiceService } from './services/geminiService';
import { AgentStatus, TranscriptionEntry } from './types';
import { Visualizer } from './components/Visualizer';
import { HEALTHY_MINDS_KB } from './constants';

const Logo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 400 350" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M123.5 60H173.5V230H123.5V60Z" fill="#E31E24"/>
    <path d="M226.5 60H276.5V230H226.5V60Z" fill="#E31E24"/>
    <path d="M173.5 130H226.5V175H173.5V130Z" fill="#E31E24"/>
    <path d="M219 90.5C219 90.5 240.5 86 244.5 110.5C248.5 135 219 139 219 139C219 139 214 116 219 90.5Z" fill="url(#leaf_grad_1)"/>
    <path d="M152 143.5C152 143.5 195 124.5 245.5 174.5C270.75 199.5 277 241 277 241C277 241 217 221 177.5 179C162.5 163 152 143.5 152 143.5Z" fill="url(#leaf_grad_2)"/>
    <text x="200" y="275" textAnchor="middle" fill="#0F172A" style={{ font: 'bold 38px sans-serif' }}>HEALTHY MINDS</text>
    <text x="200" y="315" textAnchor="middle" fill="#E31E24" style={{ font: '500 18px sans-serif', letterSpacing: '0.4em' }}>DUBAI</text>
    <defs>
      <linearGradient id="leaf_grad_1" x1="219" y1="90.5" x2="244.5" y2="139" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#A6CE39"/>
        <stop offset="1" stopColor="#39B54A"/>
      </linearGradient>
      <linearGradient id="leaf_grad_2" x1="152" y1="143.5" x2="277" y2="241" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#A6CE39"/>
        <stop offset="1" stopColor="#39B54A"/>
      </linearGradient>
    </defs>
  </svg>
);

const App: React.FC = () => {
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);
  const [transcriptions, setTranscriptions] = useState<TranscriptionEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successLead, setSuccessLead] = useState<boolean>(false);
  const [attemptingLead, setAttemptingLead] = useState<boolean>(false);
  const [leadError, setLeadError] = useState<boolean>(false);
  const [showFAQ, setShowFAQ] = useState(false);
  
  const serviceRef = useRef<GeminiVoiceService | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const currentInputRef = useRef('');
  const currentOutputRef = useRef('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [transcriptions]);

  const handleToggle = async () => {
    if (status !== AgentStatus.IDLE && status !== AgentStatus.ERROR) {
      serviceRef.current?.disconnect();
      setStatus(AgentStatus.IDLE);
      return;
    }

    setStatus(AgentStatus.CONNECTING);
    setError(null);
    setSuccessLead(false);
    setLeadError(false);

    const service = new GeminiVoiceService();
    serviceRef.current = service;

    try {
      await service.connect({
        onOpen: () => setStatus(AgentStatus.LISTENING),
        onMessage: (message) => {
          if (message.serverContent?.modelTurn) setStatus(AgentStatus.SPEAKING);

          if (message.serverContent?.outputTranscription) {
            currentOutputRef.current += message.serverContent.outputTranscription.text;
            setStatus(AgentStatus.SPEAKING);
          } else if (message.serverContent?.inputTranscription) {
            currentInputRef.current += message.serverContent.inputTranscription.text;
            setStatus(prev => (prev === AgentStatus.LISTENING || prev === AgentStatus.SPEAKING) ? AgentStatus.THINKING : prev);
          }

          if (message.serverContent?.turnComplete) {
            const input = currentInputRef.current;
            const output = currentOutputRef.current;
            if (input || output) {
              setTranscriptions(prev => [
                ...prev,
                ...(input ? [{ text: input, sender: 'user' as const, timestamp: Date.now() }] : []),
                ...(output ? [{ text: output, sender: 'agent' as const, timestamp: Date.now() }] : [])
              ]);
            }
            currentInputRef.current = '';
            currentOutputRef.current = '';
            setStatus(AgentStatus.LISTENING);
          }

          if (message.serverContent?.interrupted) {
            setStatus(AgentStatus.LISTENING);
            currentOutputRef.current = '';
          }
        },
        onLeadAttempt: () => {
          setAttemptingLead(true);
        },
        onLeadSubmitted: (data, success) => {
          setAttemptingLead(false);
          if (success) {
            setSuccessLead(true);
            setTimeout(() => setSuccessLead(false), 8000);
          } else {
            setLeadError(true);
            setTimeout(() => setLeadError(false), 8000);
          }
        },
        onError: (err) => {
          console.error('Service error:', err);
          setError("I encountered a connection issue. Please try restarting our session.");
          setStatus(AgentStatus.ERROR);
        },
        onClose: () => setStatus(AgentStatus.IDLE)
      });
    } catch (err: any) {
      setError(err?.message || "Microphone access is required to speak with our concierge.");
      setStatus(AgentStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-[#F8FAFC]">
      
      {/* Subtle background decoration */}
      <div className="fixed inset-0 pointer-events-none opacity-40">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-50 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-50 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
      </div>

      <header className="w-full max-w-7xl px-8 py-8 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <Logo className="w-16 h-16" />
          <div className="hidden sm:block">
            <h1 className="text-xl font-serif font-bold tracking-widest text-slate-900 uppercase">Healthy Minds</h1>
            <p className="text-[10px] tracking-[0.3em] text-[#E31E24] font-bold uppercase">Dubai Wellness Center</p>
          </div>
        </div>
        
        <nav className="flex items-center gap-8 text-[11px] font-bold uppercase tracking-widest">
          <a href="https://www.healthyminds.ae" target="_blank" className="text-slate-500 hover:text-[#E31E24] transition-colors">Website</a>
          <button 
            onClick={() => setShowFAQ(!showFAQ)}
            className="px-6 py-2.5 bg-white border border-slate-200 rounded-full shadow-sm hover:border-[#E31E24] hover:text-[#E31E24] transition-all"
          >
            Insights
          </button>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12 px-8 py-8 z-10">
        
        {/* Left: Content Area */}
        <div className="flex-1 text-center lg:text-left space-y-8">
          <div className="space-y-4">
            <span className="text-[#E31E24] font-black uppercase tracking-[0.4em] text-[10px]">Private Concierge Experience</span>
            <h2 className="text-5xl md:text-7xl font-serif text-slate-900 leading-[1.1]">
              Expert <br/> <span className="text-[#E31E24]">Nutrition</span> Guidance.
            </h2>
            <p className="text-slate-500 max-w-md text-base leading-relaxed font-medium">
              Speak with our private wellness concierge about your dietary goals. Our chef-crafted meal plans are tailored for elite performance and fat loss.
            </p>
          </div>

          <button
            onClick={handleToggle}
            className={`px-12 py-5 rounded-full text-xs font-black uppercase tracking-[0.3em] transition-all duration-300 active:scale-95 shadow-lg ${
              status === AgentStatus.IDLE || status === AgentStatus.ERROR 
                ? 'btn-primary' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {(status === AgentStatus.IDLE || status === AgentStatus.ERROR) ? "Speak with Advisor" : "Stop Session"}
          </button>
        </div>

        {/* Center: Visualizer */}
        <div className="flex flex-col items-center">
          <Visualizer status={status} />
          <div className={`mt-6 px-4 py-1.5 rounded-full bg-white border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm ${
              status === AgentStatus.SPEAKING ? 'text-[#E31E24] border-red-100' : 'text-slate-400 border-slate-100'
          }`}>
            <span className={`w-2 h-2 rounded-full ${status === AgentStatus.IDLE ? 'bg-slate-200' : 'bg-[#E31E24] animate-pulse'}`}></span>
            {status}
          </div>
        </div>

        {/* Right: Interaction Log */}
        <div className="w-full lg:w-[400px] h-[500px] flex flex-col bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Consultation Log</span>
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500/20"></div>
              <div className="w-2 h-2 rounded-full bg-emerald-500/20"></div>
            </div>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {transcriptions.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Waiting for interaction...</p>
              </div>
            )}
            
            {transcriptions.map((t, i) => (
              <div key={i} className={`flex flex-col ${t.sender === 'user' ? 'items-end' : 'items-start'} animate-in fade-in duration-500`}>
                <div className={`p-4 rounded-2xl text-[13px] leading-relaxed max-w-[85%] font-medium ${
                  t.sender === 'user' ? 'bg-slate-50 text-slate-700 rounded-tr-none' : 'bg-red-50 text-slate-900 rounded-tl-none border border-red-100/50 shadow-sm'
                }`}>
                  {t.text}
                </div>
                <span className="text-[9px] font-bold uppercase tracking-tighter mt-2 text-slate-300 px-1">
                  {t.sender === 'user' ? 'Client' : 'Concierge'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Floating Notifications */}
      {attemptingLead && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[70] bg-[#0F172A] text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-8">
          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          <p className="text-[11px] font-bold uppercase tracking-widest">Processing Lead... Sending Email</p>
        </div>
      )}

      {successLead && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[70] bg-[#064E3B] text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-8">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
          <p className="text-[11px] font-bold uppercase tracking-widest">Lead Captured — Email Dispatched.</p>
        </div>
      )}

      {leadError && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[70] bg-red-900 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-8">
          <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
          <p className="text-[11px] font-bold uppercase tracking-widest">Email Submission Failed — Check Connection.</p>
        </div>
      )}

      {error && (
        <div className="fixed bottom-8 right-8 z-[70] bg-white text-slate-900 px-6 py-4 rounded-2xl shadow-2xl border-l-4 border-[#E31E24] animate-in slide-in-from-right-8">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#E31E24]">Concierge Message</p>
          <p className="text-sm mt-1 text-slate-500 font-medium">{error}</p>
        </div>
      )}

      {/* FAQ Overlay */}
      {showFAQ && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 sm:p-12">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowFAQ(false)}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-2xl animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setShowFAQ(false)} 
              className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:text-[#E31E24] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-4xl font-serif text-slate-900 mb-8">Service Insights</h3>
            <div className="space-y-6">
              {HEALTHY_MINDS_KB.plans.map((plan, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                  <h4 className="text-sm font-bold text-[#E31E24] uppercase tracking-widest mb-2">{plan.name}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{plan.description}</p>
                </div>
              ))}
              <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <h4 className="text-sm font-bold text-[#064E3B] uppercase tracking-widest mb-2">Dubai Delivery</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{HEALTHY_MINDS_KB.delivery}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="w-full max-w-7xl px-8 py-10 flex flex-col md:flex-row items-center justify-between z-10 text-slate-400 mt-auto">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em]">© 2025 Healthy Minds Dubai. All Rights Reserved.</p>
        <div className="flex gap-10 text-[10px] font-bold uppercase tracking-[0.2em] mt-4 md:mt-0">
          <a href="#" className="hover:text-[#E31E24]">Privacy Policy</a>
          <a href="#" className="hover:text-[#E31E24]">Terms of Service</a>
        </div>
      </footer>
    </div>
  );
};

export default App;