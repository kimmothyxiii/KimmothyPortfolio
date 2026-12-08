'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CONTACT_EMAIL } from '@/content/projects';
import styles from './CopyEmail.module.css';

/** Copia el correo y avisa. Si no se puede copiar, el aviso muestra el correo para copiarlo a mano. */
export function CopyEmail({ label = 'Copiar correo', className = 'btn btn--primary btn--s' }: { label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const [mounted, setMounted] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setMounted(true);
    return () => {
      clearTimeout(hideTimer.current);
      clearTimeout(announceTimer.current);
    };
  }, []);

  // navigator.clipboard solo existe con https; en http (homelab) se usa el método antiguo
  async function writeClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* se intenta el método antiguo */
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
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

  function announce(text: string) {
    // Vaciar y volver a poner el texto hace que el lector de pantalla lo anuncie otra vez aunque el aviso ya esté visible
    clearTimeout(announceTimer.current);
    setMessage('');
    announceTimer.current = setTimeout(() => setMessage(text), 60);
    setCopied(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setCopied(false), 3200);
  }

  async function copy() {
    const ok = await writeClipboard(CONTACT_EMAIL);
    announce(ok ? `Correo copiado: ${CONTACT_EMAIL}` : `Cópialo a mano: ${CONTACT_EMAIL}`);
  }

  // El aviso va al body: un ancestro con transform (p. ej. el envoltorio Magnetic) rompería su posición fija.
  // Se monta solo tras hidratar; el texto se conserva al ocultarse para que la salida no quede vacía.
  const toast = (
    <div role="status" aria-live="polite" aria-hidden={copied ? undefined : true} className={`${styles.toast} ${copied ? styles.show : ''}`}>
      {message}
    </div>
  );

  return (
    <>
      <button type="button" className={className} onClick={copy}>
        {/* las dos etiquetas ocupan la misma celda: el botón no cambia de ancho */}
        <span className={styles.labels}>
          <span aria-hidden={copied}>{label}</span>
          <span aria-hidden={!copied}>Copiado</span>
        </span>
      </button>
      {mounted && createPortal(toast, document.body)}
    </>
  );
}
