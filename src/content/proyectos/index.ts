import type { ComponentType } from 'react';

/** slug → contenido. Cada archivo exporta por defecto su página completa (usa CaseShell). */
export const bodies: Record<string, () => Promise<{ default: ComponentType }>> = {
  'el-desvan': () => import('./el-desvan'),
  gymstars: () => import('./gymstars'),
  'menu-digital': () => import('./menu-digital'),
  kimmothyxiii: () => import('./kimmothyxiii'),
};
