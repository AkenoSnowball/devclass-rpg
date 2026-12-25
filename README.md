# DevClass RPG

Simulador interactivo que traduce el stack tecnológico de un desarrollador en una ficha de personaje RPG con estadísticas, clase, ruta de evolución, **Arena de combate PvE**, efectos de sonido 8-bit y Grimorio de clases descubiertas.

- **Demo en producción:** https://devclass-rpg.vercel.app

## Características principales

- **Árbol de habilidades por rama:** 27 tecnologías repartidas en **Frontend** (*Carisma*), **Backend** (*Fuerza*), **Datos** (*Inteligencia*) y **DevOps** (*Agilidad*), valorables de `1★` a `3★` de forma libre.
- **Motor de clases y evolución:** 12 arquetipos (base, híbridas y *Leyenda*) con cálculo dinámico de nivel, rareza (*Común* a *Legendaria*) y ruta de evolución sugerida.
- **Arena PvE y emparejamiento (`Buscar rival`):**
  - Generador equilibrado de rivales IA escalados según tu racha actual (`createRival`).
  - Combate por turnos con 4 acciones tácticas (*Ataque*, *Indexación*, *Parche*, *Ráfaga*), animaciones CSS puras y bonificación pasiva de `+1 ATK` por habilidad verificada.
  - **Sobrecarga opcional (`1/1` por duelo):** Responde un reto técnico cronometrado (15 s) para lanzar un golpe con `+50 %` de daño.
  - **Progresión de racha:** Desbloquea un **Título de Clase** a las **3 victorias** consecutivas y el **Final de Clase** narrativo a las **5 victorias**.
- **Banco de 162 preguntas técnicas:** 6 preguntas por cada una de las 27 tecnologías (3 de nivel 2 y 3 de nivel 3) para verificación opcional (`✓`) y *Sobrecarga*.
- **Persistencia, Grimorio y viralidad:** Guardado local en `localStorage`, Grimorio (`X/12`), enlaces compartibles retrocompatibles (`?h=...`), descarga de carta en PNG, tarjetas Open Graph dinámicas (`/api/og`) con el sprite pixel art real del héroe y exportación directa a LinkedIn.

## Arquitectura del proyecto

```text
devclass-rpg/
├── api/                    # Funciones serverless en Vercel (og.ts, share.ts, track.ts)
├── public/assets/          # Sprites pixel art 32x32 (12 personajes y 5 escenarios)
├── scripts/                # Utilidades de importación de assets (import-assets.mjs)
├── src/
│   ├── components/         # UI React (BattleArena, CharacterSheet, SkillTree, QuizModal, Sprite...)
│   ├── data/               # Catálogo inmutable de 27 skills, 12 clases y 162 preguntas
│   ├── logic/              # Motores puros testeados (battleEngine, classCalculator, rivals, streak, quiz, shareUrl)
│   └── types/              # Definiciones TypeScript compartidas (rpg.types.ts)
└── .github/                # Workflows de CI y plantillas de colaboración
```

## Stack técnico

- **Frontend:** React 19 + TypeScript + Vite 8 (`vite-plugin-singlefile`)
- **Estilos:** Tailwind CSS v4
- **Backend / Edge:** Vercel Functions (`@vercel/og`, Web Analytics)
- **Testing y CI:** Vitest + GitHub Actions

## Arranque en local

```bash
npm install
npm run dev
```

### Scripts disponibles

- `npm test` — Ejecuta las 6 suites de pruebas unitarias y simulaciones de balance con Vitest.
- `npm run build` — Valida tipos con TypeScript (`tsc --noEmit`) y genera el bundle de producción (`dist/index.html`).
