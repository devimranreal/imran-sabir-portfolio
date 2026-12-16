import { ArrowUpRight, Check, Copy, Instagram, Mail, Music2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { creativeServices, profile, services, whatsapp } from '../config';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Contact() {
  const [copied, setCopied] = useState<'yes' | 'select' | null>(null);
  const [status, setStatus] = useState('');
  const address = useRef<HTMLAnchorElement>(null);
  const reset = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contact = profile.contact;

  useEffect(() => () => { if (reset.current) clearTimeout(reset.current); }, []);

  async function copy() {
    if (reset.current) clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied('yes');
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setCopied('select');
    }
    reset.current = setTimeout(() => setCopied(null), 3500);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    const description = String(form.get('description')).trim();
    if (!name || !description) {
      setStatus('Please enter your name and a short project description.');
      return;
    }
    const message = [
      'Hi Imran, I’d like to discuss a project.',
      '',
      `Name: ${name}`,
      `Email: ${String(form.get('email')).trim()}`,
      `Service: ${form.get('service')}`,
      '',
      'Project description:',
      description,
    ].join('\n');
    setStatus('Your inquiry is ready to review in WhatsApp.');
    window.location.assign(whatsapp(message));
  }

  return <div className="contact-grid" id="inquiry">
    <div className="contact-options" data-reveal>
      <p className="eyebrow"><i /> Get in touch</p>
      <h2>Let’s create something <em>extraordinary.</em></h2>
      <p>Have a website, creative project or collaboration in mind? Tell me what you’re imagining.</p>
      <div className="contact-links">
        <a href={contact.whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon /><span>WhatsApp<small>{contact.phone}</small></span><ArrowUpRight size={17} /></a>
        <div className="email-row">
          <Mail size={20} />
          <div><span>Email</span><a ref={address} href={`mailto:${contact.email}`}>{contact.email}</a></div>
          <button type="button" className="round-button" onClick={() => void copy()} aria-label="Copy Email">
            {copied === 'yes' ? <Check size={17} /> : <Copy size={17} />}
          </button>
        </div>
        <span className="copy-status" aria-live="polite">{copied === 'yes' ? 'Email copied.' : copied === 'select' ? 'Email selected. Use your device’s Copy command.' : ''}</span>
        <div className="social-links">
          <a href={contact.instagram} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram <ArrowUpRight size={15} /></a>
          <a href={contact.tiktok} target="_blank" rel="noreferrer"><Music2 size={17} /> TikTok <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </div>
    <form className="inquiry-form" onSubmit={submit} data-reveal>
      <h3>Project inquiry</h3>
      <p>Prepare a message to review and send in WhatsApp.</p>
      <div className="form-pair">
        <label>Name<input required name="name" autoComplete="name" maxLength={80} placeholder="Your name" /></label>
        <label>Email<input required type="email" name="email" autoComplete="email" maxLength={120} placeholder="you@example.com" /></label>
      </div>
      <label>Required service
        <select name="service" defaultValue="" required>
          <option value="" disabled>Choose a service</option>
          {[...services.map((service) => service.title), ...creativeServices, 'Something else'].map((service) =>
            <option key={service}>{service}</option>)}
        </select>
      </label>
      <label>Project description
        <textarea name="description" rows={4} required maxLength={1150} placeholder="Tell me a little about what you’d like to create." />
      </label>
      <button type="submit" className="button button--primary"><WhatsAppIcon size={17} /> Open WhatsApp <ArrowUpRight size={17} /></button>
      {status && <p role="status">{status}</p>}
    </form>
  </div>;
}
