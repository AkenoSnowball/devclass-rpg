import { useSyncExternalStore } from 'react'
import { CLASSES } from '../data/classes'
import { BRANCHES } from '../data/skills'
import type { Branch } from '../types/rpg.types'
import { getClassEnding } from './streak'

export type Lang = 'es' | 'en'
const KEY = 'devclass_lang_v1'
const listeners = new Set<() => void>()

export function detectLang(): Lang {
  try {
    if (typeof location !== 'undefined') {
      const fromUrl = new URLSearchParams(location.search).get('lang')?.toLowerCase()
      if (fromUrl === 'en' || fromUrl === 'es') return fromUrl
    }
  } catch {}
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'es') return saved
  } catch {}
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es'
}

let currentLang: Lang = detectLang()
export const getLang = (): Lang => currentLang

export function setLang(next: Lang): void {
  if (next === currentLang) return
  currentLang = next
  try { localStorage.setItem(KEY, next) } catch {}
  listeners.forEach((fn) => fn())
}

export function useLang(): [Lang, (next: Lang) => void] {
  const lang = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, getLang, (): Lang => 'es')
  return [lang, setLang]
}

const CLASS_EN: Record<string, { name: string; motto: string; ending: string }> = {
  Aprendiz: {
    name: 'Apprentice',
    motto: 'Every legend begins with a Hello World.',
    ending: 'Even the vastest universe began with a quiet Hello World; your curiosity remains your greatest magic.',
  },
  Mago: {
    name: 'Mage',
    motto: 'Conjures interfaces out of thin air.',
    ending: 'Amidst a thousand lines of code, the true spell was always the calm with which you shaped the chaos.',
  },
  Guerrero: {
    name: 'Warrior',
    motto: 'Withstands any incoming request.',
    ending: 'You weathered every storm unbroken; remember that even the strongest armor deserves peaceful rest.',
  },
  Alquimista: {
    name: 'Alchemist',
    motto: 'Turns raw data into pure gold.',
    ending: 'You found quiet gold where others saw only noise; your insight turns complexity into clarity.',
  },
  Ingeniero: {
    name: 'Engineer',
    motto: 'If it happens twice, automate it.',
    ending: 'You automated the weight of the world to set time free; today the system breathes in rhythm with your craft.',
  },
  'Paladín': {
    name: 'Paladin',
    motto: 'Protects both sides of the API.',
    ending: 'You built bridges where borders stood; the harmony you guard between worlds reflects your own balance.',
  },
  'Caballero Arcano': {
    name: 'Arcane Knight',
    motto: 'Forges business logic and queries.',
    ending: 'You forged deep logic and timeless queries; within every hidden index beats the mark of your patience.',
  },
  Ilusionista: {
    name: 'Illusionist',
    motto: 'Makes invisible data shine.',
    ending: 'You made visible what no one else could see; your light turns cold numbers into stories that comfort.',
  },
  Explorador: {
    name: 'Explorer',
    motto: 'Designs and deploys solo.',
    ending: 'You walked uncharted paths without a map and still arrived; always trust your own true north.',
  },
  Centinela: {
    name: 'Sentinel',
    motto: 'Watches over production at night.',
    ending: 'You kept silent watch while others slept; your steadiness is the lighthouse keeping the horizon bright.',
  },
  Artificiero: {
    name: 'Artificer',
    motto: 'Moves data at full speed.',
    ending: 'You moved entire rivers of data without losing a spark; your calm rhythm masters every current.',
  },
  Leyenda: {
    name: 'Legend',
    motto: 'The entire stack obeys you.',
    ending: 'The entire stack falls silent at your step, yet your true greatness lies in creating with quiet grace.',
  },
}

const BRANCH_EN: Record<Branch, { name: string; stat: string }> = {
  front: { name: 'Frontend', stat: 'Charisma' },
  back: { name: 'Backend', stat: 'Strength' },
  data: { name: 'Data', stat: 'Intelligence' },
  ops: { name: 'DevOps', stat: 'Agility' },
}

const RARITY_MAP: Record<Lang, readonly string[]> = {
  es: ['Común', 'Rara', 'Épica', 'Mítica', 'Legendaria'],
  en: ['Common', 'Rare', 'Epic', 'Mythic', 'Legendary'],
}

export const tClassName = (name: string, lang: Lang): string => (lang === 'en' ? (CLASS_EN[name]?.name ?? name) : name)
export const tClassMotto = (name: string, lang: Lang): string => (lang === 'en' ? (CLASS_EN[name]?.motto ?? '') : (CLASSES.find((c) => c.name === name)?.motto ?? ''))
export const tClassEnding = (name: string, lang: Lang): string => (lang === 'en' ? (CLASS_EN[name]?.ending ?? `${name} reached the pinnacle of the arena.`) : getClassEnding(name))
export const tBranchName = (branch: Branch, lang: Lang): string => (lang === 'en' ? BRANCH_EN[branch].name : BRANCHES[branch].name)
export const tBranchStat = (branch: Branch, lang: Lang): string => (lang === 'en' ? BRANCH_EN[branch].stat : BRANCHES[branch].stat)
export const tRarity = (tier: number, lang: Lang): string => RARITY_MAP[lang][Math.min(4, Math.max(0, tier))]

export const UI = {
  es: {
    tagline: 'Marca tu stack (1 a 3 estrellas), invoca tu héroe y compite en la arena.',
    guide: 'Guía', guideAria: 'Abrir guía rápida', grimoire: 'Grimorio', summonHero: 'Invocar héroe', challengeDuel: 'Retar a duelo',
    createMine: 'Crea tu héroe', createMineToChallenge: 'Crea tu héroe para retarlo',
    findRival: 'Buscar rival', streak: 'Racha', arenaStreak: 'Racha Arena', best: 'Récord',
    titleBadge: 'Título: Campeón', download: 'Descargar', send: 'Enviar',
    copyLink: 'Copiar enlace', reset: 'Reiniciar', challengeRival: 'Retar al rival',
    endingUnlocked: 'FINAL DE CLASE DESBLOQUEADO', close: 'Cerrar', linkCopied: 'Enlace copiado',
    copyAddressFallback: 'Copia la dirección de la barra del navegador',
    imageError: 'No se pudo crear la imagen',
    titleUnlockedMsg: (hero: string) => `¡Título desbloqueado: Campeón ${hero} (racha 3)!`,
    shareText: (hero: string) => `Soy ${hero} en DevClass RPG`,
    lvlShort: 'Nv', starsAria: (s: number) => `${s} de 5 estrellas`, verifiedTitle: 'Verificado',
    testTier: (t: number) => `Probar ${t}★`, retryIn: (id: string, sec: number) => `${id}: reintenta en ${sec} s`,
    skillAria: (name: string, lvl: number) => `${name}: dominio ${lvl} de 3`,
    maxClassReached: 'Has llegado a la clase máxima. Sube tu dominio para ganar niveles.',
    nextEvolutions: 'Próximas evoluciones', missingPoints: (n: number) => `te faltan ${n} puntos`,
    raiseSkills: (skills: string) => `sube ${skills}`, grimoireTitle: 'Grimorio de Clases',
    discovered: (n: number, total: number) => `Descubiertas: ${n} de ${total}`,
    locked: 'Bloqueada', noRequirements: 'Sin requisitos', viewCard: 'Ver carta ↑',
    quizVerified: '✔ Verificado', quizFailed: 'No superado. Podrás reintentar en 30 s.',
    continueBtn: 'Continuar', arenaTitle: (turn: number) => `Arena PvE · Turno ${turn}`,
    overcharge: 'Sobrecarga', overchargeHint: 'Responde 1 pregunta: +50% daño si aciertas, golpe normal si fallas',
    exit: 'Salir', you: 'Tú', rivalAi: 'Rival IA', rivalShort: 'Rival',
    evaded: 'ESQUIVA', evadedLog: '(esquivado)', critLog: ' ¡CRÍTICO!',
    overchargeLog: ' ⚡SOBRECARGA',
    spellBtn: 'Conjuro',
    spellHint: 'Ordena los 3 tokens en 6s: +35% daño arcano directo y escudo',
    spellPrompt: 'Pulsa los 3 tokens en orden:',
    spellLog: ' ✨CONJURO', uses: 'usa',
    victory: '¡Victoria en el duelo!', defeat: 'Derrota en el duelo',
    draw: 'Empate técnico', rematch: 'Revancha',
    actions: {
      strike: { label: 'Ataque', desc: 'Golpe directo' },
      index: { label: 'Indexación', desc: 'Penetra y baja DEF' },
      patch: { label: 'Parche', desc: 'Cura y protege' },
      burst: { label: 'Ráfaga', desc: 'Daño alto' },
    },
  },
  en: {
    tagline: 'Rate your stack (1 to 3 stars), summon your hero, and battle in the arena.',
    guide: 'Guide', guideAria: 'Open quick guide', grimoire: 'Grimoire', summonHero: 'Summon hero', challengeDuel: 'Challenge duel',
    createMine: 'Create your hero', createMineToChallenge: 'Create your hero to duel',
    findRival: 'Find rival', streak: 'Streak', arenaStreak: 'Arena Streak', best: 'Best',
    titleBadge: 'Title: Champion', download: 'Download', send: 'Share',
    copyLink: 'Copy link', reset: 'Reset', challengeRival: 'Challenge rival',
    endingUnlocked: 'CLASS ENDING UNLOCKED', close: 'Close', linkCopied: 'Link copied',
    copyAddressFallback: 'Copy the URL from your browser address bar',
    imageError: 'Could not generate image',
    titleUnlockedMsg: (hero: string) => `Title unlocked: Champion ${hero} (3-win streak)!`,
    shareText: (hero: string) => `I am ${hero} in DevClass RPG`,
    lvlShort: 'Lv', starsAria: (s: number) => `${s} out of 5 stars`, verifiedTitle: 'Verified',
    testTier: (t: number) => `Test ${t}★`, retryIn: (id: string, sec: number) => `${id}: retry in ${sec}s`,
    skillAria: (name: string, lvl: number) => `${name}: mastery ${lvl} of 3`,
    maxClassReached: 'You reached the highest class. Level up your skills to gain more levels.',
    nextEvolutions: 'Next evolutions', missingPoints: (n: number) => `${n} points missing`,
    raiseSkills: (skills: string) => `level up ${skills}`, grimoireTitle: 'Class Grimoire',
    discovered: (n: number, total: number) => `Discovered: ${n} of ${total}`,
    locked: 'Locked', noRequirements: 'No requirements', viewCard: 'View card ↑',
    quizVerified: '✔ Verified', quizFailed: 'Not passed. You can retry in 30s.',
    continueBtn: 'Continue', arenaTitle: (turn: number) => `PvE Arena · Turn ${turn}`,
    overcharge: 'Overcharge', overchargeHint: 'Answer 1 question: +50% damage if right, normal strike if wrong',
    exit: 'Exit', you: 'You', rivalAi: 'AI Rival', rivalShort: 'Rival',
    evaded: 'EVADE', evadedLog: '(evaded)', critLog: ' CRITICAL!',
    overchargeLog: ' ⚡OVERCHARGE',
    spellBtn: 'Spell',
    spellHint: 'Tap the 3 code tokens in order within 6s: +35% arcane piercing damage & shield',
    spellPrompt: 'Tap the 3 tokens in order:',
    spellLog: ' ✨SPELL', uses: 'uses',
    victory: 'Duel Victory!', defeat: 'Duel Defeat',
    draw: 'Technical Draw', rematch: 'Rematch',
    actions: {
      strike: { label: 'Strike', desc: 'Direct hit' },
      index: { label: 'Indexing', desc: 'Pierces & lowers DEF' },
      patch: { label: 'Patch', desc: 'Heals & shields' },
      burst: { label: 'Burst', desc: 'Heavy damage' },
    },
  },
} as const
