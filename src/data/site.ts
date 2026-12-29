// Typed bilingual content for the portfolio. English is the source copy and
// the Spanish arrays mirror its structure so the client-side language switch
// can update content by position.

import type {
  Bilingual,
  EducationEntry,
  ExperienceEntry,
  OtherLine,
  PublicationEntry,
  SkillGroup,
  StackItem,
  Str,
  WorkCase,
  WorkIntroEntry,
} from './types';

export const STR: Str = {
  en: {
    nav: { home: 'Home', work: 'Work', stack: 'Stack', experience: 'Experience', publication: 'Publication', education: 'Education', contact: 'Contact' },
    role: 'Data & AI Engineer',
    based: 'La Palma · Canary Islands / Remote',
    available: 'Open to new opportunities',
    heroLine1: 'Data engineering and AI systems',
    heroLine2: 'for privacy-sensitive operations.',
    manifest: 'Data engineering, generative and agentic AI, and local LLM infrastructure built for privacy-sensitive operations.',
    heroCta: 'Let’s talk',
    cta: { work: 'View past projects', cv: 'View CV', contact: 'Get in touch' },
    sections: { work: 'Selected work', otherLines: 'Other lines of work', experience: 'Experience', publication: 'Selected publication', education: 'Education', stack: 'Stack', contact: 'Contact' },
    sectionSubs: {
      work: 'Recent projects',
      otherLines: 'Work across teams',
      experience: 'Data, AI & teaching',
      publication: 'Research and operational practice',
      education: 'MSc Data Science · BSc Physics',
      stack: 'Overview',
    },
    crumbWork: 'Work',
    overview: 'Overview',
    stack: 'Stack',
    stackDisclosure: 'See more',
    stackCollapse: 'See less',
    notesLbl: 'Notes',
    yearLbl: 'Year',
    typeLbl: 'Domain',
    expSub: 'Selected experience and education',
    fmt: { present: 'Present' },
    privateNote: 'My recent projects run on the organisation’s own servers.',
  },
  es: {
    nav: { home: 'Inicio', work: 'Trabajo', stack: 'Stack', experience: 'Experiencia', publication: 'Publicación', education: 'Formación', contact: 'Contacto' },
    role: 'Data & AI Engineer',
    based: 'La Palma · Canarias / Remoto',
    available: 'Abierto a nuevas oportunidades',
    heroLine1: 'Ingeniería de datos y sistemas de IA',
    heroLine2: 'para operaciones con datos sensibles.',
    manifest: 'Ingeniería de datos, IA generativa y agéntica, e infraestructura local de LLMs para operaciones con requisitos de privacidad.',
    heroCta: 'Hablemos',
    cta: { work: 'Ver casos pasados', cv: 'Ver CV', contact: 'Contacto' },
    sections: { work: 'Trabajo destacado', otherLines: 'Otras líneas de trabajo', experience: 'Experiencia', publication: 'Publicación seleccionada', education: 'Formación', stack: 'Stack', contact: 'Contacto' },
    sectionSubs: {
      work: 'Trabajos destacados recientes',
      otherLines: 'Aportaciones transversales',
      experience: 'Datos, IA y docencia',
      publication: 'Investigación y práctica operacional',
      education: 'Máster en Ciencia de Datos · Grado en Física',
      stack: 'Overview',
    },
    crumbWork: 'Trabajo',
    overview: 'Resumen',
    stack: 'Stack',
    stackDisclosure: 'Ver más',
    stackCollapse: 'Ver menos',
    notesLbl: 'Notas',
    yearLbl: 'Año',
    typeLbl: 'Dominio',
    expSub: 'Experiencia y formación seleccionadas',
    fmt: { present: 'Actualidad' },
    privateNote: 'El trabajo reciente corre sobre infraestructura corporativa privada.',
  },
};

export const WORK_INTRO: Bilingual<WorkIntroEntry> = {
  en: {
    subtitle: 'Data and AI solutions in production, built inside a scientific organisation.',
  },
  es: {
    subtitle: 'Soluciones de datos e IA en producción, construidas dentro de una entidad científica.',
  },
};

export const WORK: WorkCase[] = [
  {
    id: '01', slug: 'agentic-tender-assistant',
    title: { en: 'AI assistant for drafting tenders', es: 'Asistente de IA para licitaciones' },
    domain: { en: 'Agentic RAG', es: 'RAG agéntico' },
    oneLiner: { en: 'The assistant runs locally and helps staff review and draft technical and administrative specifications for tenders. They can trace its suggestions back to the original documents.', es: 'Desarrollé un asistente que ayuda al equipo de Administración a revisar y redactar pliegos. Cada sugerencia se puede contrastar con el documento original.' },
    sections: {
      en: [
        { key: 'problem', title: 'The challenge', paragraphs: ['Each tender meant reading through lengthy documents, checking the rules and comparing the requirements with our internal guidance. The team had to repeat much of that work for every tender.'] },
        { key: 'work', title: 'What I did', paragraphs: ['I built an assistant that searches our own documents to help staff review the specifications they receive and draft new ones. It uses agents and retrieval-augmented generation (RAG) to draw on the relevant passages.'] },
        { key: 'approach', title: 'How it works', paragraphs: ['I used LangGraph to coordinate the agents and combined local language models with embeddings and vector search. The code retrieves documents, fills in templates, handles tables and runs checks. The model handles specific language tasks where the wording is ambiguous.'] },
        { key: 'impact', title: 'Impact', paragraphs: ['The assistant reduced manual effort by about 50%. Reviewers could still trace each suggestion back to its source.'] },
        { key: 'decisions', title: 'Design decisions', paragraphs: ['The whole system runs on site. Sensitive documents stay on the internal network, and the assistant needs no external language model API.', 'Staff review the assistant’s analysis and drafts. They make all procurement decisions.'] },
      ],
      es: [
        { key: 'problem', title: 'Problema', paragraphs: ['Cada licitación exigía leer documentos extensos, revisar la normativa y comparar los requisitos con las directrices internas. El equipo repetía buena parte de esa revisión en cada convocatoria.'] },
        { key: 'work', title: 'Qué hice', paragraphs: ['Desarrollé un asistente para consultar la documentación interna, revisar los pliegos recibidos y redactar especificaciones técnicas y administrativas. Usé agentes y generación aumentada por recuperación (RAG) para localizar los pasajes relevantes.'] },
        { key: 'approach', title: 'Cómo funciona', paragraphs: ['Coordiné los agentes con LangGraph y combiné modelos de lenguaje locales, embeddings y búsqueda vectorial. El código recupera documentos, rellena plantillas, procesa tablas y ejecuta comprobaciones. El modelo interviene cuando hay que interpretar un texto ambiguo.'] },
        { key: 'impact', title: 'Impacto', paragraphs: ['El esfuerzo manual se redujo aproximadamente a la mitad. El equipo podía seguir comprobando el origen de cada sugerencia.'] },
        { key: 'decisions', title: 'Decisiones de diseño', paragraphs: ['El asistente funciona en los servidores de la organización. Los documentos se quedan en la red interna y el sistema prescinde de servicios externos de modelos de lenguaje.', 'El equipo revisa el análisis y los borradores y toma todas las decisiones de contratación.'] },
      ],
    },
    stack: ['LangGraph', 'Local LLMs', 'Embeddings', 'Vector database', 'RAG', 'Python'],
  },
  {
    id: '02', slug: 'deltalake',
    title: { en: 'An on-site data lake for telescope operations', es: 'Los datos del telescopio' },
    domain: { en: 'Data engineering', es: 'Ingeniería de datos' },
    oneLiner: { en: 'I worked on the PySpark pipelines behind the telescope’s data lake, helping recover missing records and prepare data for analysis.', es: 'Con PySpark ayudé a recuperar varios meses de registros que faltaban en el lago de datos del telescopio y preparé los datos para su análisis.' },
    sections: {
      en: [
        { key: 'problem', title: 'The challenge', paragraphs: ['Different teams kept operational data in separate systems. Comparing records across those systems took time, and some periods were missing from the data available for analysis.'] },
        { key: 'work', title: 'What I did', paragraphs: ['I first had to understand how data moved through the existing platform and how it kept processing separate from storage. I then worked on the PySpark ETL pipelines to fill gaps spanning several months and to clean, standardise and aggregate the data.'] },
        { key: 'approach', title: 'How it works', paragraphs: ['The platform used a medallion architecture, with bronze, silver and gold layers stored in Apache Iceberg tables on Apache Ozone. For sources that supported change data capture, Kafka and Debezium tracked updates. Teams used Trino to query the data and OpenMetadata to find and manage it.', 'We called the platform “Deltalake” internally. The name was unrelated to Databricks Delta Lake.'] },
        { key: 'impact', title: 'Impact', paragraphs: ['My work helped recover several months of missing data and cut the time needed to turn raw data into useful findings by about 40%.'] },
        { key: 'decisions', title: 'Design decisions', paragraphs: ['The platform kept compute, storage and metadata separate. That gave the team room to change processing engines while keeping the same data model and running everything on site.', 'I reused the platform’s existing ingestion patterns. For most sources, a configuration change was enough. Others needed custom integration work.'] },
      ],
      es: [
        { key: 'problem', title: 'Problema', paragraphs: ['Cada equipo guardaba datos de operación en sistemas distintos. Comparar registros llevaba tiempo y faltaban periodos enteros en el histórico disponible para el análisis.'] },
        { key: 'work', title: 'Qué hice', paragraphs: ['Estudié cómo circulaban los datos por la plataforma que ya usaba el equipo y cómo se separaban el almacenamiento y el cómputo. Después trabajé en los procesos ETL con PySpark para recuperar registros, limpiar los datos, normalizarlos y agruparlos.'] },
        { key: 'approach', title: 'Cómo funciona', paragraphs: ['La plataforma seguía una arquitectura medallion. Las capas bronze, silver y gold se guardaban en tablas Apache Iceberg sobre Apache Ozone. Kafka y Debezium registraban los cambios en las fuentes compatibles. Los equipos usaban Trino para las consultas y OpenMetadata para localizar y gestionar los datos.', 'Internamente llamábamos «Deltalake» a la plataforma. El nombre no tenía relación con Databricks Delta Lake.'] },
        { key: 'impact', title: 'Impacto', paragraphs: ['Mi trabajo ayudó a recuperar varios meses de datos y a reducir en torno a un 40 % el tiempo que transcurría desde la recogida de datos hasta la obtención de resultados.'] },
        { key: 'decisions', title: 'Decisiones de diseño', paragraphs: ['La separación entre cómputo, almacenamiento y metadatos permitía cambiar los motores de procesamiento y mantener el modelo de datos en los servidores de la organización.', 'Reutilicé los procesos de ingesta existentes. Para la mayoría de las fuentes bastaba con cambiar la configuración. Otras requerían una integración específica.'] },
      ],
    },
    stack: ['PySpark', 'Apache Iceberg', 'Apache Ozone', 'Kafka', 'Debezium', 'Trino', 'OpenMetadata', 'Medallion architecture'],
  },
  {
    id: '03', slug: 'operational-procedures',
    title: { en: 'COMET for telescope operations', es: 'COMET en la sala de control' },
    domain: { en: 'Operational intelligence', es: 'Inteligencia operacional' },
    oneLiner: { en: 'COMET guides operators through procedures, records each step and lets them review AI suggestions before acting on them.', es: 'Con COMET, los operadores del telescopio siguen los procedimientos paso a paso. La aplicación registra cada acción y permite revisar las sugerencias de la IA antes de aplicarlas.' },
    sections: {
      en: [
        { key: 'problem', title: 'The challenge', paragraphs: ['Some critical instructions were scattered across documents. Others relied on what experienced operators knew by heart. That left a lot to remember and made it hard to follow the same steps every time or check what had happened afterwards.'] },
        { key: 'work', title: 'What I did', paragraphs: ['I led the development of COMET. We built one interface for authors to write and publish standard operating procedures and runbooks, and another for operators to follow them step by step.'] },
        { key: 'approach', title: 'How it works', paragraphs: ['COMET keeps a history of each procedure and controls access by role. It records each run, including changes in status, so reviewers can retrace the steps. Built-in checks limit what the AI can suggest.'] },
        { key: 'impact', title: 'Impact', paragraphs: ['Teams could write, publish, follow and audit procedures in one place. Operators had less to keep in mind during a run and a clear record to refer to afterwards.'] },
        { key: 'decisions', title: 'Design decisions', paragraphs: ['Operators must check every AI suggestion before acting on it. The final decision is always theirs.', 'We kept a version history and an audit trail so reviewers could see both the instructions in force at the time and the steps the operator took.'] },
      ],
      es: [
        { key: 'problem', title: 'Problema', paragraphs: ['Algunas instrucciones críticas estaban repartidas entre varios documentos. Otras solo las conocían los operadores más veteranos. Era difícil seguir siempre los mismos pasos y reconstruir lo ocurrido después.'] },
        { key: 'work', title: 'Qué hice', paragraphs: ['Lideré el desarrollo de COMET. Creamos una interfaz para redactar y publicar procedimientos operativos y guías de actuación, y otra para que los operadores pudieran seguirlos paso a paso.'] },
        { key: 'approach', title: 'Cómo funciona', paragraphs: ['COMET conserva las versiones de cada procedimiento y controla el acceso según el rol. Registra cada ejecución y sus cambios de estado para que el equipo pueda reconstruir los pasos. Las comprobaciones del sistema limitan las sugerencias de la IA.'] },
        { key: 'impact', title: 'Impacto', paragraphs: ['Los equipos pudieron redactar, publicar, ejecutar y revisar los procedimientos en un mismo lugar. Los operadores tenían menos pasos que recordar y podían consultar el registro al terminar.'] },
        { key: 'decisions', title: 'Decisiones de diseño', paragraphs: ['Los operadores revisan cada sugerencia de la IA antes de actuar. La decisión final es suya.', 'Guardamos tanto el historial de versiones como el registro de ejecución. Así se puede comparar la instrucción vigente en cada momento con lo que hizo el operador.'] },
      ],
    },
    stack: ['React', 'Node.js', 'TypeScript', 'SOPs', 'Runbooks', 'Human-in-the-loop AI'],
    relatedPublicationId: 'spie-2026-comet',
  },
];

export const OTHER_LINES: OtherLine[] = [
  {
    id: '04',
    slug: 'llm-serving',
    title: {
      en: 'LLMs as a service on shared GPU cluster',
      es: 'LLMs como servicio sobre cluster GPU compartido',
    },
    summary: {
      en: 'Open-source models served internally on a multi-node GPU cluster. Generative AI capabilities available to other teams without leaving the organisation.',
      es: 'Modelos open-source servidos internamente sobre un cluster GPU multi-nodo. Capacidades de IA generativa al alcance de otros equipos sin salir de la organización.',
    },
    body: {
      en: 'Deployment of open-source models served with vLLM on a multi-node SLURM cluster, exposed over the internal network to other teams. Included auxiliary services like Marker-PDF on GPU. The organisation gained access to generative AI capabilities without depending on external APIs or exposing sensitive data.',
      es: 'Despliegue de modelos open-source en serving con vLLM sobre cluster SLURM multi-nodo, expuestos por red interna a otros equipos. Incluyó servicios auxiliares como Marker-PDF sobre GPU. La organización pasó a tener acceso a capacidades de IA generativa sin depender de APIs externas ni exponer datos sensibles.',
    },
    chips: ['vLLM', 'SLURM', 'RHEL'],
  },
  {
    id: '05',
    slug: 'internal-web-tools',
    title: {
      en: 'Internal web tooling for digital transformation',
      es: 'Herramientas web internas para transformación digital',
    },
    summary: {
      en: 'Asynchronous platform for telescope team leads to coordinate and validate usage and performance statistics across multiple operational sources, without periodic meetings or scattered spreadsheets.',
      es: 'Plataforma asíncrona para que responsables de equipos del telescopio coordinen y validen estadísticas de uso y rendimiento cruzando varias fuentes, sin reuniones periódicas ni hojas de cálculo dispersas.',
    },
    body: {
      en: 'Async platform that lets telescope team leads coordinate and validate usage and performance statistics by cross-referencing data from multiple operational sources. It replaced the dependency on periodic meetings and Excel-style spreadsheets to consolidate scattered metrics, giving each team lead an auditable view they can review on their own schedule.',
      es: 'Plataforma asíncrona para que los responsables de equipos del telescopio coordinen y validen las estadísticas de uso y rendimiento cruzando información de varias fuentes operacionales. Reemplaza la dependencia de reuniones periódicas y de hojas de cálculo tipo Excel para consolidar métricas dispersas, dándole a cada responsable una vista auditable que puede revisar a su propio ritmo.',
    },
    chips: ['Node.js', 'TypeScript', 'MySQL'],
  },
  {
    id: '06',
    slug: 'exploratory-prototyping',
    title: {
      en: 'Exploratory prototyping with the team',
      es: 'Prototipado exploratorio con el equipo',
    },
    summary: {
      en: 'Proofs of concept around emerging tech. Recent example: an agentic system to talk to your data via voice and get visualisations on demand.',
      es: 'Pruebas de concepto sobre tecnologías emergentes. Ejemplo reciente: un sistema agéntico para hablar con tus datos por voz y obtener visualizaciones bajo demanda.',
    },
    body: {
      en: 'Work on proofs of concept around emerging technologies. The most recent example: an agentic system that, using natural language and speech-to-text, queries the data it needs from the corporate lakehouse, takes context from a dedicated platform, and generates visualisations on demand that the user can iterate on by simply speaking. The intent is to keep the team in direct contact with what is coming, so adoption decisions are better-informed when the moment arrives.',
      es: 'Trabajo en pruebas de concepto sobre tecnologías emergentes. El ejemplo más reciente: un sistema agéntico que, mediante lenguaje natural y speech-to-text, consulta la información que necesita del deltalake corporativo, toma el contexto de una plataforma dedicada a ello y genera visualizaciones bajo demanda sobre las que se puede iterar en lengua verbal natural.',
    },
    chips: ['Langgraph', 'MQTT', 'vLLM', 'Trino'],
  },
];

export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: '01', period: { en: '2025 - 2026', es: '2025 - 2026' }, role: { en: 'Data & AI Engineer', es: 'Data & AI Engineer' }, org: { en: 'Gran Telescopio Canarias (GRANTECAN)', es: 'Gran Telescopio Canarias (GRANTECAN)' }, loc: 'La Palma, ES', tag: { en: 'Scientific organisation', es: 'Entidad científica' },
    desc: { en: 'Data engineering, generative AI and product development for scientific and administrative operations, with privacy-sensitive workloads kept on-premises.', es: 'Ingeniería de datos, IA generativa y desarrollo de producto para operaciones científicas y administrativas, manteniendo on-premises las cargas con datos sensibles.' },
    bullets: {
      en: ['Developed an agentic RAG assistant using local LLMs to review and draft technical and administrative tender specifications, reducing manual effort by ~50% and grounding outputs in internal documentation.', 'Developed a conversational data assistant with speech recognition, LangGraph and RAG, enabling non-technical employees to query data lake data in natural language and receive visual responses.', 'Contributed to PySpark ETL pipelines within the existing on-premises data lake, learning its medallion architecture and separated compute and storage organisation to recover several months of missing data and deliver clean, normalized and aggregated datasets, helping reduce time to insight by ~40%.', 'Developed and maintained a React and Node.js application for telescope operating-time and value statistics, replacing Excel and synchronous onsite coordination with a shared asynchronous workflow; a monthly 4–5-hour process per contributor became about five minutes of daily upkeep.', 'Deployed local LLM inference infrastructure with vLLM, SLURM and RHEL, serving concurrent users at ~200 tokens/s while maintaining full data sovereignty.', 'Led COMET, a human-in-the-loop operational platform combining digital SOPs and runbooks with versioning, auditability, guardrails, human validation and controlled final decisions.', 'Co-authored the 2026 SPIE publication “Cognitive artificial intelligence ecosystem with intelligent agents for GTC operations”.'],
      es: ['Desarrollé un asistente RAG agéntico con LLMs locales para revisar y redactar especificaciones técnicas y administrativas de licitaciones, reduciendo ~50% el esfuerzo manual y fundamentando los resultados en documentación interna.', 'Desarrollé un asistente conversacional de datos con reconocimiento de voz, LangGraph y RAG, permitiendo a empleados no técnicos consultar datos del data lake en lenguaje natural y recibir respuestas visuales.', 'Contribuí a pipelines ETL con PySpark dentro del data lake on-premises existente, aprendiendo su arquitectura medallion y la organización separada del cómputo y el almacenamiento para recuperar varios meses de datos ausentes y entregar datasets limpios, normalizados y agregados, ayudando a reducir ~40% el tiempo necesario para obtener insights.', 'Desarrollé y mantuve una aplicación React y Node.js para estadísticas de tiempo de operación y valor del telescopio, sustituyendo Excel y la coordinación presencial síncrona por un workflow asíncrono compartido; un proceso mensual de 4–5 horas por participante pasó a unos cinco minutos de mantenimiento diario.', 'Desplegué infraestructura local de inferencia de LLMs con vLLM, SLURM y RHEL, atendiendo usuarios concurrentes a ~200 tokens/s y manteniendo soberanía total del dato.', 'Lideré COMET, una plataforma operacional human-in-the-loop que combina SOPs y runbooks digitales con versionado, auditabilidad, guardrails, validación humana y decisiones finales controladas.', 'Coautor de la publicación SPIE de 2026 “Cognitive artificial intelligence ecosystem with intelligent agents for GTC operations”.'],
    },
  },
  {
    id: '02', period: { en: '2024 - 2025', es: '2024 - 2025' }, role: { en: 'Data Scientist', es: 'Data Scientist' }, org: { en: 'Cabildo of La Palma', es: 'Cabildo de La Palma' }, loc: 'La Palma, ES', tag: { en: 'Public sector', es: 'Sector público' },
    desc: { en: 'Scientific data analysis and decision-support tooling for municipal services after the 2021 Tajogaite eruption.', es: 'Análisis científico de datos y herramientas de apoyo a decisiones para servicios públicos tras la erupción de Tajogaite de 2021.' },
    bullets: {
      en: ['Led EDA with Python and R across 5+ air-quality datasets, identifying a Pearson correlation of ~0.6 between coastal CO₂ levels and tidal cycles; the finding informed the Emergency Department’s review of the post-eruption habitability protocol.', 'Built Power BI, Tableau and ArcGIS Online dashboards and automated weekly Python workflows, saving ~12 hours per month for non-technical stakeholders.', 'Standardized and integrated 3M+ legacy records in PostgreSQL, extending the accessible meteorological archive from 2022 back to 2016.'],
      es: ['Lideré EDA con Python y R sobre más de 5 datasets de calidad del aire, identificando una correlación de Pearson de ~0.6 entre el CO₂ costero y los ciclos de marea; el hallazgo sirvió de base para la revisión del protocolo de habitabilidad post-erupción por parte de Emergencias.', 'Construí dashboards con Power BI, Tableau y ArcGIS Online y automaticé workflows semanales con Python, ahorrando ~12 horas al mes a usuarios no técnicos.', 'Estandaricé e integré más de 3 millones de registros legacy en PostgreSQL, ampliando el histórico meteorológico accesible desde 2022 hasta 2016.'],
    },
  },
  {
    id: '03', period: { en: '2022 - 2023', es: '2022 - 2023' }, role: { en: 'Mathematics, Physics & Chemistry Tutor', es: 'Profesor particular de Matemáticas, Física y Química' }, org: { en: 'Independent', es: 'Independiente' }, loc: 'Tenerife, ES', tag: { en: 'Teaching', es: 'Docencia' },
    desc: { en: 'One-to-one secondary-school and pre-university tutoring, delivered in person and online with personalised materials.', es: 'Clases individuales de secundaria y bachillerato, presenciales y online, con materiales personalizados.' }, bullets: { en: [], es: [] },
  },
];

export const PUBLICATIONS: PublicationEntry[] = [{ id: 'spie-2026-comet', title: 'Cognitive artificial intelligence ecosystem with intelligent agents for GTC operations', venue: 'Proceedings of SPIE', year: 2026, role: { en: 'Co-author', es: 'Coautor' }, doi: 'https://doi.org/10.1117/12.3104049' }];

export const EDUCATION: EducationEntry[] = [
  { id: '01', period: { en: '2025', es: '2025' }, title: { en: 'MSc in Data Science and Big Data', es: 'Máster en Ciencia de Datos y Big Data' }, org: { en: 'Open University of Catalonia (UOC)', es: 'Universitat Oberta de Catalunya (UOC)' }, loc: 'Remote, ES', tag: { en: 'Master’s degree', es: 'Máster universitario' }, desc: { en: 'Machine learning, deep learning, NLP, data visualisation and applied projects, including a thesis on sales forecasting and audience segmentation.', es: 'Machine learning, deep learning, NLP, visualización de datos y proyectos aplicados, incluido un TFM sobre previsión de ventas y segmentación de audiencias.' } },
  { id: '02', period: { en: '2021', es: '2021' }, title: { en: 'BSc in Physics', es: 'Grado en Física' }, org: { en: 'University of La Laguna (ULL)', es: 'Universidad de La Laguna (ULL)' }, loc: 'Tenerife, ES', tag: { en: 'Bachelor’s degree', es: 'Grado universitario' }, desc: { en: 'Scientific and mathematical foundations, with a thesis on photometric calibration of the EMIR instrument using Python.', es: 'Fundamentos científicos y matemáticos, con un TFG sobre la calibración fotométrica del instrumento EMIR mediante Python.' } },
  { id: '03', period: { en: 'Ongoing', es: 'En curso' }, title: { en: 'Continuous coursework', es: 'Formación continua' }, org: { en: 'Coursera · Udacity · AWS · Udemy', es: 'Coursera · Udacity · AWS · Udemy' }, tag: { en: 'Training & exposure', es: 'Formación y exposición' }, desc: { en: 'Coursework in data analytics, cloud fundamentals, agentic AI, Python and Kubernetes. Kubernetes is training exposure rather than a primary production competency.', es: 'Formación en data analytics, fundamentos cloud, IA agéntica, Python y Kubernetes. Kubernetes corresponde a formación y exposición, no a una competencia principal en producción.' } },
];

export const SKILL_GROUPS: SkillGroup[] = [
  { id: 'programming', label: { en: 'Programming', es: 'Programación' }, items: ['Python', 'SQL', 'JavaScript', 'TypeScript', 'R', 'Jinja', 'LaTeX'] },
  { id: 'ai-ml', label: { en: 'Generative AI & ML', es: 'IA generativa y ML' }, items: ['LLMs', 'RAG', 'Agentic systems', 'LangGraph', 'LangChain', 'vLLM', 'Embeddings', 'Vector databases', 'NLP', 'PyTorch', 'TensorFlow', 'Scikit-learn'] },
  { id: 'data-engineering', label: { en: 'Data Engineering', es: 'Ingeniería de datos' }, items: ['PySpark', 'On-premises data lakes', 'Medallion architecture', 'ETL', 'Apache Kafka', 'Trino', 'PostgreSQL', 'MySQL'] },
  { id: 'infrastructure', label: { en: 'Infrastructure & Deployment', es: 'Infraestructura y despliegue' }, items: ['Linux', 'RHEL', 'SLURM', 'Docker', 'Git', 'Nginx', 'Apache HTTP Server'] },
  { id: 'web-visualization', label: { en: 'Web & Visualization', es: 'Web y visualización' }, items: ['React', 'Node.js', 'Power BI', 'Tableau', 'Grafana', 'ArcGIS Online', 'Matplotlib', 'Plotly'] },
  { id: 'ai-tools', label: { en: 'AI Development Tools', es: 'Herramientas de desarrollo con IA' }, items: ['Claude Code', 'Codex', 'Cursor', 'OpenCode', 'Agent configuration', 'Tool integration', 'Workflow automation'] },
];

// Representative technologies shown in the marquee. The complete stack is rendered by group below.
export const HOME_STACK: StackItem[] = [
  { label: 'Python', slug: 'python', iconPath: 'icons/python.svg' }, { label: 'LangGraph', slug: null, iconPath: 'icons/langgraph.svg' }, { label: 'vLLM', slug: 'vllm', iconPath: 'icons/vllm.svg' }, { label: 'PyTorch', slug: 'pytorch', iconPath: 'icons/pytorch.svg' }, { label: 'SQL', slug: 'postgresql', iconPath: 'icons/postgresql.svg' }, { label: 'Apache Kafka', slug: 'apachekafka', iconPath: 'icons/apachekafka.svg' }, { label: 'PySpark', slug: 'apachespark', iconPath: 'icons/apachespark.svg' }, { label: 'Linux', slug: 'linux', iconPath: 'icons/linux.svg' }, { label: 'Docker', slug: 'docker', iconPath: 'icons/docker.svg' }, { label: 'Git', slug: 'git', iconPath: 'icons/git.svg' }, { label: 'Node.js', slug: 'nodedotjs', iconPath: 'icons/nodedotjs.svg' }, { label: 'React', slug: 'react', iconPath: 'icons/react.svg' },
];
