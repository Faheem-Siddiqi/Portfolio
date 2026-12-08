export default function FooterContact({config}) {
  return <div className="shafaq-footer-contact">
    <p><small>Visit my practice</small>{config.address}</p>
    <p><small>Opening hours</small>{config.hours}</p>
    <a href={`mailto:${config.email}`}>{config.email}</a>
    <a href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp {config.phone}</a>
  </div>;
}
