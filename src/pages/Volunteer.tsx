import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Users, Calendar, Sparkles, Send, Loader2, Heart, Check } from 'lucide-react';

interface VolunteerForm {
  name: string;
  email: string;
  phone: string;
  skills: string;
  availability: string;
  motivation: string;
}

export default function Volunteer({ addToast }: { addToast: (type: 'success' | 'error' | 'info', text: string) => void }) {
  const [formData, setFormData] = useState<VolunteerForm>({
    name: '',
    email: '',
    phone: '',
    skills: '',
    availability: '',
    motivation: ''
  });

  const [errors, setErrors] = useState<Partial<VolunteerForm>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const validate = (): boolean => {
    const errs: Partial<VolunteerForm> = {};
    if (!formData.name || formData.name.trim().length < 3) {
      errs.name = 'Full name must be at least 3 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!formData.phone || cleanPhone.length < 10) {
      errs.phone = 'Phone number must have at least 10 digits.';
    }

    if (!formData.skills || formData.skills.trim().length < 5) {
      errs.skills = 'Please list skills segment (at least 5 characters).';
    }

    if (!formData.availability) {
      errs.availability = 'Please select weekly availability options.';
    }

    if (!formData.motivation || formData.motivation.trim().length < 15) {
      errs.motivation = 'Please share your motivation statement (at least 15 characters).';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof VolunteerForm]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      addToast('error', 'Please complete all required fields on the volunteer registration page.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok) {
        setRegisteredSuccess(true);
        addToast('success', 'Volunteer registered successfully! Thank you.');
        setFormData({
          name: '',
          email: '',
          phone: '',
          skills: '',
          availability: '',
          motivation: ''
        });
      } else {
        addToast('error', data.error || 'Unable to register. Please try again.');
        setIsSubmitting(false);
      }
    } catch (err) {
      addToast('error', 'Network failure. Unable to submit volunteer details.');
      setIsSubmitting(false);
    }
  };

  const benefits = [
    { title: "Empower Real Lives", desc: "Contribute directly to girls and adult women securing commercial autonomy." },
    { title: "Join Mentorship Forums", desc: "Share tech skills, tailoring expertise, or medical wellness guidance." },
    { title: "Network Globally", desc: "Connect with high-caliber non-profit directors, corporate sponsors, and code experts." },
    { title: "Certification", desc: "Receive official letters and awards acknowledging pro-bono support." }
  ];

  return (
    <div className="py-12 max-w-6xl mx-auto px-6">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <span className="text-xs uppercase font-bold text-secondary tracking-widest">Support Community</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-gray-900 dark:text-white">Volunteer Application</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Be a pillar of empowerment. Share your skills, resources, and dedication to uplift lives directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left column info */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl shadow-md border-gray-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold">
                <Sparkles className="w-5 h-5 fill-current" />
                <span className="font-display">Why Volunteer with Us?</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                She Can Foundation operates on structural transparent action. By joining our volunteer register, you directly interact in clinical, counseling, and digital bootcamps.
              </p>

              <div className="space-y-4 pt-2">
                {benefits.map((b, i) => (
                  <div key={i} className="flex gap-2.5 items-start">
                    <div className="w-5 h-5 rounded-full bg-secondary/15 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3px]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold font-display text-gray-900 dark:text-white leading-tight">{b.title}</h4>
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quote block */}
            <div className="p-6 bg-gradient-to-br from-indigo-500 to-primary text-white rounded-2xl shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
              <p className="text-xs italic leading-relaxed font-light">
                "Volunteering is not just about donating time – it is about extending active parity and support. These girls have the brains; they just need access."
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">GP</div>
                <p className="text-[10px] font-bold uppercase tracking-wider">Grace Peterson • Educator</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form column */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!registeredSuccess ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <form 
                  onSubmit={handleSubmit}
                  className="glass-card p-6 sm:p-8 rounded-2xl shadow-xl space-y-6 border-white/60 dark:border-slate-800"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Full Name</label>
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Renuka Nair"
                        className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all ${
                          errors.name ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                        }`}
                      />
                      {errors.name && <p className="text-[10.5px] font-semibold text-rose-500">{errors.name}</p>}
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Email Address</label>
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. name@example.com"
                        className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all ${
                          errors.email ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                        }`}
                      />
                      {errors.email && <p className="text-[10.5px] font-semibold text-rose-500">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Phone Number */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Phone Number</label>
                      <input 
                        type="tel" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. 9876543210"
                        className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all ${
                          errors.phone ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                        }`}
                      />
                      {errors.phone && <p className="text-[10.5px] font-semibold text-rose-500">{errors.phone}</p>}
                    </div>

                    {/* Weekly Availability */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Availability Mode</label>
                      <select 
                        name="availability"
                        value={formData.availability}
                        onChange={handleChange}
                        className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-950/20 text-sm focus:outline-none focus:ring-2 transition-all appearance-none ${
                          errors.availability ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                        }`}
                      >
                        <option value="">Select Weekly Timing Slot</option>
                        <option value="weekday">Weekday Support (9 AM – 5 PM)</option>
                        <option value="weekend">Weekend Bootcamps (Saturdays/Sundays)</option>
                        <option value="flexible">Flexible Remote Hours</option>
                      </select>
                      {errors.availability && <p className="text-[10.5px] font-semibold text-rose-500">{errors.availability}</p>}
                    </div>
                  </div>

                  {/* Skills description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Core Professional Skills</label>
                    <input 
                      type="text" 
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="e.g. Web Development (React), Digital Marketing, Counseling support"
                      className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all ${
                        errors.skills ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                      }`}
                    />
                    {errors.skills && <p className="text-[10.5px] font-semibold text-rose-500">{errors.skills}</p>}
                  </div>

                  {/* Motivation Statement */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Motivation Statement</label>
                    <textarea 
                      name="motivation"
                      value={formData.motivation}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Why do you wish to join She Can Foundation? Share your personal alignment and commitment goals..."
                      className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all resize-none ${
                        errors.motivation ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                      }`}
                    />
                    {errors.motivation && <p className="text-[10.5px] font-semibold text-rose-500">{errors.motivation}</p>}
                  </div>

                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm tracking-wide rounded-xl shadow-lg hover:shadow-primary/35 flex items-center justify-center gap-2 cursor-pointer transform active:scale-95 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Registering Application...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Volunteer Application</span>
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card p-10 rounded-2xl shadow-2xl border-emerald-100 dark:border-emerald-900 text-center space-y-6"
              >
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <Heart className="w-8 h-8 fill-current text-emerald-500" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold font-display text-gray-900 dark:text-white">Application Received!</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-lg mx-auto">
                    We appreciate your willingness to support the **She Can Foundation** community! Your volunteer record has been persisted in MongoDB. An email brief has been dispatched, and our local director will reach out soon to complete onboarding.
                  </p>
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => setRegisteredSuccess(false)}
                    className="px-6 py-2.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Register another account
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
