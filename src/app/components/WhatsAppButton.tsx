import { MessageCircle } from 'lucide-react';
import { business, whatsappUrl } from '../data/business';

/**
 * Botón flotante de WhatsApp: es la vía de contacto que más usan los clientes
 * del barrio y la política de privacidad ya la contempla.
 * Va dentro de un <aside> para que los lectores de pantalla lo encuentren en
 * una región con nombre (axe, regla «region», 13/11/2026).
 */
export function WhatsAppButton() {
  return (
    <aside aria-label="Contacto rápido">
      <a
        className="whatsapp-fab"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Escribir por WhatsApp al ${business.phoneDisplay}`}
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span className="whatsapp-fab-text">WhatsApp</span>
      </a>
    </aside>
  );
}
