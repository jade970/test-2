import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Shield, 
  Zap, 
  RefreshCw, 
  CheckCircle, 
  Activity, 
  Thermometer, 
  Eye, 
  Settings, 
  Send, 
  X, 
  ArrowRight, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';

// Bionic Model Configuration Types
interface LimbModel {
  id: string;
  name: string;
  category: string;
  desc: string;
  baseWeight: number; // in grams
  baseResponseTime: number; // in ms
  baseSensoryResolution: number; // in Hz
  baseSignalFidelity: number; // in %
}

interface MaterialFinish {
  id: string;
  name: string;
  desc: string;
  weightMod: number;
  responseMod: number;
  sensoryMod: number;
  fidelityMod: number;
  primaryColor: string; // Tailwind class
  accentColor: string; // Tailwind class
  glowColor: string; // Tailwind class
  bgClass: string;
  lineColor: string;
}

// Data constants
const MODELS: LimbModel[] = [
  {
    id: 'aether-x1',
    name: 'AETHER-X1 Micro-Hand',
    category: 'Upper Limb',
    desc: 'Bespoke hand and wrist system with 22-degree independent myoelectronic articulation and individual digit sensory feedback.',
    baseWeight: 412,
    baseResponseTime: 1.2,
    baseSensoryResolution: 4096,
    baseSignalFidelity: 99.2,
  },
  {
    id: 'chronos-v4',
    name: 'CHRONOS-V4 Leg System',
    category: 'Lower Limb',
    desc: 'Proprioceptive knee and ankle assembly utilizing AI stride-adaptation, kinetic recovery, and extreme slope stability telemetry.',
    baseWeight: 874,
    baseResponseTime: 1.8,
    baseSensoryResolution: 2048,
    baseSignalFidelity: 98.7,
  }
];

const FINISHES: MaterialFinish[] = [
  {
    id: 'carbon-stealth',
    name: 'Carbon Stealth',
    desc: 'Matte composite weave with brass trim. Optimized for low-signature, tactile durability and elite lightweight performance.',
    weightMod: -12,
    responseMod: -0.1,
    sensoryMod: 200,
    fidelityMod: 0.1,
    primaryColor: 'text-[#c5a059]',
    accentColor: 'border-[#c5a059]',
    glowColor: 'shadow-[0_0_20px_rgba(197,160,89,0.15)]',
    bgClass: 'bg-[#12141a]',
    lineColor: '#c5a059',
  },
  {
    id: 'brushed-titanium',
    name: 'Brushed Titanium',
    desc: 'Grade-5 medical titanium alloy with silver-satin finish. Engineered for absolute structural resilience and impact absorption.',
    weightMod: 28,
    responseMod: 0.0,
    sensoryMod: -100,
    fidelityMod: 0.4,
    primaryColor: 'text-sky-400',
    accentColor: 'border-sky-500',
    glowColor: 'shadow-[0_0_20px_rgba(56,189,248,0.15)]',
    bgClass: 'bg-[#0f141d]',
    lineColor: '#38bdf8',
  },
  {
    id: 'polished-porcelain',
    name: 'Polished Ceramic',
    desc: 'Inert gloss bioceramic shell with rose-gold circuitry. Hypoallergenic, extremely smooth, and fluid in mechanical motion.',
    weightMod: -4,
    responseMod: 0.1,
    sensoryMod: 400,
    fidelityMod: -0.2,
    primaryColor: 'text-rose-400',
    accentColor: 'border-rose-400',
    glowColor: 'shadow-[0_0_20px_rgba(251,113,133,0.15)]',
    bgClass: 'bg-[#151115]',
    lineColor: '#fb7185',
  },
  {
    id: 'bespoke-brass',
    name: 'Bespoke Obsidian',
    desc: 'Mirror-polished crystalline carbon obsidian shell with raw brass interfaces. The pinnacle of personal aesthetics and luxury.',
    weightMod: 54,
    responseMod: 0.2,
    sensoryMod: 600,
    fidelityMod: 0.6,
    primaryColor: 'text-[#e2b43b]',
    accentColor: 'border-[#e2b43b]',
    glowColor: 'shadow-[0_0_20px_rgba(226,180,59,0.2)]',
    bgClass: 'bg-[#14120f]',
    lineColor: '#e2b43b',
  }
];

const BLUEPRINT_NODES = [
  { id: 'neural-hub', x: 120, y: 180, label: 'Neural Telemetry Receiver', desc: 'Direct synapse coupling interfacing with deep-tissue myoelectric sensor grids. Real-time latency of 1.2ms.' },
  { id: 'piezo-array', x: 280, y: 140, label: 'Piezoceramic Sensory Loop', desc: 'Distributed micro-array returning real-time thermal, texture, and barometric telemetry to parent synapses.' },
  { id: 'servo-core', x: 220, y: 260, label: 'Brushless Actuator Core', desc: 'High-torque core utilizing planetary gears and active dampening for 1:1 human-equivalent articulation speed.' },
  { id: 'kinetic-cell', x: 100, y: 340, label: 'Kinetic Energy Harvester', desc: 'Self-charging kinetic generators capture motion from flexion, routing power to localized lithium-graphene cells.' }
];

export default function App() {
  // State
  const [selectedModel, setSelectedModel] = useState<LimbModel>(MODELS[0]);
  const [selectedFinish, setSelectedFinish] = useState<MaterialFinish>(FINISHES[0]);
  const [thermalSensory, setThermalSensory] = useState<boolean>(true);
  const [hoveredNode, setHoveredNode] = useState<typeof BLUEPRINT_NODES[0] | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  
  // Form submission state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formErrorMessage, setFormStatusMessage] = useState('');

  const telemetryInterval = useRef<NodeJS.Timeout | null>(null);

  // Calculate stats based on options
  const finalWeight = selectedModel.baseWeight + selectedFinish.weightMod + (thermalSensory ? 8 : 0);
  const finalResponse = Math.max(0.6, Number((selectedModel.baseResponseTime + selectedFinish.responseMod).toFixed(1)));
  const finalSensory = selectedModel.baseSensoryResolution + selectedFinish.sensoryMod + (thermalSensory ? 1000 : 0);
  const finalFidelity = Math.min(99.9, Number((selectedModel.baseSignalFidelity + selectedFinish.fidelityMod).toFixed(2)));

  // Generate rolling log entries
  useEffect(() => {
    const initialLogs = [
      `[SYS] AETHER BIONICS SUITE v4.9.22`,
      `[SYS] SYNCING SYSTEM SPECIFICATIONS FOR ${selectedModel.name.toUpperCase()}`,
      `[SYS] FINISH: ${selectedFinish.name.toUpperCase()} CHASSIS APPLIED`,
      `[SYS] TELEMETRY STATUS: ONLINE`,
      `[NEURAL] HANDSHAKE STABLISHED WITH DEEP MYOELECTRIC ARRAYS`,
      `[SENSORS] PIEZOCERAMIC THERMAL MATRIX: ${thermalSensory ? 'ACTIVE' : 'DEACTIVATED'}`
    ];
    setLogs(initialLogs);

    if (telemetryInterval.current) clearInterval(telemetryInterval.current);

    telemetryInterval.current = setInterval(() => {
      const phrases = [
        `[NEURAL] Telemetry packet synced (${(Math.random() * 0.2 + 0.9).toFixed(3)}ms delta)`,
        `[SENSORS] Dynamic force adjustment applied to motor node ${Math.floor(Math.random() * 4) + 1}`,
        `[SYS] Lithium-Graphene charge state: ${(Math.random() * 2 + 84).toFixed(1)}%`,
        `[NEURAL] Signal fidelity at stable ${(Math.random() * 0.15 + finalFidelity - 0.1).toFixed(2)}%`,
        `[SYS] Temperature check: Motor housing normal at ${(Math.random() * 2 + 32).toFixed(1)}°C`,
        `[SENSORS] Texture telemetry stream active (${(Math.random() * 100 + finalSensory - 50).toFixed(0)} Hz feedback)`,
        `[NEURAL] Motor feedback calibration loop: COMPLETE`,
      ];
      
      const newPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      setLogs(prev => [...prev.slice(-9), newPhrase]);
    }, 3000);

    return () => {
      if (telemetryInterval.current) clearInterval(telemetryInterval.current);
    };
  }, [selectedModel, selectedFinish, thermalSensory, finalFidelity, finalSensory]);

  // Form submit handler
  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('submitting');

    const formData = new FormData();
    formData.append('form-name', 'evaluation');
    formData.append('name', formName);
    formData.append('email', formEmail);
    formData.append('phone', formPhone);
    formData.append('limb-type', selectedModel.name);
    formData.append('finish', selectedFinish.name);
    formData.append('thermal-sensory', thermalSensory ? 'Enabled' : 'Disabled');
    formData.append('message', formNotes);

    try {
      const response = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData as any).toString(),
      });

      if (response.ok) {
        setFormStatus('success');
        // Clear fields
        setFormName('');
        setFormEmail('');
        setFormPhone('');
        setFormNotes('');
      } else {
        setFormStatus('error');
        setFormStatusMessage('Server returned status: ' + response.status);
      }
    } catch (err: any) {
      setFormStatus('error');
      setFormStatusMessage(err.message || 'An unexpected connection error occurred.');
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-gray-100 flex flex-col selection:bg-[#c5a059] selection:text-black">
      
      {/* Navigation Header */}
      <header className="border-b border-[#1b1e26] px-6 lg:px-12 py-4 flex items-center justify-between sticky top-0 bg-[#090a0d]/95 backdrop-blur-md z-40">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded border border-[#c5a059]/40 flex items-center justify-center bg-[#111318]">
            <Activity className="w-4 h-4 text-[#c5a059]" />
          </div>
          <div>
            <span className="font-bold tracking-[0.25em] text-sm md:text-base font-display text-[#f3f4f6]">A E T H E R</span>
            <span className="hidden sm:inline-block ml-3 px-2 py-0.5 border border-[#232833] text-[9px] text-[#c5a059] tracking-wider rounded bg-[#111318]">B I O N I C S</span>
          </div>
        </div>
        
        <nav className="hidden md:flex items-center space-x-8 text-xs tracking-widest text-gray-400">
          <a href="#configurator" className="hover:text-[#c5a059] transition-colors duration-200">KINEMATICS</a>
          <a href="#blueprint" className="hover:text-[#c5a059] transition-colors duration-200">TELEMETRY DECK</a>
          <a href="#about" className="hover:text-[#c5a059] transition-colors duration-200">LAB CLINICS</a>
        </nav>

        <div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="border border-[#c5a059] text-[#c5a059] hover:bg-[#c5a059] hover:text-black transition-all duration-300 text-[11px] font-bold tracking-widest px-4 py-2 rounded-none cursor-pointer"
          >
            REQUEST CLINICAL EVALUATION
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        
        {/* LEFT COLUMN: Narrative & Configuration (40% width on large screens) */}
        <section className="lg:col-span-5 border-r border-[#1b1e26] p-6 lg:p-10 flex flex-col justify-between overflow-y-auto space-y-8" id="configurator">
          
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 border border-[#232833] bg-[#111318] text-[10px] text-[#c5a059] tracking-widest rounded-none uppercase">
              <Sparkles className="w-3 h-3 text-[#c5a059]" />
              <span>Aether Laboratory Specification</span>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-tight">
              Direct Neural Interface.<br />
              <span className="text-[#c5a059]">Bespoke Kinematics.</span>
            </h1>

            <p className="text-sm text-gray-400 leading-relaxed max-w-xl">
              We design neurological integrations, not mechanical replacements. Every Aether bionic prosthesis is micro-engineered in raw carbon, titanium alloy, or gloss bioceramics, linking directly to your physical motor-cortex pathways via sterile high-telemetry myoelectronic sensors.
            </p>
          </div>

          {/* Configurator Box */}
          <div className="border border-[#1b1e26] p-5 bg-[#111318]/50 space-y-6">
            <div className="border-b border-[#1b1e26] pb-3">
              <h3 className="text-xs font-bold tracking-widest text-[#c5a059] uppercase">1. Select Limb Model</h3>
            </div>
            
            {/* Model Selector Buttons */}
            <div className="grid grid-cols-2 gap-3">
              {MODELS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModel(m)}
                  className={`p-3 border text-left transition-all duration-200 cursor-pointer ${
                    selectedModel.id === m.id 
                      ? 'border-[#c5a059] bg-[#c5a059]/5' 
                      : 'border-[#232833] bg-[#111318] hover:border-gray-500'
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">{m.category}</span>
                  <span className="block text-xs font-bold text-white tracking-wide">{m.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-gray-400 italic mt-1 leading-snug">{selectedModel.desc}</p>

            <div className="border-b border-[#1b1e26] pt-2 pb-3">
              <h3 className="text-xs font-bold tracking-widest text-[#c5a059] uppercase">2. Select Chassis Armor</h3>
            </div>

            {/* Finish Material Selector Grid */}
            <div className="grid grid-cols-2 gap-3">
              {FINISHES.map(f => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFinish(f)}
                  className={`p-3 border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                    selectedFinish.id === f.id 
                      ? `border-gray-400 ${f.bgClass}` 
                      : 'border-[#232833] bg-[#111318] hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-white">{f.name}</span>
                    <span className={`w-2 h-2 rounded-full ${f.id === 'carbon-stealth' ? 'bg-[#c5a059]' : f.id === 'brushed-titanium' ? 'bg-sky-400' : f.id === 'polished-porcelain' ? 'bg-rose-400' : 'bg-[#e2b43b]'}`}></span>
                  </div>
                  <span className="text-[10px] text-gray-400 leading-tight block truncate max-w-full">{f.desc.split('.')[0]}.</span>
                </button>
              ))}
            </div>

            <div className="border-b border-[#1b1e26] pt-2 pb-3">
              <h3 className="text-xs font-bold tracking-widest text-[#c5a059] uppercase">3. Sensory Matrix Overdrive</h3>
            </div>

            {/* Sensory Matrix Toggle */}
            <div className="flex items-center justify-between p-3 border border-[#232833] bg-[#111318]">
              <div className="flex items-center space-x-3">
                <Thermometer className="w-5 h-5 text-[#c5a059]" />
                <div>
                  <span className="block text-xs font-bold text-white tracking-wide">Piezoceramic Sensory Loop</span>
                  <span className="block text-[10px] text-gray-400">Restores temperature and tactile weight feedback (+1,000Hz)</span>
                </div>
              </div>
              <button
                onClick={() => setThermalSensory(!thermalSensory)}
                className={`w-11 h-6 rounded-none p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                  thermalSensory ? 'bg-[#c5a059]' : 'bg-[#232833]'
                }`}
              >
                <div className={`w-5 h-5 bg-black transition-transform duration-200 ${thermalSensory ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>

          </div>

          {/* Bottom Call-to-action */}
          <div className="border-t border-[#1b1e26] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="block text-[10px] text-gray-500 uppercase tracking-widest">Handcrafted Lead Time</span>
              <span className="block text-sm font-semibold text-white">4 - 6 Weeks (Precision Calibration)</span>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto bg-[#c5a059] text-black hover:bg-white hover:text-black font-bold tracking-widest text-xs py-3 px-6 transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>CONFIGURE THIS SPEC</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </section>

        {/* CENTER COLUMN: Interactive Bionic Blueprint (40% width on large screens) */}
        <section className="lg:col-span-5 border-r border-[#1b1e26] p-6 lg:p-10 flex flex-col justify-between overflow-y-auto bg-[#0a0a0d] min-h-[500px]" id="blueprint">
          
          <div className="flex items-center justify-between border-b border-[#1b1e26] pb-4">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">X-RAY TELEMETRY VIEW</span>
              <h2 className="text-sm font-bold text-white tracking-widest uppercase mt-0.5">SYNAPSE BLUEPRINT</h2>
            </div>
            <div className="flex items-center space-x-2 text-[10px] text-[#c5a059]">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="font-mono tracking-widest">ACTIVE HARMONIC LINK</span>
            </div>
          </div>

          {/* SVG Bionic Graphic */}
          <div className="relative flex-1 flex items-center justify-center my-6">
            
            {/* Glow backing */}
            <div className={`absolute w-64 h-64 rounded-full bg-gradient-to-tr from-transparent to-white/5 opacity-5 blur-3xl ${selectedFinish.glowColor} transition-all duration-500`} />

            {/* Bionic arm/hand SVG illustration */}
            <svg viewBox="0 0 400 400" className="w-full max-w-[340px] h-auto drop-shadow-2xl transition-all duration-500">
              
              {/* Outer structural bounds & rings */}
              <circle cx="200" cy="200" r="180" fill="none" stroke="#232833" strokeWidth="0.5" strokeDasharray="3 6" />
              <circle cx="200" cy="200" r="150" fill="none" stroke="#1b1e26" strokeWidth="1" />
              <circle cx="200" cy="200" r="100" fill="none" stroke="#1b1e26" strokeWidth="0.5" strokeDasharray="10 4" className="animate-spin" style={{ animationDuration: '60s' }} />
              
              {/* Static blueprint grid lines */}
              <line x1="20" y1="200" x2="380" y2="200" stroke="#13161f" strokeWidth="0.5" />
              <line x1="200" y1="20" x2="200" y2="380" stroke="#13161f" strokeWidth="0.5" />

              {/* Conditional rendering for AETHER-X1 (Hand Blueprint) */}
              {selectedModel.id === 'aether-x1' ? (
                <g stroke={selectedFinish.lineColor} strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
                  {/* Wrist structure */}
                  <path d="M160,320 L160,280 C160,260 170,250 180,245 L180,210 L220,210 L220,245 C230,250 240,260 240,280 L240,320" strokeWidth="1.5" />
                  {/* Palm core */}
                  <path d="M180,210 L140,190 L140,130 L200,105 L260,130 L260,190 L220,210 Z" fill="#111318" fillOpacity="0.4" strokeWidth="1.5" />
                  
                  {/* Thumb */}
                  <path d="M140,170 L105,160 L85,175" className="animate-dash" />
                  {/* Index Finger */}
                  <path d="M150,130 L135,80 L130,45" className="animate-dash" />
                  {/* Middle Finger */}
                  <path d="M180,110 L180,55 L180,20" className="animate-dash" />
                  {/* Ring Finger */}
                  <path d="M215,115 L220,65 L220,30" className="animate-dash" />
                  {/* Pinky Finger */}
                  <path d="M250,135 L265,95 L270,65" className="animate-dash" />

                  {/* Joint node details */}
                  <circle cx="180" cy="210" r="3" fill="#090a0d" />
                  <circle cx="220" cy="210" r="3" fill="#090a0d" />
                  <circle cx="140" cy="190" r="3" fill="#090a0d" />
                  <circle cx="260" cy="190" r="3" fill="#090a0d" />
                  <circle cx="180" cy="55" r="2.5" fill={selectedFinish.lineColor} fillOpacity="0.5" />
                  <circle cx="220" cy="65" r="2.5" fill={selectedFinish.lineColor} fillOpacity="0.5" />
                  <circle cx="135" cy="80" r="2.5" fill={selectedFinish.lineColor} fillOpacity="0.5" />

                  {/* Internal electrical flow / circuitry lines */}
                  <path d="M200,280 L200,215 L180,180 L200,160 L180,130" strokeOpacity="0.3" strokeWidth="1" />
                  <path d="M200,215 L220,180 L200,160 L220,130" strokeOpacity="0.3" strokeWidth="1" />
                </g>
              ) : (
                /* CHRONOS-V4 Leg Blueprint */
                <g stroke={selectedFinish.lineColor} strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
                  {/* Upper Thigh interface */}
                  <path d="M170,40 L230,40 L210,120 L190,120 Z" fill="#111318" fillOpacity="0.4" strokeWidth="1.5" />
                  
                  {/* Mechanical Knee joint */}
                  <circle cx="200" cy="140" r="24" fill="#090a0d" strokeWidth="1.5" />
                  <circle cx="200" cy="140" r="12" strokeDasharray="3 3" />
                  <circle cx="200" cy="140" r="4" fill={selectedFinish.lineColor} />

                  {/* Shins & Calves structure */}
                  <path d="M190,164 L180,280 C180,290 185,295 190,295 L200,295" strokeWidth="1.5" />
                  <path d="M210,164 L220,280 C220,290 215,295 210,295 L200,295" strokeWidth="1.5" />
                  
                  {/* Hydraulic dampeners */}
                  <path d="M180,140 L160,200 L180,240" className="animate-dash" />
                  <path d="M220,140 L240,200 L220,240" className="animate-dash" />

                  {/* Ankle joint */}
                  <circle cx="200" cy="305" r="10" fill="#090a0d" />
                  <circle cx="200" cy="305" r="3" fill={selectedFinish.lineColor} />

                  {/* Kinetic foot assembly */}
                  <path d="M200,315 L170,330 L140,360 L220,360 L245,360 L230,330 Z" fill="#111318" fillOpacity="0.4" strokeWidth="1.5" />
                  
                  {/* Structural nodes */}
                  <circle cx="160" cy="200" r="2.5" fill={selectedFinish.lineColor} fillOpacity="0.5" />
                  <circle cx="240" cy="200" r="2.5" fill={selectedFinish.lineColor} fillOpacity="0.5" />
                </g>
              )}

              {/* Interactive blueprint hotspot coordinates */}
              {BLUEPRINT_NODES.map(node => (
                <g 
                  key={node.id} 
                  className="cursor-pointer group"
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Breathing glowing ring */}
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r="12" 
                    fill="transparent" 
                    stroke={selectedFinish.lineColor} 
                    strokeOpacity="0.2" 
                    className="group-hover:stroke-opacity-60 transition-all duration-300"
                  />
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r="6" 
                    fill="transparent" 
                    stroke={selectedFinish.lineColor} 
                    strokeWidth="1.5" 
                    className="animate-pulse"
                  />
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r="3" 
                    fill={selectedFinish.lineColor} 
                    className="group-hover:scale-150 transition-transform duration-300"
                  />
                </g>
              ))}
            </svg>

            {/* Hotspot Floating Tooltip Overlay */}
            <div className="absolute bottom-4 left-0 right-0 px-4">
              <div className="min-h-[75px] bg-[#111318]/90 border border-[#232833]/80 p-3 flex flex-col justify-center backdrop-blur-md">
                {hoveredNode ? (
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-[#c5a059] flex items-center space-x-1">
                      <Cpu className="w-2.5 h-2.5 mr-1" />
                      <span>{hoveredNode.label}</span>
                    </span>
                    <p className="text-[11px] text-gray-300 leading-tight mt-1">{hoveredNode.desc}</p>
                  </div>
                ) : (
                  <div className="text-center py-1">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest">Hover over telemetry nodes (○) for component details</span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Dynamic Specs Metrics Display */}
          <div className="border border-[#1b1e26] p-4 bg-[#111318]/40 space-y-4">
            <div className="flex items-center justify-between text-[10px] text-gray-500 uppercase tracking-widest font-bold border-b border-[#1b1e26] pb-2">
              <span>CALCULATED METRIC</span>
              <span>DYNAMIC READOUT</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <div>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Response Latency</span>
                <span className="text-base font-bold text-white font-mono">{finalResponse} <span className="text-[10px] text-gray-400 font-sans">ms</span></span>
                <div className="w-full bg-[#1b1e26] h-1 mt-1">
                  <div className="bg-[#c5a059] h-1 transition-all duration-500" style={{ width: `${Math.max(10, 100 - (finalResponse * 40))}%` }}></div>
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Chassis Weight</span>
                <span className="text-base font-bold text-white font-mono">{finalWeight} <span className="text-[10px] text-gray-400 font-sans">g</span></span>
                <div className="w-full bg-[#1b1e26] h-1 mt-1">
                  <div className="bg-sky-400 h-1 transition-all duration-500" style={{ width: `${Math.max(10, 100 - (finalWeight / 12))}%` }}></div>
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Tactile Feedback</span>
                <span className="text-base font-bold text-white font-mono">{(finalSensory / 1000).toFixed(1)} <span className="text-[10px] text-gray-400 font-sans">kHz</span></span>
                <div className="w-full bg-[#1b1e26] h-1 mt-1">
                  <div className="bg-rose-400 h-1 transition-all duration-500" style={{ width: `${(finalSensory / 6000) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Signal Fidelity</span>
                <span className="text-base font-bold text-white font-mono">{finalFidelity} <span className="text-[10px] text-gray-400 font-sans">%</span></span>
                <div className="w-full bg-[#1b1e26] h-1 mt-1">
                  <div className="bg-emerald-400 h-1 transition-all duration-500" style={{ width: `${((finalFidelity - 95) / 5) * 100}%` }}></div>
                </div>
              </div>

            </div>
          </div>

        </section>

        {/* RIGHT COLUMN: Diagnostic Stream & Testimonials (30% equivalent / 3 cols width) */}
        <section className="lg:col-span-3 p-6 lg:p-8 flex flex-col justify-between overflow-y-auto space-y-8">
          
          {/* Telemetry Stream */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#1b1e26] pb-3">
              <Activity className="w-4 h-4 text-[#c5a059]" />
              <h3 className="text-xs font-bold tracking-widest text-white uppercase">NEURAL LOG TELEMETRY</h3>
            </div>
            
            {/* Rolling Logs Panel */}
            <div className="bg-black/80 border border-[#1b1e26] p-4 rounded-none font-mono text-[9px] text-emerald-400/90 space-y-2 h-[190px] overflow-hidden flex flex-col justify-end">
              {logs.map((log, idx) => (
                <div key={idx} className="truncate tracking-wide leading-tight">
                  <span className="text-emerald-600/70 mr-1.5 select-none">❯</span>
                  {log}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[8px] text-gray-500 font-mono tracking-widest">
              <span>RATE: 9.6 KB/S</span>
              <span>PARITY: VALID</span>
            </div>
          </div>

          {/* Testimonial Panel */}
          <div className="border border-[#1b1e26] p-5 bg-[#111318]/40 space-y-5">
            <span className="text-[10px] uppercase tracking-widest text-[#c5a059] font-bold block border-b border-[#1b1e26] pb-2">PATIENT CHRONICLE</span>
            
            <p className="text-xs text-gray-300 italic leading-relaxed">
              "With the Aether-X1 hand, the sensory feedback resolution is so microscopic that I can feel the tension in the violin strings before they produce a tone. It is not just an integration; it is a profound artistic recovery."
            </p>

            <div className="flex items-center space-x-3 pt-1">
              <div className="w-8 h-8 rounded-full border border-[#232833] flex items-center justify-center bg-black text-[#c5a059] text-[10px] font-bold">
                LT
              </div>
              <div>
                <span className="block text-xs font-bold text-white">Lukas Thorne</span>
                <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Conductor, London Phil</span>
              </div>
            </div>
          </div>

          {/* About & Quality Badge */}
          <div className="space-y-4 border-t border-[#1b1e26] pt-6" id="about">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-[#c5a059] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Clinical Regulatory Safe</h4>
                <p className="text-[10px] text-gray-400 leading-normal mt-1">
                  CE MDR certified and bio-compatible titanium substrate construction. Rated for subcutaneous nerve coupling.
                </p>
              </div>
            </div>
            <div className="text-[9px] text-gray-600 font-mono tracking-widest pt-2">
              DESIGNED IN MUNICH // BUILT BY HAND
            </div>
          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b1e26] px-6 lg:px-12 py-5 flex flex-col md:flex-row items-center justify-between text-[10px] text-gray-500 gap-4 bg-[#0a0a0d] z-30">
        <div className="flex items-center space-x-3">
          <span>© 2026 AETHER BIONICS GMBH.</span>
          <span className="text-gray-700">|</span>
          <span className="tracking-widest">ALL PRIVILEGES SECURED.</span>
        </div>
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>MUNICH LAB: ONLINE</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>CALIBRATION SUITE: ONLINE</span>
          </span>
        </div>
      </footer>

      {/* EVALUATION REQUEST MODAL (Netlify Forms integration) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          
          <div className="bg-[#111318] border border-[#c5a059]/40 w-full max-w-lg p-6 lg:p-8 relative shadow-2xl space-y-6">
            
            <button 
              onClick={() => {
                setIsModalOpen(false);
                setFormStatus('idle');
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 border-b border-[#232833] pb-4">
              <span className="text-[9px] uppercase tracking-widest text-[#c5a059] font-mono block">STAGE-1 CLINICAL INTAKE</span>
              <h2 className="text-xl font-bold text-white tracking-tight uppercase">Request Surgical Calibration</h2>
              <p className="text-[11px] text-gray-400">
                Submit this secure specification inquiry. Our neural engineers will review your telemetry criteria and schedule an initial nerve coupling evaluation.
              </p>
            </div>

            {formStatus === 'success' ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full border border-emerald-500 flex items-center justify-center bg-emerald-500/10 mx-auto">
                  <CheckCircle className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">Calibration Synced</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                  Your specifications (Model: <span className="text-[#c5a059] font-bold">{selectedModel.name.split(' ')[0]}</span>, Finish: <span className="text-[#c5a059] font-bold">{selectedFinish.name}</span>) have been received. A clinical link manager will contact you within 48 hours.
                </p>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setFormStatus('idle');
                  }}
                  className="bg-zinc-800 text-white font-bold tracking-widest text-[10px] px-5 py-2.5 hover:bg-zinc-700 transition-colors duration-200 cursor-pointer mt-2"
                >
                  CLOSE CONTROL PANEL
                </button>
              </div>
            ) : (
              <form 
                name="evaluation" 
                method="POST" 
                data-netlify="true" 
                netlify-honeypot="bot-field"
                onSubmit={handleFormSubmit}
                className="space-y-4 text-left"
              >
                {/* Netlify Form identifier & Spam Protection */}
                <input type="hidden" name="form-name" value="evaluation" />
                <p className="hidden">
                  <label>
                    Don't fill this out if you're human: <input name="bot-field" />
                  </label>
                </p>

                {/* Selected Specifications info inside the form */}
                <div className="bg-black/40 border border-[#232833] p-3 text-xs grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Model Choice</span>
                    <span className="font-bold text-white">{selectedModel.name}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-gray-500 uppercase tracking-widest">Chassis Finish</span>
                    <span className="font-bold text-[#c5a059]">{selectedFinish.name}</span>
                  </div>
                  <div className="col-span-2 border-t border-[#1b1e26] pt-1.5 flex items-center justify-between text-[10px] text-gray-400">
                    <span>Sensory Matrix Feedback:</span>
                    <span className="font-mono text-[#c5a059] font-bold">{thermalSensory ? 'ACTIVE (HEATED)' : 'PASSIVE'}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="formName" className="block text-[9px] uppercase tracking-widest text-gray-400 font-bold">Full Name</label>
                  <input
                    type="text"
                    id="formName"
                    name="name"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g., Kaelen Vane"
                    className="w-full bg-[#1e222d] border border-[#232833] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="formEmail" className="block text-[9px] uppercase tracking-widest text-gray-400 font-bold">Email Address</label>
                    <input
                      type="email"
                      id="formEmail"
                      name="email"
                      required
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="kaelen@vane.co"
                      className="w-full bg-[#1e222d] border border-[#232833] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#c5a059]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="formPhone" className="block text-[9px] uppercase tracking-widest text-gray-400 font-bold">Phone Connection</label>
                    <input
                      type="tel"
                      id="formPhone"
                      name="phone"
                      required
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+49 (89) 2341 5592"
                      className="w-full bg-[#1e222d] border border-[#232833] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#c5a059]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="formNotes" className="block text-[9px] uppercase tracking-widest text-gray-400 font-bold">Surgical Case Notes & Background</label>
                  <textarea
                    id="formNotes"
                    name="message"
                    required
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    rows={3}
                    placeholder="Provide a brief clinical context or your personal mobility story..."
                    className="w-full bg-[#1e222d] border border-[#232833] p-3 text-xs text-white focus:outline-none focus:border-[#c5a059]"
                  />
                </div>

                {formStatus === 'error' && (
                  <div className="flex items-center space-x-2 text-rose-400 text-xs border border-rose-500/20 bg-rose-950/20 p-3">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Failed to transmit: {formErrorMessage}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="w-full bg-[#c5a059] text-black font-bold tracking-widest text-xs py-3 hover:bg-white hover:text-black transition-colors duration-200 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    {formStatus === 'submitting' ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>TRANSMITTING TELEMETRY...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>SUBMIT FOR SURGICAL EVALUATION</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
