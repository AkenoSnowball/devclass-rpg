<div align="center">
  <img src="public/assets/brand/logo-titulo.png" alt="DevClass RPG" width="360" />
  <p><strong>Convierte tu stack tecnológico en una carta coleccionable RPG pixel-art, pon a prueba tus conocimientos y combate en la Arena PvE.</strong></p>
  <p>
    <a href="https://devclass-rpg.vercel.app"><strong>Demo en producción</strong></a> ·
    <a href="#capturas-y-cartas-coleccionables">Capturas</a> ·
    <a href="#las-12-clases">Las 12 Clases</a> ·
    <a href="#arquitectura">Arquitectura</a>
  </p>
  <br />
  <img src="docs/screenshots/inicio.png" alt="Vista principal de DevClass RPG" width="100%" />
</div>

---

## Características principales

- **Árbol de habilidades por rama (`27` skills):** Tecnologías repartidas en **Frontend** (*Carisma*), **Backend** (*Fuerza*), **Datos** (*Inteligencia*) y **DevOps** (*Agilidad*), valorables libremente de `1★` a `3★`.
- **12 arquetipos y cartas coleccionables TCG (`1080×1350`):** Cálculo dinámico de nivel, rareza (*Común* a *Legendaria*), ruta de evolución sugerida y exportación en PNG con efecto foil holográfico.
- **Arena PvE con actos y animaciones por clase:**
  - Emparejamiento equilibrado contra rivales IA escalados según tu racha (`createRival`).
  - **48 actos de combate bilingües** (4 habilidades propias por cada una de las 12 clases) con **4 coreografías de movimiento** y **10 efectos visuales SVG** distintos.
  - **12 conjuros de micro-código** (ordena los 3 tokens en 6 s para lanzar daño arcano perforante + escudo) y **Sobrecarga técnica** (`1/1` por duelo, reto de 15 s para `+50 %` de daño).
  - **Progresión de racha local:** Desbloquea un **Título de Clase** a las **3 victorias** consecutivas y un **Final Ceremonial** narrativo a las **5 victorias**.
- **Banco de 324 preguntas técnicas (`162 ES + 162 EN`):** 6 preguntas por cada una de las 27 skills (3 de nivel 2 y 3 de nivel 3) para verificación opcional (`✔` y `+1 ATK` pasivo).
- **Bilingüe (`ES / EN`) y viralidad social:** Interfaz completa en español e inglés (`?lang=en|es`), Grimorio (`X/12`), enlaces compartibles (`?h=...`), tarjetas Open Graph dinámicas (`1200×630` en `/api/og`) y publicación directa en LinkedIn con auto-copiado de carta al portapapeles.

---

## Capturas y Cartas Coleccionables

| Interfaz & Árbol de Habilidades | Carta TCG: Ilusionista | Carta TCG: Artificiero |
| :---: | :---: | :---: |
| <img src="docs/screenshots/inicio2.png" alt="Interfaz DevClass RPG" width="460" /> | <img src="docs/screenshots/devclass-ilusionista.png" alt="Carta Ilusionista" width="210" /> | <img src="docs/screenshots/devclass-artificiero.png" alt="Carta Artificiero" width="210" /> |

---


### Arena PvE & Conjuros de Código

| Duelo con Actos de Clase & VFX | Conjuro de Micro-Código (6 s) |
| :---: | :---: |
| <img src="docs/screenshots/combate.png" alt="Arena PvE Caballero Arcano" width="440" /> | <img src="docs/screenshots/combate2.jpeg" alt="Conjuro Filo Indexado" width="440" /> |

## Las 12 Clases

| Aprendiz | Mago | Guerrero | Alquimista | Ingeniero | Paladín |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="public/assets/characters/aprendiz.png" width="64" /> | <img src="public/assets/characters/mago.png" width="64" /> | <img src="public/assets/characters/guerrero.png" width="64" /> | <img src="public/assets/characters/alquimista.png" width="64" /> | <img src="public/assets/characters/ingeniero.png" width="64" /> | <img src="public/assets/characters/paladin.png" width="64" /> |
| **Caballero Arcano** | **Ilusionista** | **Explorador** | **Centinela** | **Artificiero** | **Leyenda** |
| <img src="public/assets/characters/caballero-arcano.png" width="64" /> | <img src="public/assets/characters/ilusionista.png" width="64" /> | <img src="public/assets/characters/explorador.png" width="64" /> | <img src="public/assets/characters/centinela.png" width="64" /> | <img src="public/assets/characters/artificiero.png" width="64" /> | <img src="public/assets/characters/leyenda.png" width="64" /> |

---

## Arquitectura

```text
devclass-rpg/
├── api/                 # Funciones serverless en Vercel (og.ts, share.ts, track.ts)
├── docs/screenshots/    # Capturas de pantalla y cartas TCG para documentación
├── public/
│   ├── assets/          # Sprites pixel art (characters, characters-action, manifestations, scenes, brand)
│   ├── robots.txt       # Directivas de rastreo SEO
│   └── sitemap.xml      # Mapa del sitio para motores de búsqueda
├── scripts/             # Utilidades de importación de assets (import-assets.mjs)
├── src/
│   ├── components/      # UI React (BattleArena, CharacterSheet, SkillTree, CollectionModal, QuizModal...)
│   ├── data/            # Catálogos inmutables: 27 skills, 12 clases, actos por clase, conjuros y 324 preguntas
│   ├── logic/           # Motores puros testeados (battleEngine, classCalculator, rivals, streak, i18n, exportCard)
│   └── types/           # Definiciones TypeScript compartidas (rpg.types.ts)
└── .github/             # Workflows de CI y plantillas de colaboración
```

---

## Stack técnico

- **Frontend:** React 19 + TypeScript + Vite 8 (`vite-plugin-singlefile`)
- **Estilos:** Tailwind CSS v4 + animaciones CSS / SVG pixel-art
- **Serverless / Edge:** Vercel Functions (`@vercel/og`, metadatos dinámicos `/share`, Web Analytics)
- **Testing & CI:** Vitest (**13 suites / 38 tests** incluyendo simulaciones estadísticas de balance PvE) + GitHub Actions

---

## Arranque en local

```bash
npm install
npm run dev
```

### Scripts disponibles

- `npm test` — Ejecuta las **13 suites** de pruebas unitarias, endpoints OG/Share y simulaciones de balance con Vitest.
- `npm run build` — Valida tipos con TypeScript (`tsc --noEmit`) y genera el bundle de producción (`dist/index.html`).

---

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
