import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { RevealRoot } from '@/components/RevealRoot';
import './globals.css';
import './motion.css';
import { asset } from '@/lib/asset';

const dmSans = localFont({
  src: [
    { path: './fonts/dm-sans-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/dm-sans-latin-500-normal.woff2', weight: '500' },
    { path: './fonts/dm-sans-latin-600-normal.woff2', weight: '600' },
  ],
  variable: '--f-dm-sans',
  display: 'swap',
});
const roboto = localFont({ src: './fonts/roboto-condensed-900-normal.woff2', weight: '900', variable: '--f-roboto-condensed', display: 'swap' });
const serif = localFont({ src: './fonts/dm-serif-display-400-italic.woff2', weight: '400', style: 'italic', variable: '--f-dm-serif', display: 'swap' });
const mono = localFont({ src: './fonts/jetbrains-mono.woff2', variable: '--f-mono', display: 'swap', preload: false });

const SITE_TITLE = 'Alejandro Rincón · Diseñador UI/UX';
const SITE_DESCRIPTION = 'Portfolio de Alejandro Rincón, diseñador UI/UX y estudiante de Ingeniería en Computación en Zacatecas: interfaces, sistemas y marcas. El Desván, Gymstars, un menú digital y KimmothyXIII.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:8722'),
  title: { default: SITE_TITLE, template: '%s · Alejandro Rincón' },
  description: SITE_DESCRIPTION,
  icons: { icon: asset('/img/xiii.svg') },
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // Next une esta ruta a metadataBase, que ya incluye el prefijo de GitHub Pages: va sin asset()
    images: ['/img/desvan-portada.webp'],
  },
};

export const viewport: Viewport = { themeColor: '#0a0a0b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${dmSans.variable} ${roboto.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* marca que hay JS antes de pintar: sin JS, nada queda oculto por las entradas */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');setTimeout(function(){if(!window.__reveal)document.documentElement.classList.remove('js')},4000)" }} />
      </head>
      <body>
        <a className="skip" href="#contenido">Ir al contenido</a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <RevealRoot />
      </body>
    </html>
  );
}
