'use client';

/**
 * CopyEmail · botón que copia el correo de contacto y muestra un aviso (toast).
 *
 * Qué hace: al pulsar, copia CONTACT_EMAIL al portapapeles. El botón cambia su
 * texto a "Copiado" un momento. Si no se puede copiar, el aviso muestra el
 * correo para que la persona lo copie a mano.
 * Dónde se usa: Header.tsx (arriba a la derecha) y Footer.tsx (sección de contacto).
 * Cómo funciona:
 * - 'use client' indica a Next.js que este componente corre en el navegador, porque usa estado y eventos.
 * - La clipboard API (navigator.clipboard) solo funciona en contexto seguro (https o localhost).
 *   En http, como en la red de casa, se usa un método antiguo: un textarea oculto y document.execCommand('copy').
 * - El aviso se pinta con un portal (createPortal) directamente en <body>.
 * - Las dos etiquetas ("Copiar..." y "Copiado") viven apiladas en la misma celda de una
 *   cuadrícula (inline-grid, ver CopyEmail.module.css), así el botón no cambia de ancho.
 *
 * Ojo: el aviso va en un portal porque un ancestro con transform (el envoltorio Magnetic)
 * convierte a ese ancestro en bloque de referencia para position: fixed y rompería la posición.
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CONTACT_EMAIL } from '@/content/projects';
import styles from './CopyEmail.module.css';

/**
 * Botón de copiado de correo.
 * @param label - Texto del botón cuando no se ha copiado todavía. Por defecto "Copiar correo".
 * @param className - Clases del botón (estilos globales de botón). Por defecto "btn btn--primary btn--s".
 */
export function CopyEmail({ label = 'Copiar correo', className = 'btn btn--primary btn--s' }: { label?: string; className?: string }) {
  // copied: true durante unos segundos después de copiar (cambia la etiqueta y muestra el aviso).
  const [copied, setCopied] = useState(false);
  // message: texto del aviso. Se vacía y se vuelve a llenar para que el lector de pantalla lo anuncie de nuevo.
  const [message, setMessage] = useState('');
  // mounted: false en el servidor y en la primera pintura. El portal solo se monta después de hidratar,
  // porque document.body no existe mientras se genera el HTML en el servidor.
  const [mounted, setMounted] = useState(false);
  // Los temporizadores se guardan en refs para poder cancelarlos al desmontar o al copiar otra vez.
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // useEffect corre después de pintar, solo en el navegador. Su función de retorno es la limpieza:
  // se ejecuta al desmontar el componente y evita que un temporizador cambie estado de un componente ya quitado.
  useEffect(() => {
    setMounted(true);
    return () => {
      clearTimeout(hideTimer.current);
      clearTimeout(announceTimer.current);
    };
  }, []);

  // navigator.clipboard solo existe con https; en http (homelab) se usa el método antiguo
  // Devuelve true si el correo quedó en el portapapeles, false si no se pudo.
  async function writeClipboard(text: string): Promise<boolean> {
    try {
      // window.isSecureContext es true en https y localhost. Sin esto, navigator.clipboard puede existir pero fallar.
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* se intenta el método antiguo */
    }
    // Método antiguo: se crea un textarea fuera de la vista, se selecciona su texto y se copia con execCommand.
    // execCommand está marcado como obsoleto en los navegadores, pero sigue funcionando en http.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    // position fixed y opacity 0 lo sacan de la pantalla sin quitarlo del DOM (select() necesita que esté visible en el DOM).
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  // Muestra el aviso con el texto dado y deja el botón en "Copiado" durante 3,2 s (3200 ms).
  function announce(text: string) {
    // Vaciar y volver a poner el texto hace que el lector de pantalla lo anuncie otra vez aunque el aviso ya esté visible
    clearTimeout(announceTimer.current);
    setMessage('');
    // Los 60 ms dan tiempo a que el vaciado se pinte antes de poner el texto nuevo.
    announceTimer.current = setTimeout(() => setMessage(text), 60);
    setCopied(true);
    // Un clic nuevo reinicia el conteo de 3,2 s en vez de dejar que el primero oculte el aviso antes de tiempo.
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setCopied(false), 3200);
  }

  // Al pulsar: intenta copiar y avisa según el resultado.
  async function copy() {
    const ok = await writeClipboard(CONTACT_EMAIL);
    announce(ok ? `Correo copiado: ${CONTACT_EMAIL}` : `Cópialo a mano: ${CONTACT_EMAIL}`);
  }

  // El aviso va al body: un ancestro con transform (p. ej. el envoltorio Magnetic) rompería su posición fija.
  // Se monta solo tras hidratar; el texto se conserva al ocultarse para que la salida no quede vacía.
  // aria-hidden oculta el aviso al lector de pantalla cuando no está visible; role="status" + aria-live="polite"
  // hacen que el lector anuncie los cambios sin interrumpir.
  const toast = (
    <div role="status" aria-live="polite" aria-hidden={copied ? undefined : true} className={`${styles.toast} ${copied ? styles.show : ''}`}>
      {message}
    </div>
  );

  return (
    <>
      <button type="button" className={className} onClick={copy}>
        {/* las dos etiquetas ocupan la misma celda: el botón no cambia de ancho */}
        {/* Cada etiqueta lleva aria-hidden según el estado: el lector de pantalla solo lee la que corresponde. */}
        <span className={styles.labels}>
          <span aria-hidden={copied}>{label}</span>
          <span aria-hidden={!copied}>Copiado</span>
        </span>
      </button>
      {/* Fragmento <>...</>: agrupa sin añadir un elemento extra al DOM. */}
      {mounted && createPortal(toast, document.body)}
    </>
  );
}
