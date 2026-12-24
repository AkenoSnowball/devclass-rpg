export interface Question { id: string; skillId: string; tier: 2 | 3; prompt: string; code?: string; options: string[]; answerIndex: number }
type Row = [prompt: string, correct: string, wrong: [string, string, string], code?: string]
// Se escribe la correcta aparte; las opciones se barajan al mostrarse.
const bank = (skillId: string, tier: 2 | 3, rows: Row[]): Question[] =>
  rows.map(([prompt, ok, wrong, code], i) => ({ id: `${skillId}-${tier}-${i}`, skillId, tier, prompt, code, options: [ok, ...wrong], answerIndex: 0 }))
export const QUESTIONS: Question[] = [
  ...bank('JavaScript', 2, [
    ['¿Qué devuelve typeof null?', '"object"', ['"null"', '"undefined"', '"boolean"']],
    ['¿Qué método crea un array nuevo transformando cada elemento?', 'map', ['forEach', 'push', 'splice']],
    ['¿Qué operador compara sin convertir tipos?', '===', ['==', '=', '!=']],
  ]),
  ...bank('JavaScript', 3, [
    ['¿En qué orden se imprime?', 'A C B', ['A B C', 'B A C', 'C A B'], "console.log('A')\nsetTimeout(() => console.log('B'))\nconsole.log('C')"],
    ['¿Qué imprime?', '3 3 3', ['0 1 2', '1 2 3', '2 2 2'], 'for (var i = 0; i < 3; i++)\n  setTimeout(() => console.log(i))'],
    ['¿Qué imprime?', '2', ['1', 'undefined', 'Error'], 'const a = { n: 1 }\nconst b = a\nb.n = 2\nconsole.log(a.n)'],
  ]),
  ...bank('Java', 2, [
    ['¿Con qué se compara el contenido de dos String?', 'equals()', ['==', '=', 'compare()']],
    ['¿Qué palabra impide heredar de una clase?', 'final', ['static', 'private', 'abstract']],
    ['¿Qué colección no admite duplicados?', 'HashSet', ['ArrayList', 'LinkedList', 'Vector']],
  ]),
  ...bank('Java', 3, [
    ['¿Qué imprime?', 'false', ['true', 'null', 'No compila'], 'String a = new String("x");\nString b = new String("x");\nSystem.out.println(a == b);'],
    ['¿Qué imprime?', '3', ['3.5', '4', 'No compila'], 'System.out.println(7 / 2);'],
    ['¿Qué imprime?', 'B', ['A', 'AB', 'No compila'], 'class A { String f() { return "A"; } }\nclass B extends A { String f() { return "B"; } }\nA x = new B();\nSystem.out.println(x.f());'],
  ]),
  ...bank('SQL', 2, [
    ['¿Qué cláusula filtra grupos después de agrupar?', 'HAVING', ['WHERE', 'ORDER BY', 'DISTINCT']],
    ['¿Qué JOIN conserva todas las filas de la tabla izquierda?', 'LEFT JOIN', ['INNER JOIN', 'RIGHT JOIN', 'CROSS JOIN']],
    ['¿Cómo se buscan valores nulos?', 'IS NULL', ['= NULL', '== NULL', 'IN NULL']],
  ]),
  ...bank('SQL', 3, [
    ['La columna x tiene 1, NULL y 3. ¿Qué devuelve?', '2', ['3', '4', 'NULL'], 'SELECT COUNT(x) FROM t;'],
    ['La columna x tiene 2, NULL y 4. ¿Qué devuelve?', '3', ['2', '6', 'NULL'], 'SELECT AVG(x) FROM t;'],
    ['¿Qué ocurre con las filas repetidas al usar UNION?', 'Se eliminan', ['Se conservan', 'Da error', 'Se suman']],
  ]),
  ...bank('Git', 2, [
    ['¿Qué comando crea una rama y cambia a ella?', 'git switch -c', ['git branch -d', 'git merge', 'git stash']],
    ['¿Qué hace git fetch?', 'Descarga cambios sin integrarlos', ['Descarga y fusiona', 'Sube los commits', 'Borra ramas remotas']],
    ['¿Qué comando guarda cambios sin confirmar para después?', 'git stash', ['git reset', 'git tag', 'git clean']],
  ]),
  ...bank('Git', 3, [
    ['¿Cómo deshaces un commit ya publicado sin reescribir el historial?', 'git revert', ['git reset --hard', 'git rebase -i', 'git commit --amend']],
    ['¿Qué hace este comando?', 'Deshace el commit y deja los cambios preparados', ['Borra commit y cambios', 'Solo cambia el mensaje', 'Crea un commit inverso'], 'git reset --soft HEAD~1'],
    ['¿Qué comando aplica un commit concreto de otra rama?', 'git cherry-pick', ['git merge --squash', 'git bisect', 'git reflog']],
  ]),
]
