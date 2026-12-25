export interface Question { id: string; skillId: string; tier: 2 | 3; prompt: string; code?: string; options: string[]; answerIndex: number }
type Row = [prompt: string, correct: string, wrong: [string, string, string], code?: string]
// Se escribe la correcta aparte; las opciones se barajan al mostrarse.
const bank = (skillId: string, tier: 2 | 3, rows: Row[]): Question[] =>
  rows.map(([prompt, ok, wrong, code], i) => ({ id: `${skillId}-${tier}-${i}`, skillId, tier, prompt, code, options: [ok, ...wrong], answerIndex: 0 }))

export const QUESTIONS: Question[] = [
  // === FRONTEND ===
  ...bank('HTML', 2, [
    ['¿Qué etiqueta representa el contenido principal único del documento?', '<main>', ['<section>', '<article>', '<div>']],
    ['¿Qué atributo hace obligatorio un campo de formulario antes de enviarlo?', 'required', ['validate', 'mandatory', 'checked']],
    ['¿Qué atributo ofrece texto alternativo accesible para una imagen?', 'alt', ['title', 'caption', 'aria-text']],
  ]),
  ...bank('HTML', 3, [
    ['¿Qué atributo de <script> ejecuta el archivo en paralelo y tras parsear el HTML en orden?', 'defer', ['async', 'module-sync', 'preload']],
    ['¿Qué elemento nativo crea un diálogo modal accesible con método showModal()?', '<dialog>', ['<modal>', '<popover>', '<details>']],
    ['¿Qué atributo indica que un enlace abre en otra pestaña evitando acceso a window.opener?', 'rel="noopener"', ['target="_blank"', 'rel="nofollow"', 'sandbox']],
  ]),
  ...bank('CSS', 2, [
    ['¿Qué propiedad activa un contenedor flexible en una dimensión?', 'display: flex', ['display: grid', 'float: left', 'position: flex']],
    ['¿Qué unidad relativa depende del tamaño de fuente del elemento raíz <html>?', 'rem', ['em', 'vh', 'ch']],
    ['¿Qué propiedad controla el espacio interior entre el contenido y el borde?', 'padding', ['margin', 'gap', 'outline']],
  ]),
  ...bank('CSS', 3, [
    ['¿Cuál tiene mayor especificidad de selector?', '#nav .item a', ['.nav .item a:hover', 'header nav ul li a', 'div#nav a']],
    ['¿Qué propiedad crea un nuevo contexto de apilamiento sin cambiar la opacidad ni posición?', 'isolation: isolate', ['z-index: 999', 'overflow: visible', 'contain: style']],
    ['¿Qué función permite definir un valor fluido entre un mínimo y un máximo?', 'clamp()', ['minmax()', 'calc()', 'fit-content()']],
  ]),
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
  ...bank('TypeScript', 2, [
    ['¿Qué tipo exige comprobar su tipo antes de operar sobre el valor?', 'unknown', ['any', 'never', 'object']],
    ['¿Qué utilidad hace opcionales todas las propiedades de un tipo T?', 'Partial<T>', ['Required<T>', 'Pick<T>', 'Readonly<T>']],
    ['¿Qué operador acota un tipo unión en tiempo de compilación y ejecución?', 'typeof / instanceof', ['as any', 'declare', 'keyof']],
  ]),
  ...bank('TypeScript', 3, [
    ['¿Qué tipo representa una rama inalcanzable en un switch exhaustivo?', 'never', ['void', 'unknown', 'undefined']],
    ['¿Qué utilidad extrae de T solo las propiedades indicadas en K?', 'Pick<T, K>', ['Omit<T, K>', 'Extract<T, K>', 'Record<T, K>']],
    ['¿Qué palabra permite capturar un tipo inferido dentro de una expresión condicional?', 'infer', ['extends', 'satisfies', 'typeof']],
  ]),
  ...bank('React', 2, [
    ['¿Qué hook conserva estado local entre renderizados de un componente funcional?', 'useState', ['useMemo', 'useRef', 'useCallback']],
    ['¿Para qué sirve la prop key al renderizar listas?', 'Identificar elementos estables entre renders', ['Aplicar estilos CSS automáticos', 'Evitar el Virtual DOM', 'Ordenar el array']],
    ['¿Cómo fluyen las props por defecto en React?', 'De padre a hijo', ['De hijo a padre', 'Bidireccional automático', 'Solo por Context']],
  ]),
  ...bank('React', 3, [
    ['¿Cuándo se ejecuta la función de limpieza de useEffect?', 'Antes de re-ejecutar el efecto y al desmontar', ['Solo al montar el componente', 'Antes del primer render', 'Únicamente si falla un render']],
    ['¿Qué hook permite actualizar estado sin bloquear renders urgentes de interfaz?', 'useTransition', ['useLayoutEffect', 'useImperativeHandle', 'useDebugValue']],
    ['¿Qué ocurre si llamas a setState con exactamente el mismo valor (Object.is)?', 'React omite el re-render del componente', ['Re-renderiza todo el árbol', 'Lanza un error en StrictMode', 'Resetea los efectos']],
  ]),
  ...bank('Vue', 2, [
    ['¿Qué directiva enlaza de forma bidireccional un input con una variable reactiva?', 'v-model', ['v-bind', 'v-on', 'v-html']],
    ['¿Qué función de Composition API crea una referencia reactiva para primitivos?', 'ref()', ['reactive()', 'computed()', 'watch()']],
    ['¿Qué directiva elimina o inserta el nodo del DOM según una condición?', 'v-if', ['v-show', 'v-once', 'v-cloak']],
  ]),
  ...bank('Vue', 3, [
    ['¿Qué diferencia principal tiene computed() frente a un método en el template?', 'Cachea su resultado según sus dependencias reactivas', ['Se ejecuta en cada tick del DOM', 'Permite mutar props directamente', 'No puede leer refs']],
    ['¿Qué utilidad ejecuta código justo después de que Vue actualice el DOM?', 'nextTick()', ['onMounted()', 'watchEffect()', 'shallowRef()']],
    ['¿Qué helper permite definir props tipadas en <script setup> sin importar nada?', 'defineProps', ['useProps', 'createProps', 'injectProps']],
  ]),
  ...bank('Angular', 2, [
    ['¿Qué decorador marca una clase como servicio inyectable?', '@Injectable()', ['@Component()', '@Directive()', '@Pipe()']],
    ['¿Qué sintaxis realiza property binding en una plantilla Angular?', '[propiedad]="valor"', ['(propiedad)="valor"', '{{propiedad}}', '*propiedad="valor"']],
    ['¿Qué interfaz implementa el método ngOnInit()?', 'OnInit', ['AfterViewInit', 'DoCheck', 'OnDestroy']],
  ]),
  ...bank('Angular', 3, [
    ['¿Qué estrategia de detección de cambios solo revisa el componente si cambian sus @Input o eventos?', 'OnPush', ['Default', 'Detached', 'ZoneLess']],
    ['¿Qué operador de RxJS cancela la suscripción interna anterior al emitir un nuevo valor?', 'switchMap', ['mergeMap', 'concatMap', 'tap']],
    ['¿Qué primitiva reactiva moderna introduce Angular para estado granular sin Zone.js?', 'Signals', ['BehaviorSubject', 'NgZone', 'EventEmitter']],
  ]),
  ...bank('Tailwind', 2, [
    ['¿Qué clase aplica padding horizontal de 1rem (16px) en escala estándar?', 'px-4', ['py-4', 'p-4', 'mx-4']],
    ['¿Qué prefijo aplica una utilidad solo a partir del breakpoint md?', 'md:', ['sm:', 'lg:', '@media:']],
    ['¿Qué clase activa Flexbox con elementos centrados verticalmente?', 'flex items-center', ['flex justify-center', 'grid place-items-end', 'block align-middle']],
  ]),
  ...bank('Tailwind', 3, [
    ['¿Qué función de Tailwind CSS v3/v4 permite usar valores arbitrarios fuera de la escala?', 'Corchetes como w-[340px]', ['Paréntesis como w-(340px)', 'Llaves como w-{340px}', 'Prefijo custom:']],
    ['¿Qué modificador estiliza un elemento según el estado hover de su contenedor padre?', 'group-hover:', ['peer-hover:', 'focus-within:', 'has-hover:']],
    ['¿Qué directiva en CSS v4 reemplaza las antiguas @tailwind base/components/utilities?', '@import "tailwindcss";', ['@use "tailwindcss";', '@include tailwind;', '@layer base;']],
  ]),

  // === BACKEND ===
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
  ...bank('Python', 2, [
    ['¿Qué estructura de datos es inmutable en Python?', 'tuple', ['list', 'dict', 'set']],
    ['¿Qué palabra clave define un generador que produce valores bajo demanda?', 'yield', ['return', 'async', 'lambda']],
    ['¿Qué método de diccionario devuelve None en lugar de KeyError si no existe la clave?', 'get()', ['pop()', 'items()', 'keys()']],
  ]),
  ...bank('Python', 3, [
    ['¿Qué imprime?', '[1, 2]', ['[1]', '[2]', 'Error'], 'def f(x, acc=[]):\n    acc.append(x)\n    return acc\nf(1)\nprint(f(2))'],
    ['¿Qué bloque garantiza liberar recursos aunque ocurra una excepción?', 'with (context manager)', ['lambda', 'pass', 'global']],
    ['¿Qué limita el GIL en CPython?', 'Ejecución simultánea de bytecode Python en múltiples hilos CPU', ['El tamaño máximo de listas', 'El uso de procesos con multiprocessing', 'Las operaciones de red async']],
  ]),
  ...bank('Node.js', 2, [
    ['¿Qué módulo nativo permite leer y escribir archivos del sistema?', 'fs', ['path', 'url', 'os']],

['¿Qué variable global contiene el directorio del archivo actual en CommonJS?', '__dirname', ['process.cwd()', '__filename', 'module.exports']],
['¿Qué archivo define dependencias y scripts de un proyecto Node.js?', 'package.json', ['tsconfig.json', 'node.lock', '.npmrc']],
]),
...bank('Node.js', 3, [
['¿Qué cola de microtareas tiene prioridad incluso antes que Promise.then en Node.js?', 'process.nextTick()', ['setImmediate()', 'setTimeout(..., 0)', 'queueMicrotask()']],
['¿Qué permite procesar archivos grandes sin cargarlos enteros en memoria?', 'Streams (Readable / Writable)', ['Buffer.allocUnsafe()', 'JSON.parse()', 'fs.readFileSync()']],
['¿Qué módulo nativo permite ejecutar CPU-bound tasks en hilos separados compartiendo memoria?', 'worker_threads', ['child_process.exec()', 'cluster', 'events']],
]),
...bank('PHP', 2, [
['¿Con qué operador se concatenan cadenas en PHP?', '.', ['+', '&', '::']],
['¿Qué herramienta gestiona dependencias y autoloading en PHP moderno?', 'Composer', ['Pear', 'Artisan', 'Pip']],
['¿Qué operador accede a constantes o métodos estáticos de una clase?', '::', ['->', '=>', '.']],
]),
...bank('PHP', 3, [
['¿Qué declaración activa validación estricta de tipos escalares por archivo?', 'declare(strict_types=1);', ['use strict;', 'ini_set("strict", 1);', 'type_strict(true);']],
['¿Qué interfaz permite recorrer un objeto con foreach de forma personalizada?', 'Iterator / IteratorAggregate', ['Serializable', 'Countable', 'ArrayAccess']],
['¿Qué operador asigna un valor por defecto solo si la variable es null o no existe?', '??', ['?:', '&&', '===']],
]),
...bank('C#', 2, [
['¿Qué palabra clave se usa para esperar una Task sin bloquear el hilo?', 'await', ['yield', 'lock', 'defer']],
['¿Qué biblioteca estándar permite consultar colecciones con sintaxis declarativa?', 'LINQ', ['Entity', 'NuGet', 'Roslyn']],
['¿Qué diferencia un struct de una class en C#?', 'struct es tipo por valor y class por referencia', ['struct soporta herencia múltiple', 'class no puede tener constructores', 'No existe diferencia en memoria']],
]),
...bank('C#', 3, [
['¿Qué tipo de C# 9+ ofrece igualdad por valor e inmutabilidad concisa para modelos?', 'record', ['tuple', 'interface', 'delegate']],
['¿Qué interfaz representa una secuencia asíncrona consumible con await foreach?', 'IAsyncEnumerable', ['IEnumerable', 'Task<List>', 'IObservable']],
['¿Qué palabra evita capturar el SynchronizationContext al esperar una Task en librerías?', 'ConfigureAwait(false)', ['Task.Yield()', 'SuppressFlow()', 'NoWait()']],
]),
...bank('Go', 2, [
['¿Con qué palabra clave se lanza una goroutine concurrente?', 'go', ['async', 'spawn', 'thread']],
['¿Qué primitiva comunica y sincroniza datos de forma segura entre goroutines?', 'channel (chan)', ['slice', 'map', 'struct']],
['¿Qué palabra programa una función para ejecutarse al salir de la función actual?', 'defer', ['finally', 'atexit', 'recover']],
]),
...bank('Go', 3, [
['¿Qué ocurre si envías datos a un channel sin buffer y no hay receptor listo?', 'La goroutine emisora se bloquea hasta que alguien lea', ['Se descarta el mensaje', 'Lanza un panic inmediato', 'Se crea un buffer automático']],
['¿Qué paquete estándar propaga cancelación y deadlines entre llamadas concurrentes?', 'context', ['sync', 'runtime', 'signal']],
['¿Cómo implementa un tipo una interfaz en Go?', 'Implícitamente al definir todos sus métodos', ['Con la palabra clave implements', 'Heredando de interface{}', 'Registrándolo en init()']],
]),
...bank('Spring Boot', 2, [
['¿Qué anotación combina @Configuration, @EnableAutoConfiguration y @ComponentScan?', '@SpringBootApplication', ['@RestController', '@Service', '@Bean']],
['¿Qué anotación expone una clase como controlador REST serializando respuestas a JSON?', '@RestController', ['@Controller', '@Repository', '@Component']],
['¿Qué archivo suele almacenar propiedades de configuración por defecto?', 'application.properties / application.yml', ['pom.xml', 'beans.xml', 'spring.lock']],
]),
...bank('Spring Boot', 3, [
['¿Cuál es la forma recomendada de inyectar dependencias obligatorias en Spring?', 'Por constructor', ['Con @Autowired en atributos privados', 'Con campos static', 'Con new dentro del servicio']],
['¿Qué anotación gestiona límites de transacción ACID en métodos de servicio?', '@Transactional', ['@Async', '@Scheduled', '@Cacheable']],
['¿Qué módulo expone endpoints de salud y métricas (/actuator/health)?', 'Spring Boot Actuator', ['Spring Security', 'Spring Batch', 'Spring Cloud Config']],
]),
// === DATOS ===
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
...bank('MySQL', 2, [
['¿Qué motor de almacenamiento por defecto en MySQL soporta transacciones y claves foráneas?', 'InnoDB', ['MyISAM', 'MEMORY', 'CSV']],
['¿Qué sentencia muestra el plan de ejecución de una consulta SELECT?', 'EXPLAIN', ['DESCRIBE TABLE', 'ANALYZE LOG', 'SHOW STATUS']],
['¿Qué atributo incrementa automáticamente una clave primaria entera?', 'AUTO_INCREMENT', ['SERIAL', 'IDENTITY', 'SEQUENCE']],
]),
...bank('MySQL', 3, [
['¿Por qué un índice compuesto (a, b) no se aprovecha si filtras solo por b?', 'Por la regla del prefijo más a la izquierda', ['Porque InnoDB solo indexa claves primarias', 'Porque b debe ser UNIQUE', 'Porque requiere FULLTEXT']],
['¿Qué nivel de aislamiento evita lecturas sucias y no repetibles por defecto en InnoDB?', 'REPEATABLE READ', ['READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE']],
['¿Qué ocurre con las operaciones DDL como ALTER TABLE en MySQL respecto a transacciones?', 'Provocan un commit implícito', ['Se revierten con ROLLBACK', 'Solo funcionan en MyISAM', 'Bloquean el servidor permanentemente']],
]),
...bank('PostgreSQL', 2, [
['¿Qué tipo de dato almacena JSON binario indexable con operadores @>?', 'JSONB', ['JSON', 'TEXT', 'BLOB']],
['¿Qué cláusula devuelve las filas afectadas tras un INSERT o UPDATE?', 'RETURNING', ['OUTPUT', 'YIELD', 'FETCH']],
['¿Qué comando actualiza estadísticas del planificador y recupera espacio muerto?', 'VACUUM ANALYZE', ['OPTIMIZE TABLE', 'FLUSH TABLES', 'REINDEX SYSTEM']],
]),
...bank('PostgreSQL', 3, [
['¿Qué tipo de índice es ideal para consultas de contención en columnas JSONB o arrays?', 'GIN', ['BTREE', 'HASH', 'BRIN']],
['¿Qué permite crear un índice en producción sin bloquear escrituras en la tabla?', 'CREATE INDEX CONCURRENTLY', ['CREATE INDEX ONLINE', 'CREATE INDEX PARALLEL', 'CREATE INDEX NOWAIT']],
['¿Qué cláusula implementa upsert atómico ante conflictos de clave única?', 'ON CONFLICT ... DO UPDATE', ['INSERT OR REPLACE', 'MERGE IF EXISTS', 'ON DUPLICATE KEY']],
]),
...bank('MongoDB', 2, [
['¿En qué formato binario almacena MongoDB los documentos internamente?', 'BSON', ['JSON5', 'YAML', 'Avro']],
['¿Qué método actualiza únicamente el primer documento que cumple el filtro?', 'updateOne()', ['updateMany()', 'replaceAll()', 'findAndModifyAll()']],
['¿Qué operador actualiza campos concretos sin sobrescribir todo el documento?', '$set', ['$push', '$match', '$project']],
]),
...bank('MongoDB', 3, [
['¿Qué etapa del Aggregation Pipeline filtra documentos antes de agruparlos?', '$match', ['$group', '$unwind', '$lookup']],
['¿Qué etapa descompone un array de un documento en un documento por cada elemento?', '$unwind', ['$split', '$facet', '$bucket']],
['¿Qué garantiza una consulta cubierta (Covered Query) en MongoDB?', 'Todos los campos filtrados y proyectados están en el índice', ['La colección no tiene índices', 'Usa transacciones multidocumento', 'Lee siempre desde nodos secundarios']],
]),
...bank('Redis', 2, [
['¿Qué comando asigna una clave con tiempo de expiración en segundos en una sola operación?', 'SETEX (o SET ... EX)', ['EXPIREAT', 'TTL', 'PERSIST']],
['¿Qué estructura de Redis mantiene elementos únicos ordenados por puntuación?', 'Sorted Set (ZSET)', ['List', 'Set', 'HyperLogLog']],
['¿Qué devuelve el comando TTL cuando una clave existe pero no tiene expiración?', '-1', ['-2', '0', 'null']],
]),
...bank('Redis', 3, [
['¿Qué comando se recomienda en producción en lugar de KEYS * para iterar claves sin bloquear?', 'SCAN', ['GETALL', 'DUMP', 'MONITOR']],
['¿Qué mecanismo garantiza que una clave se borre solo si pertenece al dueño del lock distribuido?', 'Script Lua atómico (EVAL)', ['GET seguido de DEL', 'MULTI sin WATCH', 'FLUSHDB']],
['¿Qué estructura probabilística estima cardinalidad de millones de elementos únicos usando ~12 KB?', 'HyperLogLog', ['Bitfield', 'Stream', 'Hash']],
]),
...bank('Firebase', 2, [
['¿Qué servicio de Firebase proporciona base de datos documental NoSQL en tiempo real?', 'Cloud Firestore', ['Firebase Hosting', 'Cloud Functions', 'Firebase Storage']],
['¿Dónde se definen los permisos de lectura y escritura por usuario en Firestore?', 'Security Rules', ['package.json', 'CORS policy', '.env']],
['¿Qué método de Firestore escucha cambios en tiempo real sobre una consulta?', 'onSnapshot()', ['getDocs()', 'fetchOnce()', 'watchQuery()']],
]),
...bank('Firebase', 3, [
['¿Qué operación atómica permite escribir hasta 500 documentos en Firestore como unidad?', 'WriteBatch (batch)', ['Promise.all(setDoc)', 'onSnapshot', 'runQuery']],
['¿Por qué Firestore exige índices compuestos para consultas con filtros de desigualdad en varios campos?', 'Para mantener latencia proporcional al resultado y no al tamaño total', ['Porque no soporta más de un where', 'Porque solo indexa claves primarias', 'Para cifrar los documentos']],
['¿Qué servicio ejecuta código backend en respuesta a eventos de Auth o Firestore?', 'Cloud Functions for Firebase', ['Firebase App Check', 'Remote Config', 'Dynamic Links']],
]),
// === DEVOPS ===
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
...bank('Linux', 2, [
['¿Qué comando cambia los permisos de lectura, escritura y ejecución de un archivo?', 'chmod', ['chown', 'chgrp', 'umask']],
['¿Qué símbolo redirige la salida estándar sobrescribiendo el archivo destino?', '>', ['>>', '|', '<']],
['¿Qué comando muestra los procesos activos y consumo de CPU/memoria en tiempo real?', 'top / htop', ['df -h', 'ls -la', 'uname -a']],
]),
...bank('Linux', 3, [
['¿Qué señal envía kill -9 PID que el proceso no puede capturar ni ignorar?', 'SIGKILL', ['SIGTERM', 'SIGINT', 'SIGHUP']],
['¿Qué comando muestra los puertos TCP/UDP en escucha y los procesos asociados?', 'ss -tulnp', ['free -m', 'du -sh', 'dmesg -T']],
['¿Qué representa el código de salida $? igual a 0 tras ejecutar un comando?', 'Ejecución exitosa sin errores', ['Error de permisos', 'Comando no encontrado', 'Proceso terminado por señal']],
]),
...bank('Docker', 2, [
['¿Qué diferencia una imagen de un contenedor en Docker?', 'La imagen es la plantilla inmutable y el contenedor su instancia en ejecución', ['El contenedor se sube a Docker Hub y la imagen no', 'Son exactamente lo mismo', 'La imagen solo existe en memoria RAM']],
['¿Qué archivo define las instrucciones para construir una imagen Docker?', 'Dockerfile', ['docker-compose.yml', '.dockerignore', 'Makefile']],
['¿Qué flag publica el puerto 8080 del host hacia el 80 del contenedor?', '-p 8080:80', ['-p 80:8080', '-v 8080:80', '-e 8080:80']],
]),
...bank('Docker', 3, [
['¿Qué técnica reduce el tamaño final de la imagen copiando solo los artefactos compilados?', 'Multi-stage builds', ['Docker-in-Docker', 'Privileged mode', 'Bind mounts']],
['¿Por qué conviene copiar package.json antes del resto del código en el Dockerfile?', 'Para aprovechar la caché de capas de instalación de dependencias', ['Para reducir el tamaño de node_modules', 'Porque COPY falla con carpetas enteras', 'Para ejecutar como root']],
['¿Qué instrucción define el ejecutable principal cuando el contenedor recibe argumentos CLI?', 'ENTRYPOINT', ['ARG', 'EXPOSE', 'WORKDIR']],
]),
...bank('CI/CD', 2, [
['¿Qué objetivo principal tiene Integración Continua (CI)?', 'Validar cada cambio con builds y tests automatizados frecuentes', ['Desplegar manualmente una vez al año', 'Eliminar el control de versiones', 'Sustituir las revisiones de código']],
['¿Qué diferencia Continuous Delivery de Continuous Deployment?', 'Delivery requiere aprobación manual antes de pasar a producción', ['Deployment no ejecuta tests', 'Delivery solo funciona en local', 'No hay diferencia']],
['¿Dónde se almacenan claves y tokens sensibles en un pipeline CI/CD?', 'En variables secretas cifradas del proveedor CI', ['En el repositorio dentro de README.md', 'En los logs de consola', 'En el código fuente']],
]),
...bank('CI/CD', 3, [
['¿Qué estrategia despliega la nueva versión junto a la antigua y conmuta el tráfico al instante?', 'Blue-Green Deployment', ['Recreate', 'Big Bang', 'Hotfix directo']],
['¿Qué estrategia libera cambios gradualmente a un pequeño porcentaje de usuarios primero?', 'Canary Release', ['Rolling Back', 'Shadow Copy', 'Trunk Freeze']],
['¿Qué práctica asegura que el mismo artefacto probado en staging sea el desplegado en producción?', 'Build once, deploy many (artefactos inmutables)', ['Recompilar desde cero en producción', 'Editar archivos vía SSH', 'Usar ramas separadas por entorno']],
]),
...bank('Cloud', 2, [
['¿Qué modelo cloud delega servidores y SO pero mantiene el control de tu aplicación y datos?', 'PaaS (Platform as a Service)', ['IaaS', 'SaaS', 'On-Premise']],
['¿Qué servicio distribuye contenido estático desde nodos cercanos al usuario final?', 'CDN (Content Delivery Network)', ['VPC', 'NAT Gateway', 'IAM']],
['¿Qué principio de seguridad otorga solo los permisos mínimos necesarios a cada servicio?', 'Principio de mínimo privilegio (IAM)', ['Acceso público por defecto', 'Seguridad por oscuridad', 'Compartir credenciales root']],
]),
...bank('Cloud', 3, [
['¿Qué caracteriza al escalado horizontal frente al vertical en la nube?', 'Añadir más instancias detrás de un balanceador en lugar de ampliar CPU/RAM de una sola', ['Aumentar el disco de una máquina', 'Apagar réplicas en horas pico', 'Migrar a un servidor físico']],
['¿Qué herramienta permite versionar y replicar infraestructura cloud de forma declarativa?', 'IaC (Terraform / OpenTofu / CloudFormation)', ['FTP', 'SSH manual', 'Consola web sin auditoría']],
['¿Qué métrica define el tiempo máximo tolerable de interrupción de un servicio tras un desastre?', 'RTO (Recovery Time Objective)', ['RPO', 'SLA', 'TTL']],
]),
...bank('Kubernetes', 2, [
['¿Cuál es la unidad mínima desplegable que agrupa uno o más contenedores compartiendo red?', 'Pod', ['Node', 'Cluster', 'Namespace']],
['¿Qué recurso mantiene un número deseado de réplicas de Pods y gestiona rolling updates?', 'Deployment', ['ConfigMap', 'Secret', 'Ingress']],
['¿Qué recurso expone un conjunto de Pods bajo una IP y DNS estables dentro del clúster?', 'Service', ['Volume', 'Job', 'DaemonSet']],
]),
...bank('Kubernetes', 3, [
['¿Qué sonda indica a Kubernetes que el Pod está listo para recibir tráfico del Service?', 'readinessProbe', ['livenessProbe', 'startupProbe', 'healthCheck']],
['¿Qué recurso ajusta automáticamente el número de réplicas de un Deployment según CPU o métricas?', 'HorizontalPodAutoscaler (HPA)', ['VerticalPodScaler', 'ReplicaSet', 'StatefulSet']],
['¿Qué recurso gestiona el enrutamiento HTTP/HTTPS externo hacia Services por host o ruta?', 'Ingress', ['NodePort', 'PersistentVolume', 'NetworkPolicy']],
]),
]
