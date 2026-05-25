import { dealerProfile } from '../data';

export function ContactPage() {
  return (
    <section className="card contact-banner contact-banner--page">
      <div>
        <p className="eyebrow">Contact</p>
        <h3>Talk to {dealerProfile.ownerName} sales and service.</h3>
        <p>{dealerProfile.address}</p>
        <p>Phone: {dealerProfile.phone}</p>
        <p>WhatsApp: {dealerProfile.whatsapp}</p>
        <p>Email: {dealerProfile.email}</p>
      </div>
      <a className="primary-btn" href={`mailto:${dealerProfile.email}`}>
        Send enquiry
      </a>
    </section>
  );
}
