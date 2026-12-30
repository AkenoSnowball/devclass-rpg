import type { ActionId } from '../logic/battleEngine'
import type { Lang } from '../logic/i18n'

export type AttackMoveStyle = 'lunge' | 'dash' | 'cast' | 'slam'
export type VfxKind =
  | 'slash'
  | 'cross-slash'
  | 'pierce'
  | 'arc'
  | 'flask'
  | 'arrow'
  | 'vortex'
  | 'meteor'
  | 'rune'
  | 'heal'

export interface ActionText {
  es: { label: string; desc: string }
  en: { label: string; desc: string }
}

export interface ClassCombatProfile {
  moveStyle: AttackMoveStyle
  vfxByAction: Record<Exclude<ActionId, 'patch'>, VfxKind>
  actions: Record<ActionId, ActionText>
}

const DEFAULT_PROFILE: ClassCombatProfile = {
  moveStyle: 'lunge',
  vfxByAction: { strike: 'slash', index: 'pierce', burst: 'cross-slash' },
  actions: {
    strike: { es: { label: 'Golpe Básico', desc: 'Ataque directo' }, en: { label: 'Basic Strike', desc: 'Direct hit' } },
    index: { es: { label: 'Analizar', desc: 'Penetra y baja DEF' }, en: { label: 'Analyze', desc: 'Pierces & lowers DEF' } },
    patch: { es: { label: 'Parche Rápido', desc: 'Cura y protege' }, en: { label: 'Quick Patch', desc: 'Heals & shields' } },
    burst: { es: { label: 'Descarga', desc: 'Daño alto' }, en: { label: 'Surge', desc: 'Heavy damage' } },
  },
}

const PROFILES: Record<string, ClassCombatProfile> = {
  Aprendiz: {
    moveStyle: 'lunge',
    vfxByAction: { strike: 'slash', index: 'pierce', burst: 'arc' },
    actions: {
      strike: { es: { label: 'Print Debug', desc: 'Golpe directo' }, en: { label: 'Print Debug', desc: 'Direct hit' } },
      index: { es: { label: 'Leer Docs', desc: 'Penetra y baja DEF' }, en: { label: 'Read Docs', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Ctrl+Z', desc: 'Cura y protege' }, en: { label: 'Ctrl+Z', desc: 'Heals & shields' } },
      burst: { es: { label: 'Bucle Infinito', desc: 'Daño alto' }, en: { label: 'Infinite Loop', desc: 'Heavy damage' } },
    },
  },
  Mago: {
    moveStyle: 'cast',
    vfxByAction: { strike: 'arc', index: 'rune', burst: 'meteor' },
    actions: {
      strike: { es: { label: 'Rayo DOM', desc: 'Descarga directa' }, en: { label: 'DOM Bolt', desc: 'Direct blast' } },
      index: { es: { label: 'Inspección CSS', desc: 'Penetra y baja DEF' }, en: { label: 'CSS Inspect', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Rehidratar', desc: 'Cura y protege' }, en: { label: 'Rehydrate', desc: 'Heals & shields' } },
      burst: { es: { label: 'Tormenta Virtual', desc: 'Daño arcano alto' }, en: { label: 'Virtual Storm', desc: 'Heavy arcane damage' } },
    },
  },
  Guerrero: {
    moveStyle: 'slam',
    vfxByAction: { strike: 'slash', index: 'pierce', burst: 'cross-slash' },
    actions: {
      strike: { es: { label: 'Tajo Síncrono', desc: 'Impacto directo' }, en: { label: 'Sync Slash', desc: 'Direct impact' } },
      index: { es: { label: 'Rompe-Mutex', desc: 'Penetra y baja DEF' }, en: { label: 'Mutex Breaker', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Rollback', desc: 'Cura y protege' }, en: { label: 'Rollback', desc: 'Heals & shields' } },
      burst: { es: { label: 'Furia Kernel', desc: 'Daño brutal' }, en: { label: 'Kernel Fury', desc: 'Brutal damage' } },
    },
  },
  Alquimista: {
    moveStyle: 'cast',
    vfxByAction: { strike: 'flask', index: 'pierce', burst: 'vortex' },
    actions: {
      strike: { es: { label: 'Ácido Query', desc: 'Golpe corrosivo' }, en: { label: 'Query Acid', desc: 'Corrosive hit' } },
      index: { es: { label: 'Plan B-Tree', desc: 'Penetra y baja DEF' }, en: { label: 'B-Tree Plan', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Transmutar', desc: 'Cura y protege' }, en: { label: 'Transmute', desc: 'Heals & shields' } },
      burst: { es: { label: 'Fusión de Índices', desc: 'Explosión de datos' }, en: { label: 'Index Fusion', desc: 'Data explosion' } },
    },
  },
  Ingeniero: {
    moveStyle: 'dash',
    vfxByAction: { strike: 'arrow', index: 'pierce', burst: 'meteor' },
    actions: {
      strike: { es: { label: 'Pulso Cron', desc: 'Disparo preciso' }, en: { label: 'Cron Pulse', desc: 'Precise shot' } },
      index: { es: { label: 'Traza Pod', desc: 'Penetra y baja DEF' }, en: { label: 'Pod Trace', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Auto-Heal', desc: 'Cura y protege' }, en: { label: 'Auto-Heal', desc: 'Heals & shields' } },
      burst: { es: { label: 'Bombardeo CI/CD', desc: 'Daño masivo' }, en: { label: 'CI/CD Barrage', desc: 'Massive damage' } },
    },
  },
  'Paladín': {
    moveStyle: 'slam',
    vfxByAction: { strike: 'cross-slash', index: 'rune', burst: 'meteor' },
    actions: {
      strike: { es: { label: 'Hoja Full-Stack', desc: 'Golpe sagrado' }, en: { label: 'Full-Stack Blade', desc: 'Sacred strike' } },
      index: { es: { label: 'Auditoría E2E', desc: 'Penetra y baja DEF' }, en: { label: 'E2E Audit', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Escudo Contrato', desc: 'Cura y protege' }, en: { label: 'Contract Shield', desc: 'Heals & shields' } },
      burst: { es: { label: 'Juicio Monorepo', desc: 'Daño devastador' }, en: { label: 'Monorepo Judgment', desc: 'Devastating damage' } },
    },
  },
  'Caballero Arcano': {
    moveStyle: 'slam',
    vfxByAction: { strike: 'slash', index: 'pierce', burst: 'vortex' },
    actions: {
      strike: { es: { label: 'Estocada ACID', desc: 'Corte directo' }, en: { label: 'ACID Thrust', desc: 'Direct slash' } },
      index: { es: { label: 'Join Profundo', desc: 'Penetra y baja DEF' }, en: { label: 'Deep Join', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Snapshot', desc: 'Cura y protege' }, en: { label: 'Snapshot', desc: 'Heals & shields' } },
      burst: { es: { label: 'Colapso Hash', desc: 'Daño alto' }, en: { label: 'Hash Collapse', desc: 'Heavy damage' } },
    },
  },
  Ilusionista: {
    moveStyle: 'dash',
    vfxByAction: { strike: 'arc', index: 'flask', burst: 'vortex' },
    actions: {
      strike: { es: { label: 'Destello Canvas', desc: 'Golpe veloz' }, en: { label: 'Canvas Flash', desc: 'Swift strike' } },
      index: { es: { label: 'Filtro Espectral', desc: 'Penetra y baja DEF' }, en: { label: 'Spectral Filter', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Caché Espejo', desc: 'Cura y protege' }, en: { label: 'Mirror Cache', desc: 'Heals & shields' } },
      burst: { es: { label: 'Prisma Sensorial', desc: 'Daño ilusorio alto' }, en: { label: 'Sensory Prism', desc: 'Heavy illusion damage' } },
    },
  },
  Explorador: {
    moveStyle: 'dash',
    vfxByAction: { strike: 'arrow', index: 'pierce', burst: 'cross-slash' },
    actions: {
      strike: { es: { label: 'Flecha Edge', desc: 'Ataque relámpago' }, en: { label: 'Edge Arrow', desc: 'Lightning strike' } },
      index: { es: { label: 'Sonar Latencia', desc: 'Penetra y baja DEF' }, en: { label: 'Latency Sonar', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Hotfix Vivo', desc: 'Cura y protege' }, en: { label: 'Live Hotfix', desc: 'Heals & shields' } },
      burst: { es: { label: 'Lluvia Serverless', desc: 'Daño crítico alto' }, en: { label: 'Serverless Rain', desc: 'Heavy critical damage' } },
    },
  },
  Centinela: {
    moveStyle: 'lunge',
    vfxByAction: { strike: 'cross-slash', index: 'pierce', burst: 'arc' },
    actions: {
      strike: { es: { label: 'Lanza Firewall', desc: 'Golpe firme' }, en: { label: 'Firewall Lance', desc: 'Firm strike' } },
      index: { es: { label: 'Escáner Puertos', desc: 'Penetra y baja DEF' }, en: { label: 'Port Scanner', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Failover', desc: 'Cura y protege' }, en: { label: 'Failover', desc: 'Heals & shields' } },
      burst: { es: { label: 'Descarga Zero-Day', desc: 'Daño alto' }, en: { label: 'Zero-Day Blast', desc: 'Heavy damage' } },
    },
  },
  Artificiero: {
    moveStyle: 'cast',
    vfxByAction: { strike: 'flask', index: 'arc', burst: 'meteor' },
    actions: {
      strike: { es: { label: 'Chispa Kafka', desc: 'Pulso de eventos' }, en: { label: 'Kafka Spark', desc: 'Event pulse' } },
      index: { es: { label: 'Pipeline ETL', desc: 'Penetra y baja DEF' }, en: { label: 'ETL Pipeline', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Checkpoint', desc: 'Cura y protege' }, en: { label: 'Checkpoint', desc: 'Heals & shields' } },
      burst: { es: { label: 'Supernova Stream', desc: 'Daño masivo' }, en: { label: 'Stream Supernova', desc: 'Massive damage' } },
    },
  },
  Leyenda: {
    moveStyle: 'cast',
    vfxByAction: { strike: 'cross-slash', index: 'rune', burst: 'meteor' },
    actions: {
      strike: { es: { label: 'Corte Omnistack', desc: 'Golpe supremo' }, en: { label: 'Omnistack Slash', desc: 'Supreme strike' } },
      index: { es: { label: 'Visión Root', desc: 'Penetra y baja DEF' }, en: { label: 'Root Sight', desc: 'Pierces & lowers DEF' } },
      patch: { es: { label: 'Génesis Clean', desc: 'Cura y protege' }, en: { label: 'Clean Genesis', desc: 'Heals & shields' } },
      burst: { es: { label: 'Apocalipsis Prod', desc: 'Daño legendario' }, en: { label: 'Prod Apocalypse', desc: 'Legendary damage' } },
    },
  },
}

export function getClassCombatProfile(heroName: string): ClassCombatProfile {
  return PROFILES[heroName] ?? DEFAULT_PROFILE
}

export function getClassAction(heroName: string, action: ActionId, lang: Lang): { label: string; desc: string } {
  const profile = getClassCombatProfile(heroName)
  return profile.actions[action][lang]
}
