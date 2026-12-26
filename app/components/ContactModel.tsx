"use client";

import React, { useEffect, useId, useRef, useState } from 'react';
import { X, CheckCircle2, Loader2 } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceName: string | null;
}

const fieldClass =
  'w-full rounded-sm border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-stone-200 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600 transition-all';
const labelClass = 'block text-sm font-medium text-stone-400 mb-1.5';

// The dialog mounts only while open, so its state resets on every open.
export default function ContactModal({ isOpen, ...props }: ContactModalProps) {
  return isOpen ? <ContactDialog {...props} /> : null;
}

function ContactDialog({ onClose, serviceName }: Omit<ContactModalProps, 'isOpen'>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  const id = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // showModal() provides the focus trap and Escape-to-close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = setTimeout(() => onCloseRef.current(), 3000);
    return () => clearTimeout(timer);
  }, [isSuccess]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      details: formData.get('details'),
      service: serviceName,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to send message');

      setIsSuccess(true);
    } catch {
      setError("Your request didn't send. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-sm border border-purple-900/40 bg-zinc-950 p-8 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 text-zinc-500 hover:text-stone-200 transition-colors"
      >
        <X size={24} aria-hidden="true" />
      </button>

      {isSuccess ? (
        <div role="status" className="flex flex-col items-center justify-center py-10 text-center">
          <CheckCircle2 aria-hidden="true" className="h-16 w-16 text-purple-500 mb-4" />
          <h2 id={`${id}-title`} className="text-2xl font-bold text-stone-100 mb-2">Request sent</h2>
          <p className="text-stone-400">We will be in touch with you shortly.</p>
        </div>
      ) : (
        <>
          <h2 id={`${id}-title`} className="text-2xl font-bold text-stone-100 mb-1">Book a Session</h2>
          {serviceName ? (
            <p className="text-purple-500 text-sm mb-6">
              Inquiring about: <span className="font-semibold text-stone-300">{serviceName}</span>
            </p>
          ) : (
            <p className="text-stone-400 text-sm mb-6">Let&apos;s discuss your next project.</p>
          )}

          {error && <p role="alert" className="text-red-400 text-sm mb-4">{error}</p>}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor={`${id}-name`} className={labelClass}>Name</label>
              <input id={`${id}-name`} type="text" name="name" autoComplete="name" required className={fieldClass} placeholder="Your Name" />
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={labelClass}>Email</label>
              <input id={`${id}-email`} type="email" name="email" autoComplete="email" required className={fieldClass} placeholder="your@email.com" />
            </div>
            <div>
              <label htmlFor={`${id}-details`} className={labelClass}>Project Details</label>
              <textarea id={`${id}-details`} name="details" rows={4} required className={`${fieldClass} resize-none`} placeholder="Tell us about your vision..." />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-purple-800 hover:bg-purple-700 py-3 text-stone-50 font-semibold tracking-wide transition-colors mt-4 border border-purple-600 shadow-[0_0_15px_rgba(107,33,168,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Request'
              )}
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}