import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Heart, GraduationCap, Briefcase, Award, Users, MapPin, 
  Calendar, CheckCircle, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, MessageSquare 
} from 'lucide-react';

// Animation configs
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { y: 25, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
};

/* ---------------- HERO SECTION ---------------- */
export function Hero({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <div className="relative py-12 px-6 max-w-7xl mx-auto">
      {/* Background decoration matching bento aesthetic */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-secondary/10 rounded-full blur-[140px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

      {/* Main Bento Grid Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Card 1: Large primary messaging block (col-span-8) */}
        <motion.div 
          className="lg:col-span-8 bg-primary rounded-3xl p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden text-white min-h-[380px] shadow-lg card-shadow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Orbs inside bento card */}
          <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-white opacity-[0.06] rounded-full blur-3xl"></div>
          <div className="absolute right-20 top-10 w-40 h-40 bg-secondary opacity-[0.15] rounded-full blur-2xl"></div>

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold tracking-wider uppercase">
              <Heart className="w-3.5 h-3.5 fill-current animate-bounce" /> She Can Foundation Web Portal
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight font-display">
              Empowering Women,<br />
              <span className="text-secondary">Transforming Lives.</span>
            </h2>
            
            <p className="text-sm sm:text-base opacity-90 max-w-lg leading-relaxed font-light">
              Together we create opportunities through education, leadership training, skill development, and community support networks for women universally.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 relative z-10 mt-6 sm:mt-0">
            <button 
              onClick={() => onNavigate('volunteer')}
              className="bg-white text-primary hover:bg-white/95 px-6 py-3 rounded-xl font-bold shadow-md transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer text-sm"
            >
              Become a Volunteer
            </button>
            <button 
              onClick={() => onNavigate('contact')}
              className="bg-secondary text-white hover:bg-secondary/95 px-6 py-3 rounded-xl font-bold shadow-md transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer text-sm"
            >
              Contact Us
            </button>
          </div>
        </motion.div>

        {/* Card 2: Impact Statistics block (col-span-4) */}
        <motion.div 
          className="lg:col-span-4 glass-card rounded-3xl p-6 sm:p-8 shadow-lg card-shadow flex flex-col justify-between border-l-4 border-primary"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="space-y-4">
            <h3 className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">Impact Statistics</h3>
            
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-2">
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.03]">
                <p className="text-xl sm:text-2xl font-black text-primary">5,000+</p>
                <p className="text-[10px] text-slate-500 font-medium">Women Empowered</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.03]">
                <p className="text-xl sm:text-2xl font-black text-secondary">200+</p>
                <p className="text-[10px] text-slate-500 font-medium">Programs Run</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.03]">
                <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-200">100+</p>
                <p className="text-[10px] text-slate-500 font-medium">Active Volunteers</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.03]">
                <p className="text-xl sm:text-2xl font-black text-primary">50+</p>
                <p className="text-[10px] text-slate-500 font-medium">Communities</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 italic font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Live MongoDB persistent metrics
            </p>
            <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
              100% Non-Profit
            </span>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

/* ---------------- ABOUT SECTION ---------------- */
export function About() {
  const objectives = [
    "Bridge educational resource gaps through sponsored courses.",
    "Formulate structured career mentorship linking experience to opportunity.",
    "Promote mental health support, emotional guidance, and safety circles.",
    "Advocate leadership skills, governance training, and civic engagement.",
  ];

  return (
    <section id="about" className="py-16 md:py-20 bg-gray-50/50 dark:bg-slate-900/20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs uppercase font-bold text-primary tracking-widest">Who We Are</span>
          <h2 className="text-3xl font-extrabold font-display text-gray-900 dark:text-white">Our Mission & Vision</h2>
          <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Grid Area: Asymmetric Values Bento Grid (col-span-5) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 hover:border-primary/30 text-center space-y-3 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <h3 className="text-sm font-bold font-display leading-tight text-gray-900 dark:text-white">Compassion</h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">Reaching underserved sectors with consistent and persistent core care.</p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 hover:border-secondary/30 text-center space-y-3 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center mx-auto">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold font-display leading-tight text-gray-900 dark:text-white">Education</h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">Creating foundational pathways to high-tech capability and digital literacy.</p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 hover:border-primary/30 text-center space-y-3 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-12 h-12 bg-violet-100 dark:bg-violet-950 text-violet-500 rounded-2xl flex items-center justify-center mx-auto">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold font-display leading-tight text-gray-900 dark:text-white">Skills</h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">Supplying tactical toolsets for modern professional and commercial agency.</p>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/80 hover:border-secondary/30 text-center space-y-3 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-12 h-12 bg-pink-100 dark:bg-pink-950 text-pink-500 rounded-2xl flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold font-display leading-tight text-gray-900 dark:text-white">Community</h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">Fostering peer rings that stand strong in absolute, unbreakable solidarity.</p>
            </div>

          </div>

          {/* Right Bento Card: Narrative Narrative (col-span-7) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-150/60 dark:border-slate-800 shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-secondary tracking-widest font-mono">Development Philosophy</span>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display text-gray-900 dark:text-white leading-tight">
                  Empowering women directly with sustainable long-term development strategies
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-light">
                She Can Foundation was established as a localized non-profit initiative to break systemic cultural, economic, and educational barriers surrounding girls and adult women. We believe true equality starts with enablement.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] uppercase tracking-wider text-primary font-black font-display">Our Mission</span>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 leading-relaxed">
                    To secure economic autonomy, educational parity, and societal integration for women across all underserved local communities.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] uppercase tracking-wider text-secondary font-black font-display">Our Vision</span>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 leading-relaxed">
                    A balanced world status where every woman and young girl possesses equal authority, equal livelihood, and self-chosen destiny.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">Primary Core Actions</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {objectives.map((obj, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-gray-300">
                    <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- IMPACT STATISTICS ---------------- */
export function Statistics() {
  const stats = [
    { value: '5,000+', label: 'Women Empowered', desc: 'Through direct vocational educational funding.' },
    { value: '200+', label: 'Programs Conducted', desc: 'Events, local bootcamps, and guidance counseling.' },
    { value: '100+', label: 'Active Volunteers', desc: 'Mentors, educators, and field support teams.' },
    { value: '50+', label: 'Communities Reached', desc: 'Empowering deep remote villages and metropolitan clusters.' },
  ];

  return (
    <section className="py-12 bg-slate-900 dark:bg-slate-950 text-white relative overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute top-0 right-0 w-80 h-40 bg-primary opacity-[0.15] rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-80 h-40 bg-secondary opacity-[0.15] rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((st, i) => (
            <div 
              key={i} 
              className="p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:border-white/20 transition-all hover:scale-[1.02] flex flex-col justify-between min-h-[140px] shadow-sm"
            >
              <div>
                <span className="text-[10px] uppercase font-bold text-secondary font-mono tracking-wider">Metrics</span>
                <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-white mt-1">{st.value}</h3>
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-white/95">{st.label}</p>
                <p className="text-[11px] text-white/70 mt-1 mt-1 leading-snug font-light">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- PROGRAMS SECTION ---------------- */
export function Programs({ onNavigate }: { onNavigate: (page: string) => void }) {
  const programs = [
    {
      icon: <GraduationCap className="w-6 h-6 text-primary" />,
      title: "Education Support",
      desc: "Supplying full academic sponsorships, text materials, and private mentoring for female students facing severe socioeconomic challenges.",
      highlight: "Scholarships, Free textbooks, Peer circles",
      fullStatus: "78% Allocated",
      fillPct: 78,
      badgeColor: "bg-primary/10 text-primary",
      borderColor: "border-l-primary"
    },
    {
      icon: <Briefcase className="w-6 h-6 text-secondary" />,
      title: "Skill Development",
      desc: "Comprehensive vocational bootcamps focusing on technology, web engineering, digital arts, financial bookkeeping, and tailoring craftwork.",
      highlight: "Vite/React training, Local tailoring, Bookkeeping",
      fullStatus: "42% Connected",
      fillPct: 42,
      badgeColor: "bg-secondary/10 text-secondary",
      borderColor: "border-l-secondary"
    },
    {
      icon: <Award className="w-6 h-6 text-indigo-500" />,
      title: "Leadership Support",
      desc: "Interactive debate masterclasses, public speaking confidence workshops, organizational governance tutorials, and civic activism drills.",
      highlight: "Global governance, Panel moderation, Public debates",
      fullStatus: "91% Active Enrolled",
      fillPct: 91,
      badgeColor: "bg-indigo-500/10 text-indigo-500",
      borderColor: "border-l-indigo-500"
    },
    {
      icon: <Users className="w-6 h-6 text-emerald-500" />,
      title: "Community Outreach",
      desc: "Providing basic food rations, reproductive health counsel, clinical support setups, legal support councils, and temporary crisis safehouses.",
      highlight: "Clinical access, Legal advice, Shelter support",
      fullStatus: "67% Support Capacity",
      fillPct: 67,
      badgeColor: "bg-emerald-500/10 text-emerald-500",
      borderColor: "border-l-emerald-500"
    }
  ];

  return (
    <section id="programs" className="py-16 md:py-20 relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10 font-sans">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs uppercase font-bold text-secondary tracking-widest">NGO Direct Impact</span>
          <h2 className="text-3xl font-extrabold font-display text-gray-900 dark:text-white">Our Transformative Programs</h2>
          <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {programs.map((prog, i) => (
            <div 
              key={i} 
              className={`glass-card hover:border-primary/40 dark:hover:border-primary/35 p-6 sm:p-8 rounded-3xl transition-all duration-300 shadow-md hover:shadow-xl hover:bg-white/95 dark:hover:bg-slate-800/95 flex flex-col justify-between border-l-4 ${prog.borderColor}`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center shadow-inner">
                    {prog.icon}
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${prog.badgeColor}`}>
                    {prog.fullStatus}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white">{prog.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-light">{prog.desc}</p>
                </div>
              </div>

              {/* In-card Bento Progress Meter */}
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    <span>SEATS & CLASS CAPACITY</span>
                    <span>{prog.fillPct}% FULL</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${
                        i % 2 === 0 ? 'from-primary to-indigo-500' : 'from-secondary to-pink-500'
                      }`}
                      style={{ width: `${prog.fillPct}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-gray-400 mt-2">
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[10px] tracking-tight">
                    Highlights: {prog.highlight}
                  </span>
                  <button 
                    onClick={() => onNavigate('volunteer')}
                    className="text-secondary hover:text-secondary/80 font-bold flex items-center gap-1 cursor-pointer transition-all hover:translate-x-1"
                  >
                    Apply &rarr;
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- TESTIMONIALS ---------------- */
export function Testimonials() {
  const list = [
    {
      text: "The web development bootcamp organized by She Can Foundation literally pivoted my life. In 6 months, of zero coding knowledge I secured an active remote job! The mentors were unbelievably caring and encouraging.",
      name: "Renuka Nair",
      role: "Alumna, Vite/React Class of 2025",
      avatar: "RN"
    },
    {
      text: "Starting a small-scale grocery store felt impossible when standard microcredits were denied. She Can Foundation guided me through legal registration and micro-financed our inventory! I support dry-groceries for full families now.",
      name: "Mariam Al-Mansouri",
      role: "Microfinance Recipient, Store Owner",
      avatar: "MA"
    },
    {
      text: "As a leadership trainer volunteer, contributing to these women gives me immense joy. The governance portal tracks records beautifully and structures our weekend clinics flawlessly. Highly recommend joining as a volunteer!",
      name: "Grace Peterson",
      role: "Pro-bono Community Manager & Mentor",
      avatar: "GP"
    }
  ];

  const [idx, setIdx] = useState(0);

  const prev = () => setIdx(p => (p === 0 ? list.length - 1 : p - 1));
  const next = () => setIdx(p => (p === list.length - 1 ? 0 : p + 1));

  return (
    <section className="py-16 bg-gray-50/55 dark:bg-slate-900/20 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 text-center space-y-8 relative z-10">
        <div className="space-y-2">
          <MessageSquare className="w-10 h-10 text-primary/45 mx-auto animate-pulse" />
          <h2 className="text-3xl font-extrabold font-display text-gray-900 dark:text-white">Alumna Testimonials</h2>
          <div className="w-12 h-1 bg-primary mx-auto rounded-full"></div>
        </div>

        {/* Testimonial Bento Slide Panel */}
        <div className="glass-card shadow-lg card-shadow p-6 sm:p-8 rounded-3xl min-h-[200px] flex flex-col justify-between border border-slate-150/60 dark:border-slate-800 pointer-events-auto">
          <div className="py-3">
            <p className="text-sm sm:text-base italic text-gray-700 dark:text-gray-200 leading-relaxed font-light">
              "{list[idx].text}"
            </p>
          </div>
          
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white text-xs">
                {list[idx].avatar}
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white font-display leading-tight">{list[idx].name}</h4>
                <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{list[idx].role}</p>
              </div>
            </div>

            {/* Slider Switch controls */}
            <div className="flex items-center gap-2">
              <button 
                onClick={prev}
                className="w-8 h-8 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 transition-all cursor-pointer hover:border-primary/40 active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] sm:text-xs text-gray-400 font-mono tracking-tight px-1">{idx + 1} / {list.length}</span>
              <button 
                onClick={next}
                className="w-8 h-8 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 transition-all cursor-pointer hover:border-primary/40 active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ACCORDION STYLE ---------------- */
export function FAQ() {
  const faqs = [
    {
      q: "Where is She Can Foundation physically located?",
      a: "Our community headquarters is located at Building 45, empowerment hub street, Bangalore, India. We also run active digital learning portals and remote support clinics in 50 communities."
    },
    {
      q: "How are the microcredits and funding allocated?",
      a: "100% of external and internal sponsorship funds are routed directly into physical materials (laptops, study notes, tailoring toolkits) or straight microfinance credits. Administrative server costs are supported strictly by executive donations."
    },
    {
      q: "Who is eligible to enroll as an student/alumna in bootcamps?",
      a: "Any young girl or adult woman facing clear financial hardship or economic barriers can apply in-person or on the portal. Our legal selection committee processes enrollments unbiasedly within 14 business days."
    },
    {
      q: "Can I volunteer from remote locations?",
      a: "Yes, absolutely! We run dynamic digital mentoring sessions. If you have experience in programming, software training, bookkeeping, or counseling, we support flexible weekly slots."
    }
  ];

  const [activeIdx, setActiveIdx] = useState<number | null>(0);

  const toggle = (i: number) => {
    setActiveIdx(prev => (prev === i ? null : i));
  };

  return (
    <section id="faq" className="py-16 md:py-20 relative">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs uppercase font-bold text-primary tracking-widest">Support Portal</span>
          <h2 className="text-3xl font-extrabold font-display text-gray-900 dark:text-white">Frequently Asked Questions</h2>
          <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary mx-auto rounded-full"></div>
        </div>

        <div className="space-y-3.5">
          {faqs.map((f, i) => {
            const isOpen = activeIdx === i;
            return (
              <div 
                key={i} 
                className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden transition-all shadow-sm hover:border-slate-200 dark:hover:border-slate-700"
              >
                <button
                  onClick={() => toggle(i)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-display font-semibold sm:font-bold text-sm text-gray-800 dark:text-white hover:bg-slate-50/50 dark:hover:bg-slate-700/10 transition-all cursor-pointer"
                >
                  <span className="pr-4">{f.q}</span>
                  {isOpen ? <ChevronUp className="w-4.5 h-4.5 text-primary shrink-0" /> : <ChevronDown className="w-4.5 h-4.5 text-gray-400 shrink-0" />}
                </button>
                
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-300 border-t border-slate-50 dark:border-slate-700/10 leading-relaxed font-light">
                    {f.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
