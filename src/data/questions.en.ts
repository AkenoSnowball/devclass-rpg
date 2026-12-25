import type { Question } from './questions'

type Row = [prompt: string, correct: string, wrong: [string, string, string], code?: string]
const bank = (skillId: string, tier: 2 | 3, rows: Row[]): Question[] =>
  rows.map(([prompt, ok, wrong, code], i) => ({
    id: `${skillId}-${tier}-${i}`,
    skillId,
    tier,
    prompt,
    code,
    options: [ok, ...wrong],
    answerIndex: 0,
  }))

export const QUESTIONS_EN: Question[] = [
  // === FRONTEND ===
  ...bank('HTML', 2, [
    ['Which tag represents the unique main content of a document?', '<main>', ['<section>', '<article>', '<div>']],
    ['Which attribute makes a form input mandatory before submission?', 'required', ['validate', 'mandatory', 'checked']],
    ['Which attribute provides accessible alternative text for an image?', 'alt', ['title', 'caption', 'aria-text']],
  ]),
  ...bank('HTML', 3, [
    ['Which <script> attribute fetches in parallel and executes in order after HTML parsing?', 'defer', ['async', 'module-sync', 'preload']],
    ['Which native element creates an accessible modal dialog with a showModal() method?', '<dialog>', ['<modal>', '<popover>', '<details>']],
    ['Which attribute prevents a newly opened tab from accessing window.opener?', 'rel="noopener"', ['target="_blank"', 'rel="nofollow"', 'sandbox']],
  ]),
  ...bank('CSS', 2, [
    ['Which property enables a one-dimensional flexible container?', 'display: flex', ['display: grid', 'float: left', 'position: flex']],
    ['Which relative unit depends on the font size of the root <html> element?', 'rem', ['em', 'vh', 'ch']],
    ['Which property controls the inner space between content and border?', 'padding', ['margin', 'gap', 'outline']],
  ]),
  ...bank('CSS', 3, [
    ['Which selector has the highest specificity?', '#nav .item a', ['.nav .item a:hover', 'header nav ul li a', 'div#nav a']],
    ['Which property creates a new stacking context without altering opacity or position?', 'isolation: isolate', ['z-index: 999', 'overflow: visible', 'contain: style']],
    ['Which CSS function clamps a fluid value between a minimum and a maximum?', 'clamp()', ['minmax()', 'calc()', 'fit-content()']],
  ]),
  ...bank('JavaScript', 2, [
    ['What does typeof null return?', '"object"', ['"null"', '"undefined"', '"boolean"']],
    ['Which array method creates a new array by transforming every element?', 'map', ['forEach', 'push', 'splice']],
    ['Which operator compares values without type coercion?', '===', ['==', '=', '!=']],
  ]),
  ...bank('JavaScript', 3, [
    ['In what order does this log?', 'A C B', ['A B C', 'B A C', 'C A B'], "console.log('A')\nsetTimeout(() => console.log('B'))\nconsole.log('C')"],
    ['What does this print?', '3 3 3', ['0 1 2', '1 2 3', '2 2 2'], 'for (var i = 0; i < 3; i++)\n  setTimeout(() => console.log(i))'],
    ['What does this print?', '2', ['1', 'undefined', 'Error'], 'const a = { n: 1 }\nconst b = a\nb.n = 2\nconsole.log(a.n)'],
  ]),
  ...bank('TypeScript', 2, [
    ['Which type requires narrowing or type checks before operating on its value?', 'unknown', ['any', 'never', 'object']],
    ['Which utility type makes all properties of T optional?', 'Partial<T>', ['Required<T>', 'Pick<T>', 'Readonly<T>']],
    ['Which operators narrow a union type at compile time and runtime?', 'typeof / instanceof', ['as any', 'declare', 'keyof']],
  ]),
  ...bank('TypeScript', 3, [
    ['Which type represents an unreachable branch in an exhaustive switch?', 'never', ['void', 'unknown', 'undefined']],
    ['Which utility type extracts from T only the keys specified in K?', 'Pick<T, K>', ['Omit<T, K>', 'Extract<T, K>', 'Record<T, K>']],
    ['Which keyword captures an inferred type inside a conditional type expression?', 'infer', ['extends', 'satisfies', 'typeof']],
  ]),
  ...bank('React', 2, [
    ['Which hook preserves local state across renders of a function component?', 'useState', ['useMemo', 'useRef', 'useCallback']],
    ['What is the purpose of the key prop when rendering lists?', 'Identify stable items across renders', ['Apply automatic CSS styles', 'Bypass the Virtual DOM', 'Sort the array']],
    ['How do props flow by default in React?', 'From parent to child', ['From child to parent', 'Two-way automatically', 'Only via Context']],
  ]),
  ...bank('React', 3, [
    ['When does the cleanup function of useEffect run?', 'Before re-running the effect and on unmount', ['Only on component mount', 'Before the first render', 'Only if a render throws']],
    ['Which hook marks state updates as non-urgent so UI interactions stay responsive?', 'useTransition', ['useLayoutEffect', 'useImperativeHandle', 'useDebugValue']],
    ['What happens when you call setState with the exact same value (Object.is)?', 'React bails out of re-rendering the component', ['It re-renders the entire tree', 'It throws in StrictMode', 'It resets all effects']],
  ]),
  ...bank('Vue', 2, [
    ['Which directive creates two-way binding between an input and reactive state?', 'v-model', ['v-bind', 'v-on', 'v-html']],
    ['Which Composition API function creates a reactive reference for primitives?', 'ref()', ['reactive()', 'computed()', 'watch()']],
    ['Which directive conditionally inserts or removes an element from the DOM?', 'v-if', ['v-show', 'v-once', 'v-cloak']],
  ]),
  ...bank('Vue', 3, [
    ['What is the main advantage of computed() over calling a method in a template?', 'It caches its value based on reactive dependencies', ['It runs on every DOM tick', 'It mutates props directly', 'It cannot read refs']],
    ['Which utility runs a callback right after Vue flushes DOM updates?', 'nextTick()', ['onMounted()', 'watchEffect()', 'shallowRef()']],
    ['Which compiler macro declares typed props in <script setup> without imports?', 'defineProps', ['useProps', 'createProps', 'injectProps']],
  ]),
  ...bank('Angular', 2, [
    ['Which decorator marks a class as an injectable service?', '@Injectable()', ['@Component()', '@Directive()', '@Pipe()']],
    ['Which template syntax performs property binding in Angular?', '[property]="value"', ['(property)="value"', '{{property}}', '*property="value"']],
    ['Which lifecycle interface defines the ngOnInit() method?', 'OnInit', ['AfterViewInit', 'DoCheck', 'OnDestroy']],
  ]),
  ...bank('Angular', 3, [
    ['Which change detection strategy only checks a component when @Input refs or events change?', 'OnPush', ['Default', 'Detached', 'ZoneLess']],
    ['Which RxJS operator cancels the previous inner subscription when a new value arrives?', 'switchMap', ['mergeMap', 'concatMap', 'tap']],
    ['Which modern reactive primitive does Angular use for fine-grained state without Zone.js?', 'Signals', ['BehaviorSubject', 'NgZone', 'EventEmitter']],
  ]),
  ...bank('Tailwind', 2, [
    ['Which utility class applies 1rem (16px) horizontal padding on the default scale?', 'px-4', ['py-4', 'p-4', 'mx-4']],
    ['Which prefix applies a utility only at the md breakpoint and above?', 'md:', ['sm:', 'lg:', '@media:']],
    ['Which classes enable Flexbox with items vertically centered?', 'flex items-center', ['flex justify-center', 'grid place-items-end', 'block align-middle']],
  ]),
  ...bank('Tailwind', 3, [
    ['How do you use arbitrary values outside the default scale in Tailwind CSS?', 'Square brackets like w-[340px]', ['Parentheses like w-(340px)', 'Braces like w-{340px}', 'Prefix custom:']],
    ['Which modifier styles an element based on the hover state of a parent container?', 'group-hover:', ['peer-hover:', 'focus-within:', 'has-hover:']],
    ['Which CSS directive in v4 replaces @tailwind base/components/utilities?', '@import "tailwindcss";', ['@use "tailwindcss";', '@include tailwind;', '@layer base;']],
  ]),
  // === BACKEND ===
  ...bank('Java', 2, [
    ['How do you compare the text content of two String objects in Java?', 'equals()', ['==', '=', 'compare()']],
    ['Which keyword prevents a class from being subclassed?', 'final', ['static', 'private', 'abstract']],
    ['Which collection does not allow duplicate elements?', 'HashSet', ['ArrayList', 'LinkedList', 'Vector']],
  ]),
  ...bank('Java', 3, [
    ['What does this print?', 'false', ['true', 'null', 'Does not compile'], 'String a = new String("x");\nString b = new String("x");\nSystem.out.println(a == b);'],
    ['What does this print?', '3', ['3.5', '4', 'Does not compile'], 'System.out.println(7 / 2);'],
    ['What does this print?', 'B', ['A', 'AB', 'Does not compile'], 'class A { String f() { return "A"; } }\nclass B extends A { String f() { return "B"; } }\nA x = new B();\nSystem.out.println(x.f());'],
  ]),
  ...bank('Python', 2, [
    ['Which built-in data structure is immutable in Python?', 'tuple', ['list', 'dict', 'set']],
    ['Which keyword defines a generator that yields values lazily?', 'yield', ['return', 'async', 'lambda']],
    ['Which dict method returns None instead of raising KeyError when a key is missing?', 'get()', ['pop()', 'items()', 'keys()']],
  ]),
  ...bank('Python', 3, [
    ['What does this print?', '[1, 2]', ['[1]', '[2]', 'Error'], 'def f(x, acc=[]):\n    acc.append(x)\n    return acc\nf(1)\nprint(f(2))'],
    ['Which statement guarantees resource cleanup even if an exception occurs?', 'with (context manager)', ['lambda', 'pass', 'global']],
    ['What does the GIL restrict in CPython?', 'Simultaneous execution of Python bytecode across multiple CPU threads', ['Maximum list size', 'Multi-process execution via multiprocessing', 'Async network I/O']],
  ]),
  ...bank('Node.js', 2, [
    ['Which built-in module reads and writes files on the filesystem?', 'fs', ['path', 'url', 'os']],
    ['Which global variable holds the directory path of the current module in CommonJS?', '__dirname', ['process.cwd()', '__filename', 'module.exports']],
    ['Which file defines dependencies and scripts in a Node.js project?', 'package.json', ['tsconfig.json', 'node.lock', '.npmrc']],
  ]),
  ...bank('Node.js', 3, [
    ['Which microtask queue runs even before Promise.then callbacks in Node.js?', 'process.nextTick()', ['setImmediate()', 'setTimeout(..., 0)', 'queueMicrotask()']],
    ['What lets you process large files without loading them entirely into memory?', 'Streams (Readable / Writable)', ['Buffer.allocUnsafe()', 'JSON.parse()', 'fs.readFileSync()']],
    ['Which built-in module runs CPU-intensive tasks on separate threads with shared memory?', 'worker_threads', ['child_process.exec()', 'cluster', 'events']],
  ]),
  ...bank('PHP', 2, [
    ['Which operator concatenates strings in PHP?', '.', ['+', '&', '::']],
    ['Which tool manages dependencies and autoloading in modern PHP?', 'Composer', ['Pear', 'Artisan', 'Pip']],
    ['Which operator accesses static methods or constants on a class?', '::', ['->', '=>', '.']],
  ]),
  ...bank('PHP', 3, [
    ['Which declaration enables strict scalar type checking per file?', 'declare(strict_types=1);', ['use strict;', 'ini_set("strict", 1);', 'type_strict(true);']],
    ['Which interface lets an object be traversed in a custom foreach loop?', 'Iterator / IteratorAggregate', ['Serializable', 'Countable', 'ArrayAccess']],
    ['Which operator returns a fallback value only when the left operand is null or unset?', '??', ['?:', '&&', '===']],
  ]),
  ...bank('C#', 2, [
    ['Which keyword asynchronously awaits a Task without blocking the thread?', 'await', ['yield', 'lock', 'defer']],
    ['Which standard library enables declarative queries over collections?', 'LINQ', ['Entity', 'NuGet', 'Roslyn']],
    ['What is the key difference between a struct and a class in C#?', 'struct is a value type while class is a reference type', ['struct supports multiple inheritance', 'class cannot have constructors', 'There is no memory difference']],
  ]),
  ...bank('C#', 3, [
    ['Which C# 9+ type provides value-based equality and concise immutability for data models?', 'record', ['tuple', 'interface', 'delegate']],
    ['Which interface represents an asynchronous stream consumed via await foreach?', 'IAsyncEnumerable', ['IEnumerable', 'Task<List>', 'IObservable']],
    ['Which method avoids capturing the SynchronizationContext when awaiting a Task in libraries?', 'ConfigureAwait(false)', ['Task.Yield()', 'SuppressFlow()', 'NoWait()']],
  ]),
  ...bank('Go', 2, [
    ['Which keyword launches a concurrent goroutine?', 'go', ['async', 'spawn', 'thread']],
    ['Which primitive safely communicates and synchronizes values between goroutines?', 'channel (chan)', ['slice', 'map', 'struct']],
    ['Which keyword schedules a function call to run when the surrounding function returns?', 'defer', ['finally', 'atexit', 'recover']],
  ]),
  ...bank('Go', 3, [
    ['What happens when sending to an unbuffered channel with no receiver ready?', 'The sender goroutine blocks until a receiver reads', ['The message is dropped', 'It immediately panics', 'An automatic buffer is allocated']],
    ['Which standard package propagates cancellation and deadlines across concurrent calls?', 'context', ['sync', 'runtime', 'signal']],
    ['How does a type implement an interface in Go?', 'Implicitly by implementing all of its methods', ['With the implements keyword', 'By embedding interface{}', 'By registering it in init()']],
  ]),
  ...bank('Spring Boot', 2, [
    ['Which annotation combines @Configuration, @EnableAutoConfiguration, and @ComponentScan?', '@SpringBootApplication', ['@RestController', '@Service', '@Bean']],
    ['Which annotation exposes a class as a REST controller serializing responses to JSON?', '@RestController', ['@Controller', '@Repository', '@Component']],
    ['Which file typically holds default application configuration properties?', 'application.properties / application.yml', ['pom.xml', 'beans.xml', 'spring.lock']],
  ]),
  ...bank('Spring Boot', 3, [
    ['What is the recommended way to inject mandatory dependencies in Spring?', 'Constructor injection', ['@Autowired on private fields', 'Static fields', 'Calling new inside services']],
    ['Which annotation manages ACID transaction boundaries on service methods?', '@Transactional', ['@Async', '@Scheduled', '@Cacheable']],
    ['Which module exposes health and metrics endpoints such as /actuator/health?', 'Spring Boot Actuator', ['Spring Security', 'Spring Batch', 'Spring Cloud Config']],
  ]),
  // === DATA ===
  ...bank('SQL', 2, [
    ['Which clause filters grouped rows after GROUP BY?', 'HAVING', ['WHERE', 'ORDER BY', 'DISTINCT']],
    ['Which JOIN keeps all rows from the left table even without matches?', 'LEFT JOIN', ['INNER JOIN', 'RIGHT JOIN', 'CROSS JOIN']],
    ['How do you test for NULL values in SQL?', 'IS NULL', ['= NULL', '== NULL', 'IN NULL']],
  ]),
  ...bank('SQL', 3, [
    ['Column x contains 1, NULL, and 3. What does this return?', '2', ['3', '4', 'NULL'], 'SELECT COUNT(x) FROM t;'],
    ['Column x contains 2, NULL, and 4. What does this return?', '3', ['2', '6', 'NULL'], 'SELECT AVG(x) FROM t;'],
    ['What happens to duplicate rows when using UNION?', 'They are removed', ['They are preserved', 'It throws an error', 'They are summed']],
  ]),
  ...bank('MySQL', 2, [
    ['Which default MySQL storage engine supports ACID transactions and foreign keys?', 'InnoDB', ['MyISAM', 'MEMORY', 'CSV']],
    ['Which statement displays the query execution plan for a SELECT?', 'EXPLAIN', ['DESCRIBE TABLE', 'ANALYZE LOG', 'SHOW STATUS']],
    ['Which attribute automatically increments an integer primary key?', 'AUTO_INCREMENT', ['SERIAL', 'IDENTITY', 'SEQUENCE']],
  ]),
  ...bank('MySQL', 3, [
    ['Why is a composite index (a, b) not used when filtering only by b?', 'Because of the leftmost prefix rule', ['Because InnoDB only indexes primary keys', 'Because b must be UNIQUE', 'Because it requires FULLTEXT']],
    ['Which isolation level prevents dirty and non-repeatable reads by default in InnoDB?', 'REPEATABLE READ', ['READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE']],
    ['How do DDL statements like ALTER TABLE behave inside a MySQL transaction?', 'They cause an implicit commit', ['They roll back with ROLLBACK', 'They only work on MyISAM', 'They lock the server permanently']],
  ]),
  ...bank('PostgreSQL', 2, [
    ['Which data type stores binary JSON indexable with @> containment operators?', 'JSONB', ['JSON', 'TEXT', 'BLOB']],
    ['Which clause returns affected rows right after an INSERT or UPDATE?', 'RETURNING', ['OUTPUT', 'YIELD', 'FETCH']],
    ['Which command updates planner statistics and reclaims dead tuple space?', 'VACUUM ANALYZE', ['OPTIMIZE TABLE', 'FLUSH TABLES', 'REINDEX SYSTEM']],
  ]),
  ...bank('PostgreSQL', 3, [
    ['Which index type is ideal for containment queries on JSONB columns or arrays?', 'GIN', ['BTREE', 'HASH', 'BRIN']],
    ['Which command builds an index in production without blocking writes on the table?', 'CREATE INDEX CONCURRENTLY', ['CREATE INDEX ONLINE', 'CREATE INDEX PARALLEL', 'CREATE INDEX NOWAIT']],
    ['Which clause performs an atomic upsert when a unique constraint conflicts?', 'ON CONFLICT ... DO UPDATE', ['INSERT OR REPLACE', 'MERGE IF EXISTS', 'ON DUPLICATE KEY']],
  ]),
  ...bank('MongoDB', 2, [
    ['In what binary format does MongoDB store documents internally?', 'BSON', ['JSON5', 'YAML', 'Avro']],
    ['Which method updates only the first document matching a filter?', 'updateOne()', ['updateMany()', 'replaceAll()', 'findAndModifyAll()']],
    ['Which operator updates specific fields without overwriting the entire document?', '$set', ['$push', '$match', '$project']],
  ]),
  ...bank('MongoDB', 3, [
    ['Which Aggregation Pipeline stage filters documents before grouping?', '$match', ['$group', '$unwind', '$lookup']],
    ['Which stage deconstructs an array field into one output document per element?', '$unwind', ['$split', '$facet', '$bucket']],
    ['What defines a Covered Query in MongoDB?', 'All queried and projected fields are satisfied directly from the index', ['The collection has no indexes', 'It uses multi-document transactions', 'It always reads from secondaries']],
  ]),
  ...bank('Redis', 2, [
    ['Which command sets a key with a TTL expiration in seconds atomically?', 'SETEX (or SET ... EX)', ['EXPIREAT', 'TTL', 'PERSIST']],
    ['Which Redis data structure keeps unique members ordered by a score?', 'Sorted Set (ZSET)', ['List', 'Set', 'HyperLogLog']],
    ['What does TTL return when a key exists without an expiration?', '-1', ['-2', '0', 'null']],
  ]),
  ...bank('Redis', 3, [
    ['Which command is recommended in production instead of KEYS * to iterate keys without blocking?', 'SCAN', ['GETALL', 'DUMP', 'MONITOR']],
    ['What ensures a distributed lock key is deleted only if owned by the caller?', 'An atomic Lua script (EVAL)', ['GET followed by DEL', 'MULTI without WATCH', 'FLUSHDB']],
    ['Which probabilistic structure estimates cardinality of millions of items using ~12 KB?', 'HyperLogLog', ['Bitfield', 'Stream', 'Hash']],
  ]),
  ...bank('Firebase', 2, [
    ['Which Firebase service provides a real-time NoSQL document database?', 'Cloud Firestore', ['Firebase Hosting', 'Cloud Functions', 'Firebase Storage']],
    ['Where are per-user read and write permissions defined for Firestore?', 'Security Rules', ['package.json', 'CORS policy', '.env']],
    ['Which Firestore method listens to real-time updates on a query?', 'onSnapshot()', ['getDocs()', 'fetchOnce()', 'watchQuery()']],
  ]),
  ...bank('Firebase', 3, [
    ['Which atomic operation writes up to 500 documents in Firestore as a single unit?', 'WriteBatch (batch)', ['Promise.all(setDoc)', 'onSnapshot', 'runQuery']],
    ['Why does Firestore require composite indexes for range filters across multiple fields?', 'To keep query latency proportional to result size rather than dataset size', ['Because it supports only one where clause', 'Because it only indexes primary keys', 'To encrypt documents']],
    ['Which service runs backend code in response to Auth or Firestore events?', 'Cloud Functions for Firebase', ['Firebase App Check', 'Remote Config', 'Dynamic Links']],
  ]),
  // === DEVOPS ===
  ...bank('Git', 2, [
    ['Which command creates a new branch and switches to it?', 'git switch -c', ['git branch -d', 'git merge', 'git stash']],
    ['What does git fetch do?', 'Downloads remote changes without merging them', ['Downloads and merges', 'Pushes local commits', 'Deletes remote branches']],
    ['Which command temporarily shelves uncommitted changes for later?', 'git stash', ['git reset', 'git tag', 'git clean']],
  ]),
  ...bank('Git', 3, [
    ['How do you undo an already published commit without rewriting history?', 'git revert', ['git reset --hard', 'git rebase -i', 'git commit --amend']],
    ['What does this command do?', 'Undoes the commit while keeping changes staged', ['Deletes commit and changes', 'Only edits the commit message', 'Creates a reverse commit'], 'git reset --soft HEAD~1'],
    ['Which command applies a specific commit from another branch?', 'git cherry-pick', ['git merge --squash', 'git bisect', 'git reflog']],
  ]),
  ...bank('Linux', 2, [
    ['Which command modifies read, write, and execute permissions on a file?', 'chmod', ['chown', 'chgrp', 'umask']],
    ['Which operator redirects standard output while overwriting the target file?', '>', ['>>', '|', '<']],
    ['Which command displays active processes and real-time CPU/memory usage?', 'top / htop', ['df -h', 'ls -la', 'uname -a']],
  ]),
  ...bank('Linux', 3, [
    ['Which signal does kill -9 PID send that a process cannot catch or ignore?', 'SIGKILL', ['SIGTERM', 'SIGINT', 'SIGHUP']],
    ['Which command lists listening TCP/UDP ports along with their owning processes?', 'ss -tulnp', ['free -m', 'du -sh', 'dmesg -T']],
    ['What does an exit status $? of 0 indicate after running a command?', 'Successful execution with no errors', ['Permission denied', 'Command not found', 'Terminated by signal']],
  ]),
  ...bank('Docker', 2, [
    ['What is the difference between a Docker image and a container?', 'An image is an immutable template and a container is a running instance', ['Containers are pushed to Docker Hub while images are not', 'They are identical', 'Images exist only in RAM']],
    ['Which file defines the instructions to build a Docker image?', 'Dockerfile', ['docker-compose.yml', '.dockerignore', 'Makefile']],
    ['Which flag publishes host port 8080 to container port 80?', '-p 8080:80', ['-p 80:8080', '-v 8080:80', '-e 8080:80']],
  ]),
  ...bank('Docker', 3, [
    ['Which technique shrinks final image size by copying only compiled artifacts?', 'Multi-stage builds', ['Docker-in-Docker', 'Privileged mode', 'Bind mounts']],
    ['Why should package.json be copied before the rest of the source code in a Dockerfile?', 'To leverage Docker layer caching for dependency installation', ['To shrink node_modules', 'Because COPY fails on folders', 'To run as root']],
    ['Which instruction defines the main executable when passing CLI arguments to a container?', 'ENTRYPOINT', ['ARG', 'EXPOSE', 'WORKDIR']],
  ]),
  ...bank('CI/CD', 2, [
    ['What is the primary goal of Continuous Integration (CI)?', 'Validate every change with frequent automated builds and tests', ['Deploy manually once a year', 'Remove version control', 'Replace code reviews']],
    ['How does Continuous Delivery differ from Continuous Deployment?', 'Delivery requires manual approval before releasing to production', ['Deployment skips tests', 'Delivery only runs locally', 'There is no difference']],
    ['Where should API keys and sensitive tokens be stored in a CI/CD pipeline?', 'In encrypted secret variables of the CI provider', ['Inside README.md in the repo', 'Printed in console logs', 'Hardcoded in source files']],
  ]),
  ...bank('CI/CD', 3, [
    ['Which deployment strategy runs the new version alongside the old and switches traffic instantly?', 'Blue-Green Deployment', ['Recreate', 'Big Bang', 'Direct hotfix']],
    ['Which strategy gradually rolls out changes to a small percentage of users first?', 'Canary Release', ['Rolling Back', 'Shadow Copy', 'Trunk Freeze']],
    ['Which practice ensures the exact artifact tested in staging is deployed to production?', 'Build once, deploy many (immutable artifacts)', ['Rebuilding from scratch in production', 'Editing files over SSH', 'Maintaining separate branches per environment']],
  ]),
  ...bank('Cloud', 2, [
    ['Which cloud model manages servers and OS while you control your app and data?', 'PaaS (Platform as a Service)', ['IaaS', 'SaaS', 'On-Premise']],
    ['Which service caches static assets at edge locations close to end users?', 'CDN (Content Delivery Network)', ['VPC', 'NAT Gateway', 'IAM']],
    ['Which security principle grants each service only the minimum permissions needed?', 'Principle of least privilege (IAM)', ['Public access by default', 'Security through obscurity', 'Sharing root credentials']],
  ]),
  ...bank('Cloud', 3, [
    ['What distinguishes horizontal scaling from vertical scaling in the cloud?', 'Adding more instances behind a load balancer instead of upgrading one machine', ['Increasing disk size on a single VM', 'Shutting down replicas during peak load', 'Migrating to bare metal']],
    ['Which practice versions and provisions cloud infrastructure declaratively?', 'IaC (Terraform / OpenTofu / CloudFormation)', ['FTP', 'Manual SSH scripts', 'Unaudited web console clicks']],
    ['Which metric defines the maximum tolerable downtime of a service after a disaster?', 'RTO (Recovery Time Objective)', ['RPO', 'SLA', 'TTL']],
  ]),
  ...bank('Kubernetes', 2, [
    ['What is the smallest deployable unit that groups one or more containers sharing network?', 'Pod', ['Node', 'Cluster', 'Namespace']],
    ['Which resource maintains a desired number of Pod replicas and manages rolling updates?', 'Deployment', ['ConfigMap', 'Secret', 'Ingress']],
    ['Which resource exposes a set of Pods under a stable cluster IP and DNS name?', 'Service', ['Volume', 'Job', 'DaemonSet']],
  ]),
  ...bank('Kubernetes', 3, [
    ['Which probe tells Kubernetes that a Pod is ready to accept traffic from a Service?', 'readinessProbe', ['livenessProbe', 'startupProbe', 'healthCheck']],
    ['Which resource automatically scales Deployment replicas based on CPU or custom metrics?', 'HorizontalPodAutoscaler (HPA)', ['VerticalPodScaler', 'ReplicaSet', 'StatefulSet']],
    ['Which resource manages external HTTP/HTTPS routing to Services by host or path?', 'Ingress', ['NodePort', 'PersistentVolume', 'NetworkPolicy']],
  ]),
]
