// Textos del viaje. Cambia las frases entre comillas en es y en.
// Mantén el orden y los slug de las etapas para conservar los enlaces y la cámara.

export const etapas = [
  { slug: 'inicio', es: 'Planeta Tierra', en: 'Planet Earth' },
  { slug: 'espana', es: 'España', en: 'Spain' },
  { slug: 'canarias', es: 'Islas Canarias', en: 'Canary Islands' },
  { slug: 'lapalma', es: 'La Palma', en: 'La Palma' },
  { slug: 'experiencia', es: 'Mi experiencia', en: 'Work experience' },
  { slug: 'formacion', es: 'Formación académica', en: 'Education' },
  { slug: 'ull', es: 'Física · ULL', en: 'Physics · ULL' },
  { slug: 'barcelona', es: 'Conexión con Barcelona', en: 'From La Palma to Barcelona' },
  { slug: 'uoc', es: 'Ciencia de Datos · UOC', en: 'Data Science · UOC' },
  { slug: 'cursos', es: 'Formación complementaria', en: 'Courses' },
  { slug: 'contacto', es: 'Contacto', en: 'Contact' },
  { slug: 'cv', es: 'Despedida y CV', en: 'Final stop · My CV' },
];

// 01 · Planeta Tierra
export const inicio = {
  saludo: { es: 'Hola, soy Fran', en: 'Hi, I’m Fran' },
  prefijo: { es: 'Puedes', en: 'You can' },
  enlaceCV: { es: 'consultar mi CV', en: 'read my CV' },
  invitacion: { es: 'Pero... ¿y si lo recorremos juntos?', en: 'But what if we went through it together?' },
};

// 02 · España
export const peninsula = { es: 'Nací en España', en: 'I was born in Spain' };

// 03 · Canarias. El reloj añade la hora peninsular antes de la frase.
export const canarias = {
  titulo: { es: 'Pero muy al sur', en: 'But way down south' },
  hora: { es: 'una hora menos en Canarias', en: 'an hour earlier in the Canary Islands' },
};

// 04 · La Palma
export const palma = {
  titulo: { es: 'Justo aquí', en: 'Right here' },
  subtitulo: { es: 'En medio del Atlántico', en: 'In the middle of the Atlantic' },
  ciudad: 'Santa Cruz de La Palma',
};

// 05 · Experiencia. Cada elemento de story es un párrafo de la ficha.
export const experiencia = { es: 'Mi trabajo me llevó de la costa a las estrellas', en: 'My work took me from the coast to the stars' };

export const grantecan: Ficha = {
  location: 'Roque de los Muchachos', name: 'GRANTECAN', years: '2025 – 2026',
  role: 'Data & AI Engineer', dates: { es: 'Jul 2025 – Jul 2026', en: 'Jul 2025 – Jul 2026' },
  story: [
    {
      es: '¿Te imaginas poder preguntarle a uno de los mayores telescopios del mundo cómo fue la noche anterior? En GRANTECAN trabajé para hacerlo posible. Procesé datos de telemetría con PySpark que después utilizamos para desarrollar un agente de IA con el que conversar por voz a través del gemelo digital del telescopio.',
      en: 'Imagine asking one of the world’s largest telescopes how its night went. At GRANTECAN, I helped make that possible. I processed telemetry data with PySpark. We then used that data to build an AI agent you could talk to through the telescope’s digital twin.',
    },
    {
      es: 'El tiempo de observación es uno de los recursos más valiosos de un telescopio. Curiosamente, revisar cómo se había empleado también consumía bastante tiempo. Desarrollé una aplicación web con la que transformé un proceso que requería reunir a los responsables de Ciencia y Operaciones durante buena parte de la jornada en uno asíncrono y trazable, donde cada uno podía gestionar sus tareas a su ritmo, dedicándole incluso apenas cinco minutos al día.',
      en: 'Observing time is one of a telescope’s most precious resources. Funnily enough, reviewing how it had been spent took quite a bit of time too. The heads of Science and Operations used to spend much of the day in a meeting to do it. I built a web app that let each of them work through the review in their own time, even if they only had five minutes a day. The app kept a record of every step.',
    },
    {
      es: 'Incluso en un lugar dedicado a observar el universo hay que lidiar con la burocracia. Junto al equipo de Administración, desarrollé un asistente de IA para facilitar la evaluación de ofertas y la redacción de documentos de contratación pública. Para ello, diseñé una arquitectura multiagente con LangGraph y RAG que combinaba modelos de lenguaje locales y comerciales según la sensibilidad de la información que se procesaba.',
      en: 'Even an observatory has its share of paperwork. I worked with the administration team to build an AI assistant that helped them assess bids and draft public procurement documents. I designed a multi-agent system using LangGraph and retrieval-augmented generation (RAG). It chose between local and commercial language models depending on how sensitive the information was.',
    },
  ],
  links: [{ name: 'Gran Telescopio Canarias', url: 'https://www.gtc.iac.es/' }],
};

export const cabildo: Ficha = {
  location: 'Santa Cruz de La Palma', name: 'Cabildo de La Palma', years: '2024 – 2025',
  role: 'Data Scientist', dates: { es: 'Ene 2024 – Ene 2025', en: 'Jan 2024 – Jan 2025' },
  story: [
    {
      es: '¿Qué tienen que ver las mareas con el CO₂ volcánico? Esa fue una de las preguntas que intenté responder en el Cabildo. Analizando los datos de Puerto Naos con Python y R, encontré una correlación que ayudó a revisar el protocolo de habitabilidad tras la erupción.',
      en: 'What do the tides have to do with volcanic CO₂? That was one of the questions I set out to answer at La Palma’s island council. I analysed readings from Puerto Naos using Python and R and found a correlation that helped the council review the criteria for a safe return home after the eruption.',
    },
    {
      es: 'Para que el equipo de Emergencias pudiera seguir los niveles de gas calle a calle, colaboré en el desarrollo de un gemelo digital de la zona de exclusión de Puerto Naos. También encontré una forma de ahorrarles unas 12 horas de trabajo al mes automatizando los informes semanales.',
      en: 'I helped build a digital twin of the exclusion zone in Puerto Naos so the emergency response team could track gas levels street by street. I also found a way to save them around 12 hours a month by automating their weekly reports.',
    },
    {
      es: 'Recuperé más de tres millones de registros que permitieron ampliar el histórico de Meteo La Palma hasta 2016. También desarrollé un prototipo en PostgreSQL para organizar los datos que La Palma Smart Island gestionaba mediante hojas de cálculo.',
      en: 'I recovered over three million records, extending Meteo La Palma’s weather archive back to 2016. I also built a prototype database in PostgreSQL to organise the data that the La Palma Smart Island team had been keeping in spreadsheets.',
    },
  ],
  links: [
    { name: 'Cabildo de La Palma', url: 'https://www.cabildodelapalma.es/es' },
    { name: 'La Palma Smart Island', url: 'https://www.lapalmasmartisland.es/' },
  ],
};

// 06 a 09 · Viaje a Tenerife, grado, conexión con Barcelona y máster.
export const estudios = [
  {
    title: { es: 'Pero ¿cómo llegué hasta aquí?', en: 'But how did I get here?' },
    intro: { es: 'Todo empezó cruzando el mar hasta la isla vecina para estudiar Física en La Laguna.', en: 'It all began with a trip across the sea to the next island to study physics in La Laguna.' },
  },
  {
    title: { es: 'Grado en Física', en: 'BSc in Physics' },
    intro: { es: 'Entre ecuaciones, prácticas de laboratorio y observaciones astronómicas, descubrí Python. Empecé escribiendo pequeños scripts y terminé utilizándolo para estudiar cómo captamos la luz de las estrellas. Me gradué en 2021.', en: 'Somewhere between equations, lab work and astronomical observations, I discovered Python. I started with a few short scripts and ended up using it to study how we capture starlight. I graduated in 2021.' },
    action: { es: 'Más sobre el grado', en: 'More about my degree', target: 'physics' },
  },
  {
    title: { es: 'Rumbo a Barcelona', en: 'Bound for Barcelona' },
    intro: { es: 'Esta vez, sin hacer las maletas. Quería combinar mi formación en física con mi interés por la programación, así que desde La Palma me matriculé en un máster online en la UOC.', en: 'No need to pack this time. I wanted to combine physics with my love of programming, so I enrolled in an online master’s at the UOC from my home on La Palma.' },
  },
  {
    title: { es: 'Máster en Ciencia de Datos y Big Data', en: 'MSc in Data Science and Big Data' },
    intro: { es: 'Aprendí a entrenar modelos de aprendizaje automático y a trabajar con grandes volúmenes de datos. Y después de estudiar la luz de las estrellas, acabé intentando predecir cuántas personas asistirían a un concierto.', en: 'I learnt to train machine learning models and work with large datasets. And after studying starlight, I found myself trying to predict how many people would turn up to a concert.' },
    action: { es: 'Más sobre el máster', en: 'More about my master’s', target: 'data-science' },
  },
];

// 07 · Ficha de la Universidad de La Laguna
export const ull: Ficha = {
  location: 'Campus de Anchieta', locationEn: 'Anchieta Campus', name: 'Universidad de La Laguna',
  role: 'Grado en Física', roleEn: 'BSc in Physics', dates: { es: 'Graduación en 2021', en: 'Graduated in 2021' },
  story: [
    {
      es: 'Una de las cosas que más me fascinan de la física es cómo unas cuantas ecuaciones pueden describir fenómenos del mundo real. En la Universidad de La Laguna aprendí a transformar preguntas en modelos matemáticos y a contrastarlos con la realidad. Incluso tuve la oportunidad de planificar observaciones con el telescopio IAC80, en el Teide, y aprender a procesar imágenes astronómicas.',
      en: 'One thing that still fascinates me about physics is how a handful of equations can describe what happens in the real world. At the University of La Laguna, I learnt to turn questions into mathematical models and test them against observations. I even got to plan observations with the IAC80 telescope at Teide Observatory and learn how to process astronomical images.',
    },
    {
      es: 'Mi primer contacto con Python llegó por necesidad. Tenía que representar datos experimentales y resolver problemas para los que no encontraba una solución analítica. Pero pronto descubrí que disfrutaba del propio proceso de programar, de probar una idea, cambiar unas líneas y ver qué pasaba. Y seguí haciéndolo incluso después de terminar la carrera.',
      en: 'I first picked up Python out of necessity. I needed to plot experimental data and tackle problems I couldn’t solve analytically. I soon discovered how much I enjoyed programming for its own sake. I could try out an idea, change a few lines and see what happened. I kept doing that long after I graduated.',
    },
    {
      es: 'Y, de vez en cuando, me tocaba estar al otro lado de la pizarra. Durante la carrera di clases particulares de física, matemáticas y química a estudiantes de secundaria. Una experiencia que también me enseñó a comunicar ideas complejas de forma sencilla.',
      en: 'Every now and then, I got to be the teacher. During my degree, I tutored secondary school pupils in physics, maths and chemistry. It taught me how to explain complex ideas in simple terms.',
    },
  ],
  project: {
    title: { es: 'TFG · El detector de EMIR', en: 'Final-year project · The EMIR detector' },
    es: 'Mi historia con GRANTECAN empezó unos años antes de trabajar allí. ¿Cómo distinguimos la luz que llega de las estrellas de la señal que genera el propio detector? Para responder a esta pregunta, analicé con Python imágenes del instrumento infrarrojo EMIR y caractericé las propiedades de su detector en el marco de su calibración fotométrica.',
    en: 'My story with GRANTECAN began a few years before I worked there. How do we tell starlight apart from the signal the detector itself generates? To find out, I used Python to analyse images from EMIR, an infrared instrument, and characterised its detector as part of the photometric calibration.',
  },
  links: [
    { name: 'Facultad de Ciencias · ULL', en: 'Faculty of Science · ULL', url: 'https://www.ull.es/centros/facultad-ciencias/' },
    { name: 'Consultar mi TFG', en: 'Read my final-year project', url: 'https://riull.ull.es/xmlui/handle/915/25094' },
  ],
};

// 09 · Ficha de la Universitat Oberta de Catalunya
export const uoc: Ficha = {
  location: 'Barcelona · Campus virtual', locationEn: 'Barcelona · Virtual campus',
  name: 'Universitat Oberta de Catalunya', shortName: 'UOC',
  role: 'Máster en Ciencia de Datos y Big Data', roleEn: 'MSc in Data Science and Big Data', dates: { es: 'Graduación en 2025', en: 'Graduated in 2025' },
  story: [
    {
      es: 'Al final, la física y la ciencia de datos tenían más en común de lo que imaginaba. Seguía trabajando con modelos matemáticos, aunque ahora podía entrenarlos para descubrir patrones que a simple vista pasarían desapercibidos. Era la transición al mundo del software que estaba buscando. Por el camino aprendí sobre visualización de datos, machine learning, deep learning y diseño de bases de datos relacionales y no relacionales.',
      en: 'It turned out that physics and data science had more in common than I’d imagined. I was still working with mathematical models, but now I could train them to spot patterns I’d otherwise miss. It was the way into software development I’d been looking for. Along the way, I studied data visualisation, machine learning, deep learning and how to design relational and non-relational databases.',
    },
    {
      es: 'Desde La Palma estudiaba en Barcelona, trabajaba en el Cabildo y analizaba datos de conciertos en Madrid. Así terminé mi máster en 2025.',
      en: 'I was studying in Barcelona, working for the island council and analysing concert data from Madrid, all from La Palma. That’s how I finished my master’s in 2025.',
    },
  ],
  project: {
    title: { es: 'TFM · Filarmonía de Madrid', en: 'Master’s thesis · Filarmonía de Madrid' },
    es: '¿Cuántas butacas se llenarán en el próximo concierto? ¿Y qué tienen en común quienes las ocupan? Para responder a estas preguntas, trabajé con datos reales de taquilla de Filarmonía de Madrid, comparando modelos de series temporales para predecir la venta de entradas y algoritmos de clustering para identificar distintos perfiles de público.',
    en: 'How many seats will be filled at the next concert? And what do the people in those seats have in common? I used real box office data from Filarmonía de Madrid to compare time series models for forecasting ticket sales and clustering algorithms for identifying different groups of concertgoers.',
  },
  links: [{ name: 'Máster en Ciencia de Datos · UOC', en: 'MSc in Data Science · UOC', url: 'https://www.uoc.edu/es/estudios/masters/master-universitario-data-science' }],
};

// 10 · Formación complementaria
export const tituloCursos = { es: 'La curiosidad sigue intacta', en: 'Still as curious as ever' };
export const introCursos = {
  es: 'Me gusta estar al tanto de los últimos avances en ciencia y tecnología. Y cuando algo despierta mi curiosidad, rara vez me conformo con leer sobre ello. Prefiero entender cómo funciona y ponerlo en práctica.',
  en: 'I like keeping up with the latest in science and technology. When something catches my interest, reading about it is rarely enough. I want to understand how it works and try it for myself.',
};
export const cursos = [
  {
    name: 'Agentic AI Nanodegree', provider: 'Udacity',
    es: '¿Cómo pasamos de un modelo de lenguaje que responde preguntas a un sistema de agentes capaces de colaborar entre sí? Durante mi etapa en GRANTECAN cursé este nanogrado de Udacity, en el que exploré distintas estrategias de razonamiento, planificación y coordinación de agentes para resolver tareas complejas.',
    en: 'How do we get from a language model that answers questions to a team of agents that work together? I took this Udacity Nanodegree while working at GRANTECAN and explored different ways for agents to reason, plan and coordinate their work on complex tasks.',
  },
  {
    name: 'Google Data Analytics', provider: 'Coursera',
    es: 'Analizar datos es sólo una parte del trabajo. Saber qué preguntas hacer, cómo interpretar las respuestas y cómo comunicarlas es igual de importante. Con esta certificación de Google complementé mi formación del máster y profundicé en todas las etapas del análisis de datos.',
    en: 'Analysing data is only part of the job. Knowing what to ask, how to interpret the answers and how to share them matters just as much. This Google certificate built on my master’s and gave me a closer look at each stage of data analysis.',
  },
  {
    name: 'Python para Ciencia de Datos', titleEn: 'Python for Data Science', provider: 'Udemy',
    es: 'Aquellos primeros scripts que escribí durante la carrera fueron sólo el comienzo. Como complemento a mi formación en el máster, realicé este curso para profundizar en el análisis de datos con NumPy y pandas y en los fundamentos del machine learning y el deep learning.',
    en: 'Those first scripts I wrote during my physics degree were just the beginning. I took this course alongside my master’s to dig deeper into data analysis with NumPy and pandas and explore the foundations of machine learning and deep learning.',
  },
  {
    name: 'Kubernetes: de principiante a experto', titleEn: 'Kubernetes from Beginner to Expert', provider: 'Udemy',
    es: 'En GRANTECAN, los datos con los que trabajaba a diario se almacenaban en un data lake desplegado sobre Kubernetes. Podría haberme limitado a utilizarlo, pero quería entender qué había detrás. Esa curiosidad me llevó a explorar el mundo de los contenedores, la orquestación de aplicaciones distribuidas y el almacenamiento persistente.',
    en: 'At GRANTECAN, the data I worked with every day sat in a data lake running on Kubernetes. I could have carried on using it as it was, but I wanted to know what went on behind the scenes. That curiosity led me to explore containers, how to orchestrate distributed applications and how persistent storage works.',
  },
  {
    name: 'Claude Code in Action', provider: 'Anthropic',
    es: 'Empecé queriendo aprender a utilizar Claude Code y acabé explorando buena parte de la oferta formativa de Anthropic. Por el camino profundicé en la configuración de agentes, la gestión del contexto, MCP, skills y hooks. Lo que más valoro de esta formación es que buena parte de lo aprendido me acompaña también cuando trabajo con herramientas de OpenAI o Google.',
    en: 'I set out to learn how to use Claude Code and ended up exploring much of Anthropic’s course catalogue. Along the way, I learnt more about configuring agents, managing context, MCP, skills and hooks. What I value most is how much of that knowledge I can also use when I work with tools from OpenAI or Google.',
  },
];

// 11 · Contacto
export const contacto = {
  titulo: { es: '¿Hablamos?', en: 'Let’s talk' },
  mensaje: { es: 'Ahora que conoces un poco más de mi historia, me gustaría conocer la tuya. Si tienes alguna pregunta, una idea o un proyecto en mente, escríbeme.', en: 'Now that you know a little more about my story, I’d love to hear yours. If you have a question, an idea or a project in mind, get in touch.' },
  email: 'fjrguezcerezo@gmail.com',
  linkedin: 'https://www.linkedin.com/in/franciscojoserodriguezcerezo/',
  github: 'https://github.com/FranRguezCer',
};

// 12 · Despedida y enlace de la Luna
export const verCV = { es: 'Ver mi CV', en: 'View my CV' };
export const despedida = { es: 'Gracias por viajar conmigo', en: 'Thanks for travelling with me' };
export const descargarCV = { es: 'Descargar CV', en: 'Download CV' };

// Controles al pie de la pantalla
export const navegacion = {
  bajar: { es: 'Sigue bajando', en: 'Keep scrolling' },
  deslizar: { es: 'Desliza', en: 'Swipe up' },
  experiencia: { es: 'Explorar mi experiencia', en: 'Explore my work' },
  estudios: { es: 'Mi formación', en: 'My education' },
  volver: { es: 'Volver al inicio', en: 'Back to the start' },
  etapas: { es: 'Etapas', en: 'Stops' },
  indice: { es: 'Etapas del viaje', en: 'Stops along the way' },
};

const cv = import.meta.env.BASE_URL + 'cv/Francisco_Rodriguez_CV_';
export const archivosCV = { href: cv + 'es.pdf', 'data-href-es': cv + 'es.pdf', 'data-href-en': cv + 'en.pdf' };

type TextPair = { es: string; en: string };
type Ficha = {
  location: string; locationEn?: string; name: string; shortName?: string;
  role: string; roleEn?: string; dates: TextPair; years?: string; story: TextPair[];
  project?: TextPair & { title: TextPair };
  links: { name: string; en?: string; url: string }[];
};
