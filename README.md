# DevClass RPG

Simulador interactivo que traduce el stack tecnológico de un desarrollador en una ficha de personaje RPG con estadísticas, clase, ruta de evolución, efectos de sonido 8-bit y Grimorio de clases descubiertas.

- **Demo en producción:** https://vercel.app

## Características principales
- **Árbol de habilidades por rama:** 27 tecnologías repartidas en Frontend (*Carisma*), Backend (*Fuerza*), Datos (*Inteligencia*) y DevOps (*Agilidad*), valorables de 1 a 3 estrellas.
- **Motor de clases y evolución:** 12 clases (base, híbridas y *Leyenda*) con cálculo dinámico de nivel, rareza (*Común* a *Legendaria*) y sugerencias accionables sobre qué tecnologías subir para ascender.
- **Persistencia y viralidad:** Guardado automático en `localStorage`, Grimorio de clases desbloqueadas (`X/12`), enlaces compartibles retrocompatibles en URL, descarga de carta en PNG y exportación directa a LinkedIn / Web Share API.
- **Audio retro 8-bit:** Sintetizador ligero mediante Web Audio API sin dependencias externas (`SFX: ON / OFF`).

## Stack técnico
- **Frontend:** React 19 + TypeScript + Vite
- **Estilos e iconos:** Tailwind CSS v4 + Lucide React
- **Testing y CI:** Vitest + GitHub Actions + Vercel Web Analytics

## Arranque en local

```bash
npm install
npm run dev
```

### Otros scripts
- `npm test` — Ejecuta la suite de pruebas unitarias con Vitest.
- `npm run build` — Valida tipos con TypeScript y genera el bundle de producción.
