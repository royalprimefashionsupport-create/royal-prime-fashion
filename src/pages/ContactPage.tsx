import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    orderId: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Your message has been sent to Royal Prime Support!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">WE'RE HERE TO HELP</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-tight">
          CONTACT ROYAL PRIME SUPPORT
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400">
          Have questions about your order, sizing, or exchanges? Our customer care team responds within 24 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Support Cards */}
        <div className="space-y-4">
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-2">
            <Mail className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-sm text-white uppercase">Email Support</h3>
            <a
              href="mailto:royalprimefashion.support@gmail.com"
              className="text-xs text-amber-400 font-medium block hover:underline"
            >
              royalprimefashion.support@gmail.com
            </a>
            <p className="text-[11px] text-zinc-500">Fast replies within 24 business hours.</p>
          </div>

          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-2">
            <Phone className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-sm text-white uppercase">Customer Care & WhatsApp</h3>
            <div className="flex flex-col gap-1 text-xs">
              <a href="tel:+919382861859" className="text-zinc-300 hover:text-amber-400 font-medium">
                Call: +91 9382861859
              </a>
              <a
                href="https://wa.me/919382861859"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-medium"
              >
                WhatsApp: +91 9382861859
              </a>
            </div>
            <p className="text-[11px] text-zinc-500">Available Mon - Sat, 10:00 AM - 7:00 PM IST.</p>
          </div>

          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-2">
            <MapPin className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-sm text-white uppercase">Brand Headquarters & Instagram</h3>
            <p className="text-xs text-zinc-300">
              Royal Prime Towers, Hill Road, Bandra West, Mumbai, Maharashtra 400050, India.
            </p>
            <a
              href="https://www.instagram.com/navidul_hassan_shaikh_07?igsh=Mm44OGFzeG52eDdq"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-amber-400 hover:underline block font-medium pt-1"
            >
              Follow us on Instagram
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 p-8 bg-zinc-900/90 border border-zinc-800 rounded-3xl space-y-6">
          <h2 className="font-display font-bold text-lg text-white uppercase">Send Us a Direct Message</h2>

          {submitted ? (
            <div className="p-6 bg-amber-500/10 border border-amber-500/40 rounded-2xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-amber-400 mx-auto" />
              <h3 className="font-bold text-base text-amber-400 uppercase">MESSAGE RECEIVED!</h3>
              <p className="text-xs text-zinc-300">
                Thank you for reaching out. A support ticket has been created and our team will get back to you shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Vikramaditya Sharma"
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 9382861859"
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">Order ID (If applicable)</label>
                  <input
                    type="text"
                    value={formData.orderId}
                    onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                    placeholder="e.g. RPF-2026-98124"
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">How can we help? *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your inquiry or order question..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Send Support Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
