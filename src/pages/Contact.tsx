import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MapPin, Send, CheckCircle, Loader2, Heart, Clock } from 'lucide-react';

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export default function Contact({ addToast }: { addToast: (type: 'success' | 'error' | 'info', text: string) => void }) {
  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name || formData.name.trim().length < 3) {
      newErrors.name = 'Full name must be at least 3 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (!formData.phone || cleanPhone.length < 10) {
      newErrors.phone = 'Phone number must contain at least 10 digits.';
    }

    if (!formData.subject || formData.subject.trim().length === 0) {
      newErrors.subject = 'Subject is required.';
    }

    if (!formData.message || formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear inline error on type
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      addToast('error', 'Please resolve the highlighted errors in this contact form.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        setShowSuccessModal(true);
        // Clean out form
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      } else {
        addToast('error', result.error || 'Failed to submit inquiry. Please try again.');
        setIsSubmitting(false);
      }
    } catch (err) {
      addToast('error', 'Network error. Connection to client API route failed.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 max-w-6xl mx-auto px-6 relative">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <span className="text-xs uppercase font-bold text-primary tracking-widest">Connect With Us</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-gray-900 dark:text-white">Get in Touch</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Have queries, feedback, or ideas? Drop your information below. We are here to support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact info column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 rounded-2xl space-y-4 shadow-md border-gray-200 dark:border-slate-800">
            <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white">She Can Headquarters</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Serving women's local collectives through intensive counseling modules, microcredit distributions, and full code learning bootcamps.
            </p>
            
            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3.5 text-xs">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px]">Physical Address</h4>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">Building 45, Empowerment Hub, Bangalore, India</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs">
                <Mail className="w-5 h-5 text-secondary shrink-0" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px]">General Concerns</h4>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">info@shecanfoundation.org</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs">
                <Phone className="w-5 h-5 text-violet-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px]">Hotline Help</h4>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">+91 (80) 2445-5134</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs">
                <Clock className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px]">Office Hours</h4>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">Monday – Friday: 9 AM to 6 PM (IST)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map Vector Mock Box */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800 aspect-video shadow-md relative bg-slate-100 dark:bg-slate-900">
            {/* Elegant SVG grid background simulating a blueprint of a location map */}
            <div className="absolute inset-0 bg-[radial-gradient(#6c63ff_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-15"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
              <MapPin className="w-8 h-8 text-secondary fill-current animate-bounce mb-2" />
              <p className="text-xs font-bold font-display text-gray-800 dark:text-white leading-tight">Bengaluru Core Hub</p>
              <p className="text-[10px] text-gray-400">Latitude 12.9716° N, Longitude 77.5946° E</p>
              <span className="mt-3 px-3 py-1 bg-white/60 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 rounded-full border border-gray-300 dark:border-slate-700 text-[10px] font-bold text-gray-600 dark:text-gray-300 cursor-pointer">
                Launch Directions
              </span>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="lg:col-span-8">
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

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. user@shecanfoundation.org"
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
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Phone Number (10 Digits)</label>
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

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Subject</label>
                <input 
                  type="text" 
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="How can we help you today?"
                  className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all ${
                    errors.subject ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                  }`}
                />
                {errors.subject && <p className="text-[10.5px] font-semibold text-rose-500">{errors.subject}</p>}
              </div>
            </div>

            {/* Message payload */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Message Content</label>
              <textarea 
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                placeholder="Share writeup thoughts, support inquiries, collaboration offers, or training enrollments minimum of 10 characters..."
                className={`w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-900/40 text-sm focus:outline-none focus:ring-2 transition-all resize-none ${
                  errors.message ? 'border-rose-400 ring-rose-300' : 'border-gray-200 dark:border-slate-700/80 focus:border-primary focus:ring-primary/20'
                }`}
              />
              {errors.message && <p className="text-[10.5px] font-semibold text-rose-500">{errors.message}</p>}
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm tracking-wide rounded-xl shadow-lg hover:shadow-primary/30 flex items-center justify-center gap-2 cursor-pointer transform active:scale-95 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Submitting Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Message Securely</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* SUCCESS MODAL POPUP */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal Overlay */}
            <motion.div 
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowSuccessModal(false);
                setIsSubmitting(false);
              }}
            />

            {/* Modal Content */}
            <motion.div 
              className="relative bg-white dark:bg-slate-800 p-8 rounded-3xl max-w-md w-full shadow-2xl border border-gray-100 dark:border-slate-800 text-center space-y-4 z-10"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.4 }}
            >
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
                <CheckCircle className="w-9 h-9" />
              </div>
              
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold font-display text-gray-900 dark:text-white">Form Submitted Successfully</h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 leading-relaxed font-light">
                  Thank you for contacting She Can Foundation. Our administration team has logged your inquiry and will reach out to you within 24 business hours.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  onClick={() => {
                    setShowSuccessModal(false);
                    setIsSubmitting(false);
                  }}
                  className="w-full py-3 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  Return to portal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
