# Guía de Contribución — DevClass RPG

## Reglas de arquitectura (Inamovibles)

1. **Compatibilidad de URL (`src/data/skills.ts`):** Los enlaces compartidos (`?h=...`) codifican las posiciones exactas de las 27 habilidades. **Nunca reordenes ni elimines elementos de `list`**. Si añades tecnologías nuevas, agrégalas siempre al final de `extra`.
2. **Lógica pura desacoplada (`src/logic/`):** Toda regla de negocio (cálculo de clases, motor de combate, generación de rivales, rachas y quiz) debe vivir en `src/logic/` sin dependencias de React y con tests unitarios en `*.test.ts`.
3. **Verificación 100 % opcional:** Nunca bloquees la asignación de estrellas (`1★`–`3★`) ni la compartición de tarjetas por fallar o saltar preguntas.

## Flujo de trabajo con Git

1. Crea una rama dedicada desde `main` (`feat/...`, `fix/...`, `chore/...`).
2. Verifica en verde antes de hacer commit:
   ```bash
   npm test && npm run build
   ```
3. Abre una Pull Request hacia `main` y fusiona mediante *Squash & Merge* tras pasar CI.
