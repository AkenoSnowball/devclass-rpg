export interface ClassSpell {
  heroName: string
  nameEs: string
  nameEn: string
  tokens: [string, string, string]
}

const SPELLS: Record<string, ClassSpell> = {
  Aprendiz: {
    heroName: 'Aprendiz',
    nameEs: 'Chispa Inicial',
    nameEn: 'Initial Spark',
    tokens: ['console.log(', '"Hello"', ')'],
  },
  Mago: {
    heroName: 'Mago',
    nameEs: 'Nova de Render',
    nameEn: 'Render Nova',
    tokens: ['render(', '<Arcane />', ')'],
  },
  Guerrero: {
    heroName: 'Guerrero',
    nameEs: 'Muralla HTTP',
    nameEn: 'HTTP Bastion',
    tokens: ['POST', '/bastion', '200'],
  },
  Alquimista: {
    heroName: 'Alquimista',
    nameEs: 'Transmutación SQL',
    nameEn: 'SQL Transmute',
    tokens: ['SELECT', 'gold', 'FROM ore'],
  },
  Ingeniero: {
    heroName: 'Ingeniero',
    nameEs: 'Pulso Automatizado',
    nameEn: 'Auto Pulse',
    tokens: ['run', 'pipeline', '--prod'],
  },
  'Paladín': {
    heroName: 'Paladín',
    nameEs: 'Sello Full-Stack',
    nameEn: 'Full-Stack Seal',
    tokens: ['await', 'sync(', 'api, ui)'],
  },
  'Caballero Arcano': {
    heroName: 'Caballero Arcano',
    nameEs: 'Filo Indexado',
    nameEn: 'Indexed Blade',
    tokens: ['CREATE', 'INDEX', 'ON core'],
  },
  Ilusionista: {
    heroName: 'Ilusionista',
    nameEs: 'Espejismo de Datos',
    nameEn: 'Data Mirage',
    tokens: ['chart(', 'stream', ').glow()'],
  },
  Explorador: {
    heroName: 'Explorador',
    nameEs: 'Despliegue Relámpago',
    nameEn: 'Flash Deploy',
    tokens: ['git push', 'origin', 'edge'],
  },
  Centinela: {
    heroName: 'Centinela',
    nameEs: 'Vigía Nocturno',
    nameEn: 'Night Watch',
    tokens: ['watch(', 'alerts', ').guard()'],
  },
  Artificiero: {
    heroName: 'Artificiero',
    nameEs: 'Torrente Binario',
    nameEn: 'Binary Torrent',
    tokens: ['pipe(', 'events', ').flush()'],
  },
  Leyenda: {
    heroName: 'Leyenda',
    nameEs: 'Decreto del Stack',
    nameEn: 'Stack Decree',
    tokens: ['sudo', 'master', '--all'],
  },
}

export function getClassSpell(heroName: string): ClassSpell {
  return SPELLS[heroName] ?? SPELLS.Aprendiz
}
