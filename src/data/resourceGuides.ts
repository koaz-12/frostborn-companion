import { ResourceGuideEntry } from '../types';

export const RESOURCE_GUIDES: ResourceGuideEntry[] = [
  // =========================================================================
  // TELA, CUERO Y FIBRAS (CUERDA, CUERO, TELAS, FIBRA)
  // =========================================================================
  {
    id: 'rope',
    name: 'Cuerda',
    nameEn: 'Rope',
    category: 'cloth',
    icon: '🪢',
    priority: 'keep_always',
    summary: 'Recurso multiusos esencial desde el día 1 hasta el endgame: sirve para arcos, curación, trampas, bombas de raid, estructuras y Distrito.',
    howToGet: [
      'Secador de Pieles (2 Fibras Vegetales → 1 Cuerda, 4 min)',
      'Botín común de Draugr y Gigantes (0-2 por enemigo)',
      'Cofres de zonas verdes, amarillas y rojas'
    ],
    uses: [
      {
        title: 'Curación rápida (Vendajes)',
        detail: 'Se requieren 2 Cuerdas + 4 Telas de Lino para fabricar Vendajes, indispensables en mazmorras y PvP.',
        tag: 'craft'
      },
      {
        title: 'Armas a distancia y control (Arco y Bolas)',
        detail: 'Ingrediente obligatorio para Arcos, Ballestas, Antorchas y Bolas (10 Cuerdas para inmovilizar enemigos en PvP).',
        tag: 'craft'
      },
      {
        title: 'Raids y Asedios (Bomba Nórdica y Hachas)',
        detail: 'Necesaria para fabricar Bombas Nórdicas (2 Cuerdas c/u) y Hachas de Saqueador para derribar bases.',
        tag: 'raid'
      },
      {
        title: 'Trampas defensivas de base',
        detail: 'Usada en la Mesa de Ingeniero para Trampas de Choque (3 Cuerdas) y trampas perimetrales.',
        tag: 'base'
      },
      {
        title: 'Estructuras, Estandarte y Almacenes',
        detail: 'Requerida para el Estandarte de Familia, Mochilas, Almacén de Troncos y varias mesas de trabajo.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito (Nuevo Heim)',
        detail: 'Solicitada de forma recurrente en las entregas del Carro del Transportista para subir niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Nunca tires la Cuerda ni la Fibra Vegetal. Mantén siempre al menos 2-3 stacks en cofres porque se consumen rápido en Vendajes, Bolas y piezas para el Altar.'
  },
  {
    id: 'plant_fiber',
    name: 'Fibra Vegetal',
    nameEn: 'Plant Fiber',
    category: 'cloth',
    icon: '🌿',
    priority: 'common_farm',
    summary: 'La materia prima base para fabricar Cuerda, Tela de Lino, ropa inicial y obtener Semillas para tu huerto.',
    howToGet: [
      'Recolección manual en arbustos de zonas verdes, amarillas, rojas y del Norte (no requiere herramienta)',
      'Botín básico de cofres en bosques'
    ],
    uses: [
      {
        title: 'Producción de Cuerda',
        detail: '2 Fibras Vegetales en el Secador/Curtidor producen 1 Cuerda.',
        tag: 'craft'
      },
      {
        title: 'Producción de Tela de Lino',
        detail: '2 Fibras Vegetales en el Telar producen 1 Tela de Lino.',
        tag: 'craft'
      },
      {
        title: 'Equipo y mobiliario inicial',
        detail: 'Usada para ropa básica de granjero, Hogueras, Cofres pequeños y reparaciones iniciales.',
        tag: 'base'
      },
      {
        title: 'Obtención de Semillas',
        detail: 'Al recolectar arbustos de fibra obtienes Semillas para cultivar comida infinita en el Huerto.',
        tag: 'base'
      }
    ],
    proTip: 'En lugar de guardar stacks gigantes de Fibra cruda, procésala constantemente en tu Telar y Curtidor para ahorrar espacio y tener Tela y Cuerda listas.',
    isExtra: true
  },
  {
    id: 'animal_hide',
    name: 'Piel de Animal',
    nameEn: 'Rawhide / Animal Skin',
    category: 'cloth',
    icon: '🦌',
    priority: 'keep_always',
    summary: 'Piel cruda obtenida al cazar fauna salvaje; es el único camino para producir Cuero y Tiras de Cuero en masa.',
    howToGet: [
      'Cazando lobos, ciervos, zorros, jabalíes y osos en zonas de bosque y risco',
      'Cofres de campamentos de cazadores y tumbas iniciales'
    ],
    uses: [
      {
        title: 'Fabricación de Cuero',
        detail: 'Procesada en el Secador de Pieles (Tanning Rack) para obtener Cuero curtido.',
        tag: 'craft'
      },
      {
        title: 'Armaduras y ropa de supervivencia',
        detail: 'Usada en botas, guantes, mochilas básicas y capas ligeras.',
        tag: 'craft'
      },
      {
        title: 'Estaciones de trabajo',
        detail: 'Requerida para construir y mejorar mesas relacionadas con curtido y preparación de equipo.',
        tag: 'base'
      }
    ],
    proTip: 'Deja siempre los Secadores de Pieles trabajando 24/7. El Cuero y las Tiras de Cuero son uno de los mayores cuellos de botella al fabricar armas para el Altar de Odín.',
    isExtra: true
  },
  {
    id: 'leather',
    name: 'Cuero',
    nameEn: 'Leather',
    category: 'cloth',
    icon: '🏷️',
    priority: 'keep_always',
    summary: 'Material central para armaduras verdes/azules/moradas, mochilas, escudos, sillas y subidas de Distrito.',
    howToGet: [
      'Secador de Pieles (1 Piel de Animal → 1 Cuero, 4 min)',
      'Cofres de Tumbas, Sanctum de Odín y zonas amarillas/rojas'
    ],
    uses: [
      {
        title: 'Armaduras y Mochilas',
        detail: 'Base de armaduras de cuero reforzado, acolchadas, sets de arquero/asesino y mochilas de mayor capacidad.',
        tag: 'craft'
      },
      {
        title: 'Fabricación de Tiras de Cuero',
        detail: 'Se corta en el Banco de Curtido para obtener Tiras de Cuero usadas en empuñaduras y armas.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido en grandes cantidades para subir Nuevo Heim a niveles medios y altos.',
        tag: 'district'
      },
      {
        title: 'Altar de Odín (Crafteo de donación)',
        detail: 'Necesario para fabricar armaduras verdes/azules que otorgan altos Puntos de Maestría.',
        tag: 'dungeon'
      }
    ],
    proTip: 'Guarda siempre Cuero sin cortar y solo conviértelo en Tiras de Cuero cuando vayas a craftear, así mantienes flexibilidad para el Distrito y armaduras.'
  },
  {
    id: 'leather_strips',
    name: 'Tiras de Cuero',
    nameEn: 'Leather Strips',
    category: 'cloth',
    icon: '🏷️',
    priority: 'keep_always',
    summary: 'Uno de los materiales más consumidos del juego: se usa en empuñaduras de casi todas las armas, herramientas fuertes y donaciones al Altar.',
    howToGet: [
      'Mesa de Curtido (cortando Cuero)',
      'Cofres de zonas amarillas/rojas, Tumbas y botín de saqueadores'
    ],
    uses: [
      {
        title: 'Donaciones TOP al Altar de Odín',
        detail: 'Imprescindible para fabricar Picos Fuertes (2 Tiras) y Espadas Verdes (3 Tiras), los ítems más rentables para subir clases.',
        tag: 'dungeon'
      },
      {
        title: 'Armas cuerpo a cuerpo y arcos',
        detail: 'Requeridas para hachas, espadas, lanzas, mazas, arcos compuestos y escudos reforzados.',
        tag: 'craft'
      },
      {
        title: 'Herramientas de farmeo avanzado',
        detail: 'Picos y Hachas fuertes para talar Madera Fuerte/Arce y picar Cobre/Hierro.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitadas en múltiples niveles del Distrito de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Si estás subiendo clases al nivel 3 o 4 en el Altar de Odín, las Tiras de Cuero se evaporan rápido; farmea lobos/ciervos en bosque verde mientras talas pino.'
  },
  {
    id: 'linen_cloth',
    name: 'Tela de Lino',
    nameEn: 'Fabric / Linen Cloth',
    category: 'cloth',
    icon: '🧵',
    priority: 'keep_always',
    summary: 'Tejido fundamental para curación (Vendajes), túnicas de mago/sanador, Tela Gruesa y niveles del Distrito.',
    howToGet: [
      'Telar (2 Fibras Vegetales → 1 Tela de Lino)',
      'Cofres de zonas verdes/amarillas y drops de enemigos humanoides'
    ],
    uses: [
      {
        title: 'Fabricación de Vendajes',
        detail: '4 Telas de Lino + 2 Cuerdas = 1 Vendaje. Tu fuente principal de curación constante.',
        tag: 'craft'
      },
      {
        title: 'Fabricación de Tela Gruesa',
        detail: '2 Telas de Lino en el Telar se refinan en Tela Gruesa para armaduras de mayor tier.',
        tag: 'craft'
      },
      {
        title: 'Armaduras ligeras y túnicas',
        detail: 'Base de sets de Curandero, Mago, Antorchas y capuchas.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedida en varios tramos iniciales y medios de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'No la desperdicies crafteando gorros de tela para donar al Altar (dan muy pocos puntos). Úsala en Vendajes, Tela Gruesa y requisitos del Distrito.'
  },
  {
    id: 'thick_fabric',
    name: 'Tela Gruesa',
    nameEn: 'Thick Fabric',
    category: 'cloth',
    icon: '🧵',
    priority: 'keep_always',
    summary: 'Tejido reforzado para armaduras azules y moradas, mochilas grandes, sets de invierno y Distrito de nivel medio-alto.',
    howToGet: [
      'Telar (2 Telas de Lino → 1 Tela Gruesa, 2 min)',
      'Cofres de Tumbas, Sanctum de Odín y zonas rojas'
    ],
    uses: [
      {
        title: 'Armaduras de Tier Medio y Alto',
        detail: 'Necesaria para sets azules y morados (cazador, hechicero, sets térmicos del Norte).',
        tag: 'craft'
      },
      {
        title: 'Mochilas avanzadas y bolsas',
        detail: 'Requerida en mochilas con más ranuras de inventario para farmeo y raids.',
        tag: 'craft'
      },
      {
        title: 'Mejoras de Base y Mobiliario',
        detail: 'Usada en camas, estandartes mejorados y decoraciones funcionales.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerida en cantidades crecientes a partir de niveles intermedios de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Convierte excedentes de Tela de Lino en Tela Gruesa para duplicar la eficiencia del espacio en tus cofres.'
  },

  // =========================================================================
  // METALES, CADENAS, CLAVOS Y MECANISMOS
  // =========================================================================
  {
    id: 'chain',
    name: 'Cadena de Hierro',
    nameEn: 'Chain',
    category: 'metal',
    icon: '⛓️',
    priority: 'high_value',
    summary: 'Componente metálico reforzado usado en munición naval (Bala Encadenada), equipo pesado, cofres/estaciones y mejoras del Distrito.',
    howToGet: [
      'Cofres de Sanctum de Odín, Tumbas y Sótanos',
      'Botín de gigantes, jefes y cofres de zonas rojas',
      'Crafteo avanzado en Yunque / Banco de Herrero (en recetas avanzadas)'
    ],
    uses: [
      {
        title: 'Munición naval: Bala Encadenada (Chain Shot)',
        detail: '6 Lingotes de Hierro + 1 Cadena fabrican Balas Encadenadas para destruir velas y mástiles.',
        tag: 'raid'
      },
      {
        title: 'Avance del Distrito (Nuevo Heim)',
        detail: 'Solicitada como requisito clave en varios niveles intermedios y altos del Distrito.',
        tag: 'district'
      },
      {
        title: 'Cofres reforzados y estaciones pesadas',
        detail: 'Utilizada en la construcción de estructuras pesadas, jaulas, ganchos y mejoras de campamento.',
        tag: 'base'
      },
      {
        title: 'Armas pesadas y mazas con cadena',
        detail: 'Componente de armas contundentes y equipo metálico reforzado de tier medio-alto.',
        tag: 'craft'
      }
    ],
    proTip: 'Nunca deseches Cadenas. Son relativamente raras en zonas normales y el Distrito te las pedirá en bloques cuando menos te lo esperes.'
  },
  {
    id: 'scrap_iron',
    name: 'Chatarra de Hierro',
    nameEn: 'Scrap Iron',
    category: 'metal',
    icon: '🔩',
    priority: 'keep_always',
    summary: 'Metal reciclable vital al principio y en PvP: construye mesas de trabajo iniciales, Bolas, Trampas de Choque y se puede fundir.',
    howToGet: [
      'Cofres de zonas verdes, amarillas y rojas',
      'Enemigos no-muertos, bandidos y cajas de campamento'
    ],
    uses: [
      {
        title: 'Estaciones de trabajo esenciales',
        detail: 'Requerida para construir el Telar, Secador de Pieles, Mesa de Cantero y Soporte de Troncos.',
        tag: 'base'
      },
      {
        title: 'Bolas de PvP y Trampas de Choque',
        detail: '2 Chatarras para Bolas (control de enemigos) y 3 Chatarras para Trampas de Choque en la Mesa de Ingeniero.',
        tag: 'raid'
      },
      {
        title: 'Fundición o reciclaje',
        detail: 'Puede fundirse o complementarse en recetas metálicas básicas y reparaciones menores.',
        tag: 'craft'
      }
    ],
    proTip: 'Aunque parece "basura" en el mid-game, guarda al menos 1 stack siempre para fabricar Bolas y Trampas defensivas antes de un raid.',
    isExtra: true
  },
  {
    id: 'nails',
    name: 'Clavos',
    nameEn: 'Nails',
    category: 'metal',
    icon: '🔩',
    priority: 'keep_always',
    summary: 'Indispensables para mejorar cofres, muebles, escudos verdes, ganzúas, Laboratorio y subir el Distrito.',
    howToGet: [
      'Banco de Trabajo (1 Lingote de Hierro → Clavos, 4 min)',
      'Cofres de zonas amarillas/rojas, Tumbas y Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Cofres, Paredes y Almacenamiento',
        detail: 'Imprescindibles para fabricar y mejorar Cofres Medianos, Grandes y Masivos.',
        tag: 'base'
      },
      {
        title: 'Escudos, Herramientas y Armas de Donación',
        detail: 'Usados en Picos Fuertes (2 Clavos), Escudo de Madera Reforzado (2 Clavos) y armaduras verdes/azules.',
        tag: 'craft'
      },
      {
        title: 'Muebles y Laboratorio',
        detail: 'Requeridos para la Mesa de Comedor (15 Clavos), el Laboratorio y estaciones avanzadas.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Uno de los materiales metálicos más pedidos a lo largo de los 184 niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Si encuentras Clavos en cofres, recógelos siempre: ahorran Lingotes de Hierro y tiempo de Banco de Trabajo.'
  },
  {
    id: 'forged_fasteners',
    name: 'Sujeción Forjada',
    nameEn: 'Forged Fasteners',
    category: 'metal',
    icon: '🔩',
    priority: 'high_value',
    summary: 'Pieza metálica rara NO crafteable esencial para armaduras de Placas (moradas), Mazo (Sledgehammer), Arco de Dragón y niveles altos del Distrito.',
    howToGet: [
      'No crafteable — Se obtiene en cofres del Sanctum de Odín',
      'Alijos y cofres de mazmorras o zonas de alto nivel'
    ],
    uses: [
      {
        title: 'Armaduras de Placas (Épicas Moradas)',
        detail: 'Obligatoria para craftear Yelmo, Botas, Pantalones y Coraza de Placas junto con Placas de Acero.',
        tag: 'craft'
      },
      {
        title: 'Mazo de Asedio y Arco de Dragón',
        detail: 'Requerida para el Mazo (Sledgehammer, 2 Sujeciones) que rompe muros de piedra, y armas de élite.',
        tag: 'raid'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitada en grandes cantidades en niveles medios y altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Al NO poderse fabricar, nunca tires las Sujeciones Forjadas ni las confundas con las de Hueso. Guárdalas siempre para el Distrito y equipo épico.'
  },
  {
    id: 'metal_parts',
    name: 'Piezas Metálicas',
    nameEn: 'Metal Parts',
    category: 'metal',
    icon: '🔧',
    priority: 'keep_always',
    summary: 'Componentes de precisión necesarios para Ganzúas, mecanismos de trampas, estaciones de trabajo y mejoras del Distrito.',
    howToGet: [
      'Desguace en Banco de Trabajo y cofres de mazmorras',
      'Tumbas, Sanctum de Odín y botín de zonas amarillas/rojas'
    ],
    uses: [
      {
        title: 'Fabricación de Ganzúas',
        detail: 'Componente principal para fabricar Ganzúas Simples para abrir cofres cerrados en raids y zonas.',
        tag: 'raid'
      },
      {
        title: 'Estaciones de trabajo avanzadas',
        detail: 'Usadas al construir bancos mecánicos, mesas de ingeniero y mejoras de taller.',
        tag: 'base'
      },
      {
        title: 'Trampas y equipo mecánico',
        detail: 'Piezas clave para ballestas pesadas y trampas defensivas de la base.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedidas repetidamente en los requisitos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Guarda un stock fijo para armaduras verdes y piezas de taller: las Piezas Metálicas son muy demandadas por el Distrito.'
  },
  {
    id: 'pliers',
    name: 'Alicates',
    nameEn: 'Pliers',
    category: 'metal',
    icon: '🛠️',
    priority: 'high_value',
    summary: 'Herramienta técnica clave para construir el Banco de Trabajo, reparar/fabricar piezas avanzadas y subir el Distrito.',
    howToGet: [
      'Cofres del Sanctum de Odín (Cofre de Plata y salas de herrería)',
      'Tumbas antiguas, Sótanos y Banco de Herrero avanzado (3 Lingotes de Hierro con piedra de afilar)'
    ],
    uses: [
      {
        title: 'Construcción del Banco de Trabajo',
        detail: 'Se requieren 4 Alicates (junto con Tablas de Arce, Cobre, Bloques y Aceite) para construir el Workbench.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito (Nuevo Heim)',
        detail: 'Muy solicitados en entregas grandes de niveles intermedios y altos del Distrito.',
        tag: 'district'
      },
      {
        title: 'Estaciones de herrería y reparación',
        detail: 'Usados en mejoras de yunque, mesas de armero y creación de equipo complejo.',
        tag: 'craft'
      }
    ],
    proTip: 'Prioriza guardar al menos 4 Alicates desde temprano para no quedarte atascado al construir el Banco de Trabajo.'
  },
  {
    id: 'copper_ore',
    name: 'Mineral de Cobre',
    nameEn: 'Copper Ore',
    category: 'metal',
    icon: '⛏️',
    priority: 'common_farm',
    summary: 'Primer metal raro de vetas PvP; se funde en el Horno (5 Minerales = 1 Lingote de Cobre) para armas verdes, Acero, Oricalco y Ebonita.',
    howToGet: [
      'Picando vetas de cobre en zonas PvP (Garm\'s Fangs, Desperate\'s Foothills, Northern Valley) con Pico Fuerte',
      'Cofres de zonas amarillas y Tumbas'
    ],
    uses: [
      {
        title: 'Fundición de Lingotes de Cobre',
        detail: '5 Minerales de Cobre en el Horno de Fundición producen 1 Lingote de Cobre (1 hora).',
        tag: 'craft'
      }
    ],
    proTip: 'Al requerir 5 minerales por lingote y tardar 1 hora, aprovecha cada veta que veas y lleva Pico Fuerte de repuesto.'
  },
  {
    id: 'copper_ingot',
    name: 'Lingote de Cobre',
    nameEn: 'Copper Ingot',
    category: 'metal',
    icon: '🟧',
    priority: 'keep_always',
    summary: 'Metal esencial tanto para donar al Altar (Picos Fuertes y Espadas Verdes) como para fundir Acero, Oricalco y Ebonita en el Horno Avanzado.',
    howToGet: [
      'Horno de Fundición (5 Minerales de Cobre — 1 hora)',
      'Cofres de Tumbas, Sanctum de Odín y zonas amarillas/rojas'
    ],
    uses: [
      {
        title: 'Altar de Odín (Subir Clases rápido)',
        detail: 'Ingrediente estrella de Picos Fuertes (3 Cobre) y Espadas Verdes (5 Cobre), el método #1 para farmear Puntos de Maestría.',
        tag: 'dungeon'
      },
      {
        title: 'Aleaciones Avanzadas (Acero, Oricalco y Ebonita)',
        detail: '1 Lingote de Cobre es obligatorio en el Horno Avanzado para fabricar Acero, Oricalco y Ebonita.',
        tag: 'craft'
      },
      {
        title: 'Construcción de Estaciones y Muebles',
        detail: 'Necesario para el Banco de Trabajo (2 Cobre), Lámparas y mejoras de taller.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerido en muchos niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Si buscas subir clases al nivel 3 rápido, convierte tus Lingotes de Cobre en Picos Fuertes (6 pts por lingote) sin descuidar tu reserva para Acero y Distrito.'
  },
  {
    id: 'iron_ore',
    name: 'Mineral de Hierro',
    nameEn: 'Iron Ore',
    category: 'metal',
    icon: '⛏️',
    priority: 'keep_always',
    summary: 'Mineral clave del mid-game; base de Lingotes de Hierro, Placas, Clavos, Acero y todo el arsenal de raid.',
    howToGet: [
      'Riscos Rojos, Minas Subterráneas y Zonas del Norte (requiere Pico de Hierro/Fuerte)',
      'Cofres de Tumbas y eventos de minas'
    ],
    uses: [
      {
        title: 'Fundición de Lingotes de Hierro',
        detail: '2 Minerales de Hierro en el Horno producen 1 Lingote de Hierro.',
        tag: 'craft'
      },
      {
        title: 'Requisitos puntuales de Distrito',
        detail: 'Base para transformar en todos los derivados de hierro que exige Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Lleva siempre 2 picos fuertes y comida/vendas cuando vayas a Risco Rojo; el hierro es uno de los recursos más disputados en PvP.'
  },
  {
    id: 'iron_ingot',
    name: 'Lingote de Hierro',
    nameEn: 'Iron Ingot',
    category: 'metal',
    icon: '⬜',
    priority: 'keep_always',
    summary: 'Columna vertebral del mid/late-game: produce Placas, Clavos, Sujeciones, Acero, Arcos, Trampas, Balas y equipo fuerte.',
    howToGet: [
      'Horno de Fundición (2 Minerales de Hierro en 4 min, o 4 Chatarras de Hierro en 2m 40s)',
      'Cofres de Sanctum de Odín, Tumbas y zonas rojas'
    ],
    uses: [
      {
        title: 'Derivados metálicos (Placas, Clavos y Acero)',
        detail: '1 Lingote = 1 Placa de Hierro (1 h) o Clavos (4 min); 1 Lingote también entra en cada Lingote de Acero.',
        tag: 'craft'
      },
      {
        title: 'Armas, Ganzúas y Munición',
        detail: 'Ganzúa Simple (4 Hierro), Arcos (1 Hierro), Trampas de Choque (3 Hierro), armaduras Raiding/Cuero y armas azules.',
        tag: 'raid'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido constantemente en grandes cantidades en Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Nunca dejes el Horno apagado si tienes Mineral o Chatarra de Hierro: 4 Chatarras también te dan 1 Lingote de Hierro.'
  },
  {
    id: 'iron_plate',
    name: 'Placa de Hierro',
    nameEn: 'Iron Plate',
    category: 'metal',
    icon: '🛡️',
    priority: 'keep_always',
    summary: 'Lámina metálica clave para armaduras de élite (Instigador, etc.), cofres reforzados, estaciones y niveles del Distrito.',
    howToGet: [
      'Banco de Trabajo (1 Lingote de Hierro → 1 Placa de Hierro, 1 hora)',
      'Cofres del Sanctum de Odín y Tumbas'
    ],
    uses: [
      {
        title: 'Armaduras y Escudos Avanzados',
        detail: 'Requerida en piezas como Armadura de Instigador y escudos pesados.',
        tag: 'craft'
      },
      {
        title: 'Cofres y Estaciones de Base',
        detail: 'Usada para reforzar almacenamiento y estructuras del campamento.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitada en muchos niveles medios-altos del Distrito.',
        tag: 'district'
      }
    ],
    proTip: 'Como cada Placa tarda 1 hora completa en el Banco de Trabajo, ponlas a fabricar antes de desconectarte o dormir.'
  },
  {
    id: 'steel_ingot',
    name: 'Lingote de Acero',
    nameEn: 'Steel Ingot',
    category: 'metal',
    icon: '⛓️',
    priority: 'high_value',
    summary: 'Aleación avanzada hecha en Horno Avanzado; base de Placas de Acero, Picos de Acero, Cofres Grandes y Ganzúas Maestras.',
    howToGet: [
      'Horno Avanzado (1 Lingote de Estaño + 1 Lingote de Hierro + 1 Lingote de Cobre + 2 Carbón Vegetal — 1h 30m)',
      'Cofres de Oro/Plata del Sanctum de Odín y Jefes'
    ],
    uses: [
      {
        title: 'Placas de Acero y Picos de Acero',
        detail: '1 Lingote de Acero = 1 Placa de Acero (1h 30m); 10 Lingotes de Acero para Pico de Acero.',
        tag: 'craft'
      },
      {
        title: 'Cofres Grandes y Ganzúas Maestras',
        detail: '2 Acero por cada Cofre Grande y 1-3 Acero para Ganzúas de ladrón/maestras.',
        tag: 'raid'
      }
    ],
    proTip: 'No gastes Lingotes de Acero en armas que puedes saquear en Odín; resérvalos para Cofres Grandes, Placas de Acero y Ganzúas.'
  },
  {
    id: 'steel_plate',
    name: 'Placa de Acero',
    nameEn: 'Steel Plate',
    category: 'metal',
    icon: '🛡️',
    priority: 'high_value',
    summary: 'Blindaje de élite utilizado para Paredes Nivel 4 (Hierro), Cofres Masivos, Sets Pesados/Placas y Distrito.',
    howToGet: [
      'Banco de Trabajo (1 Lingote de Acero → 1 Placa de Acero, 1h 30m)',
      'Cofres de Oro del Sanctum de Odín y Alijos de Eventos'
    ],
    uses: [
      {
        title: 'Muros Nivel 4 (Hierro: 20 Placas de Acero)',
        detail: 'Junto a 15 Placas de Estaño blinda tu base al nivel 4, obligando al enemigo a gastar Bombas Nórdicas.',
        tag: 'base'
      },
      {
        title: 'Cofres Masivos y Armaduras Épicas',
        detail: '15 Placas de Acero para Cofre Masivo; 1 Placa por pieza en sets Pesado y de Placas.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerida en los tramos finales del Distrito de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Prioriza blindar primero el núcleo central (cuarto de cofres de valor) con 20 Placas de Acero antes que paredes exteriores.'
  },
  {
    id: 'tin_ingot',
    name: 'Lingote de Estaño',
    nameEn: 'Tin Ingot',
    category: 'metal',
    icon: '⬜',
    priority: 'high_value',
    summary: 'Metal clave fundido a partir de Varillas de Estaño; obligatorio para Acero, Oricalco, Ebonita, Placas de Estaño y sets Pesados.',
    howToGet: [
      'Horno de Fundición (2 Varillas de Estaño → 1 Lingote de Estaño, 26m 40s)',
      'Cofres de Tumbas y Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Aleaciones del Horno Avanzado',
        detail: 'Necesitas 1 Lingote de Estaño por cada Lingote de Acero, Oricalco o Ebonita.',
        tag: 'craft'
      },
      {
        title: 'Placas de Estaño y Armaduras Pesadas',
        detail: '1 Estaño = 1 Placa de Estaño (1 h); 1 Estaño por pieza en Set Pesado (Yelmo, Peto, Pantalones, Botas).',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido en numerosos niveles medios y avanzados de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'El Estaño NO se pica en minas: guarda todas las Varillas de Estaño de Odín/Tesorerías y fúndelas de 2 en 2.'
  },
  {
    id: 'tin_rod',
    name: 'Varilla de Estaño',
    nameEn: 'Tin Rod',
    category: 'metal',
    icon: '🥢',
    priority: 'high_value',
    summary: 'Pieza metálica de mazmorra cuya función principal es fundirse en Lingotes de Estaño (2 Varillas = 1 Lingote) y subir el Distrito.',
    howToGet: [
      'Cofres del Sanctum de Odín y Tesorerías (Común, Noble y Real)',
      'Cofres de Tumbas y botín de eventos'
    ],
    uses: [
      {
        title: 'Fundición de Lingotes de Estaño',
        detail: '2 Varillas de Estaño en el Horno de Fundición producen 1 Lingote de Estaño (26m 40s).',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerida en cantidades específicas en niveles medios-altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'No fundas todas tus Varillas de Estaño de golpe sin revisar si el próximo nivel de tu Distrito te pide Varillas sin fundir.'
  },
  {
    id: 'tin_plate',
    name: 'Placa de Estaño',
    nameEn: 'Tin Plate',
    category: 'metal',
    icon: '🛡️',
    priority: 'craft_on_demand',
    summary: 'Lámina de estaño indispensable para Paredes Nivel 4 (Hierro), Mazo (Sledgehammer) y mejoras de estaciones.',
    howToGet: [
      'Banco de Trabajo (1 Lingote de Estaño → 1 Placa de Estaño, 1 hora)',
      'Cofres de mazmorras y eventos'
    ],
    uses: [
      {
        title: 'Muros Nivel 4 (15 Placas de Estaño)',
        detail: 'Junto con 20 Placas de Acero, cada muro Nivel 4 requiere 15 Placas de Estaño.',
        tag: 'base'
      },
      {
        title: 'Mazo de Asedio (Sledgehammer)',
        detail: 'Se requieren 2 Placas de Estaño (junto a Oricalco y Tablas de Arce) para fabricar el Mazo.',
        tag: 'raid'
      }
    ],
    proTip: 'Mantenlas como Lingotes de Estaño hasta saber si vas a fundir Acero/Oricalco o subir paredes a Nivel 4.',
    isExtra: true
  },
  {
    id: 'orichalcum_ore',
    name: 'Mineral de Oricalco',
    nameEn: 'Orichalcum Ore',
    category: 'metal',
    icon: '❇️',
    priority: 'high_value',
    summary: 'Mineral legendario verde brillante de zonas endgame; base para fundir Lingotes de Oricalco y fabricar el Mazo (Sledgehammer).',
    howToGet: [
      'Grietas de Helheim (Helheim Rifts) y zonas de máximo peligro del Norte',
      'Cofres de élite y recompensas de temporada'
    ],
    uses: [
      {
        title: 'Fundición de Lingotes de Oricalco',
        detail: '1 Mineral de Oricalco + 1 Estaño + 1 Cobre + 3 Carbón en Horno Avanzado = 1 Lingote de Oricalco.',
        tag: 'craft'
      },
      {
        title: 'Mazo de Asedio (Sledgehammer)',
        detail: 'Requiere 6 Minerales de Oricalco crudos (sin fundir) junto con Tablas de Arce y Placas de Estaño.',
        tag: 'raid'
      }
    ],
    proTip: 'Guarda al menos 6 Minerales sin fundir si planeas craftear un Mazo para derribar muros de piedra en raids.'
  },
  {
    id: 'orichalcum_ingot',
    name: 'Lingote de Oricalco',
    nameEn: 'Orichalcum Ingot',
    category: 'metal',
    icon: '💚',
    priority: 'high_value',
    summary: 'Metal legendario de máxima dureza; ingrediente obligatorio de la Bomba Nórdica y equipo endgame.',
    howToGet: [
      'Horno Avanzado (1 Lingote de Estaño + 1 Mineral de Oricalco + 1 Lingote de Cobre + 3 Carbón — 1h 30m)',
      'Cofres legendarios de Odín y eventos'
    ],
    uses: [
      {
        title: 'Bomba Nórdica (Raids T4/T5)',
        detail: 'Cada Bomba Nórdica requiere 2 Lingotes de Oricalco para reventar muros de Hierro y Hierro Fortificado.',
        tag: 'raid'
      },
      {
        title: 'Equipo Legendario',
        detail: 'Base de armas y herramientas míticas de máximo tier en Frostborn.',
        tag: 'craft'
      }
    ],
    proTip: 'Es uno de los lingotes más caros del juego: protégelo en tu bóveda más segura y úsalo exclusivamente para Bombas Nórdicas o equipo mítico.'
  },
  {
    id: 'silver',
    name: 'Monedas de Plata',
    nameEn: 'Silver Coins',
    category: 'special',
    icon: '🪙',
    priority: 'keep_always',
    summary: 'Moneda principal de Nuevo Heim: paga el mercado, reinicios, impuestos del Distrito, compras en la ciudad y entregas de nivel.',
    howToGet: [
      'Impuesto diario de tu Distrito (crece al subir Nuevo Heim)',
      'Misiones diarias de la Taberna y Torneos',
      'Cofres de Mazmorras, Tumbas y comercio'
    ],
    uses: [
      {
        title: 'Compras en Nuevo Heim',
        detail: 'Compra de ítems diarios, planos, llaves o consumibles a los mercaderes de la ciudad.',
        tag: 'trade'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Muchos niveles de Nuevo Heim piden Monedas de Plata directas.',
        tag: 'district'
      }
    ],
    proTip: 'Subir tu Distrito aumenta tus monedas diarias pasivas de impuestos: invertir plata temprano en Nuevo Heim se paga solo con el tiempo.'
  },
  {
    id: 'gold_ore',
    name: 'Mineral de Oro',
    nameEn: 'Gold Ore',
    category: 'metal',
    icon: '⛏️',
    priority: 'high_value',
    summary: 'Mineral raro de zonas avanzadas del Norte que se funde en Lingotes de Oro.',
    howToGet: [
      'Vetas de oro en Tierras del Norte y Minas Profundas',
      'Cofres de eventos y recompensas de temporada'
    ],
    uses: [
      {
        title: 'Fundición de Lingotes de Oro',
        detail: 'Se funde en el Horno Avanzado para producir Lingotes de Oro.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Necesario en su forma refinada para tramos avanzados de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Las zonas del Norte son PvP intenso: si encuentras vetas de oro, asegúrate de tener poción de velocidad o escolta familiar.'
  },
  {
    id: 'gold_ingot',
    name: 'Lingote de Oro',
    nameEn: 'Gold Ingot',
    category: 'metal',
    icon: '🥇',
    priority: 'high_value',
    summary: 'Metal precioso endgame usado en niveles altos del Distrito, equipo legendario y comercio de alto valor.',
    howToGet: [
      'Horno Avanzado (Mineral de Oro)',
      'Cofres de Oro de Odín y eventos de temporada'
    ],
    uses: [
      {
        title: 'Avance del Distrito (Endgame)',
        detail: 'Exigido en niveles altos de Nuevo Heim para edificios nobles y mejoras mayores.',
        tag: 'district'
      },
      {
        title: 'Crafteo Legendario y Trueque',
        detail: 'Usado en equipo dorado y como divisa de intercambio entre jugadores veteranos.',
        tag: 'trade'
      }
    ],
    proTip: 'Almacénalo siempre en el cofre más blindado de tu base (tras muros de piedra/acero).'
  },
  {
    id: 'ebonite_ingot',
    name: 'Lingote de Ebonita',
    nameEn: 'Ebonite Ingot',
    category: 'rare',
    icon: '🖤',
    priority: 'high_value',
    summary: 'Metal oscuro de máximo prestigio; imprescindible para el Laboratorio, armas/armaduras legendarias y Distrito endgame.',
    howToGet: [
      'Horno Avanzado (1 Estaño + 1 Mineral de Ebonita + 1 Cobre + 4 Carbón — 1h 30m)',
      'Sanctum de Odín (Hard Mode / Cofre de Oro / La Forja) y eventos'
    ],
    uses: [
      {
        title: 'Construcción del Laboratorio',
        detail: 'Componente obligatorio junto a Lacre, Azufre y Tablas de Roble/Arce para levantar el Laboratorio.',
        tag: 'base'
      },
      {
        title: 'Equipo Legendario (Endgame)',
        detail: 'Ingrediente de las armas y armaduras más poderosas del juego.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito (Niveles 100+)',
        detail: 'Pedido en tramos superiores de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Uno de los metales más valiosos de todo Frostborn. Nunca lo arriesgues en mochila ni lo gastes sin planificar antes.'
  },

  // =========================================================================
  // MADERAS Y CARBÓN
  // =========================================================================
  {
    id: 'pine_log',
    name: 'Tronco de Pino',
    nameEn: 'Pine Log',
    category: 'wood',
    icon: '🪵',
    priority: 'common_farm',
    summary: 'El recurso más versátil del juego: produce Tablas, Carbón Vegetal, muros iniciales, herramientas, armas básicas y combustible.',
    howToGet: [
      'Talando pinos en Bosques Verdes, Amarillos y Rojos',
      'Recolección rápida del suelo en zonas iniciales'
    ],
    uses: [
      {
        title: 'Tablas de Pino',
        detail: 'Procesado en el Banco de Carpintero para obtener Tablas de Pino.',
        tag: 'craft'
      },
      {
        title: 'Carbón Vegetal (Mejor combustible)',
        detail: 'Quemado en la Carbonera produce Carbón Vegetal, mucho más eficiente que quemar troncos directos.',
        tag: 'craft'
      },
      {
        title: 'Muros, Suelos y Cofres Nivel 1',
        detail: 'Base para expandir el piso de toda tu base y levantar defensas iniciales.',
        tag: 'base'
      },
      {
        title: 'Antorchas y Herramientas básicas',
        detail: '2 Troncos de Pino para Antorchas, además de picos, hachas y lanzas de farmeo.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido en los primeros niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Convierte tus troncos en Tablas y luego quema Tablas/Troncos en la Carbonera para tener combustible infinito para tus Hornos.'
  },
  {
    id: 'planks',
    name: 'Tablas de Pino',
    nameEn: 'Pine Plank',
    category: 'wood',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Madera procesada indispensable para muros Nivel 2, cofres, Picos Fuertes, Arcos, Escudos Verdes y el Distrito.',
    howToGet: [
      'Banco de Carpintero (1 Tronco de Pino → 1 Tabla de Pino, 4 min)',
      'Cofres de zonas verdes y amarillas'
    ],
    uses: [
      {
        title: 'Altar de Odín (Picos y Escudos)',
        detail: '6 Tablas por Pico Fuerte y 8 Tablas por Escudo Verde: vitales para subir clases rápido.',
        tag: 'dungeon'
      },
      {
        title: 'Muros y Suelos Nivel 2',
        detail: 'Necesarias para subir tu base a madera reforzada y construir cofres medianos.',
        tag: 'base'
      },
      {
        title: 'Arcos, Lanzas y Estaciones',
        detail: '3 Tablas por Arco, además de casi todas las mesas de trabajo iniciales y medias.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitadas en muchísimos niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Mantén ambos Bancos de Carpintero activos siempre: las Tablas de Pino se consumen en absolutamente todo.'
  },
  {
    id: 'strong_wood',
    name: 'Madera Fuerte',
    nameEn: 'Sturdy Pine Wood / Strong Wood',
    category: 'wood',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Madera resistente del Norte y bosques avanzados para mejoras de muros, armas de mayor durabilidad y Distrito.',
    howToGet: [
      'Bosques del Norte, zonas nevadas y bosques rojos (con Hacha Fuerte)',
      'Cofres de zonas avanzadas y eventos'
    ],
    uses: [
      {
        title: 'Refuerzo de Base y Estaciones',
        detail: 'Usada en mejoras estructurales de paredes, puertas reforzadas y mobiliario pesado.',
        tag: 'base'
      },
      {
        title: 'Armas y Escudos resistentes',
        detail: 'Astas y marcos de armas/escudos azules y morados.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedida en niveles medios y altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Lleva siempre un Hacha Fuerte de repuesto cuando salgas a farmear madera en zonas rojas o del Norte.'
  },
  {
    id: 'maple_log',
    name: 'Tronco de Arce',
    nameEn: 'Maple Log',
    category: 'wood',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Madera roja de alto nivel; se procesa en Tablas de Arce para Banco de Trabajo, muros Nivel 3, cofres grandes y Distrito.',
    howToGet: [
      'Arboledas Rojas y Tierras Altas del Norte (requiere Hacha de Hierro/Fuerte)',
      'Cofres de Tumbas, Sanctum de Odín y eventos'
    ],
    uses: [
      {
        title: 'Producción de Tablas de Arce',
        detail: 'Se sierra en el Banco de Carpintero para obtener Tablas de Arce.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerido tanto en troncos como en tablas para Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Los árboles de Arce se distinguen fácilmente por su follaje rojizo/naranja en zonas rojas y del Norte.'
  },
  {
    id: 'maple_plank',
    name: 'Tablas de Arce',
    nameEn: 'Maple Plank',
    category: 'wood',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Madera refinada clave para muros de piedra (Nvl 3), Banco de Trabajo, Mesa de Comedor, cofres grandes y Distrito.',
    howToGet: [
      'Banco de Carpintero (3 Troncos de Arce → 1 Tabla de Arce, 20 min)',
      'Cofres del Sanctum de Odín y Tumbas'
    ],
    uses: [
      {
        title: 'Muros de Piedra (Nivel 3)',
        detail: 'Junto a Bloques de Piedra, las Tablas de Arce son obligatorias para proteger tu base contra hachas simples.',
        tag: 'base'
      },
      {
        title: 'Banco de Trabajo y Muebles',
        detail: '6 Tablas de Arce para el Workbench y 12 Tablas de Arce para la Mesa de Comedor.',
        tag: 'base'
      },
      {
        title: 'Cofres Grandes y Armas',
        detail: 'Imprescindibles para expandir almacenamiento y fabricar arcos/bastones avanzados.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Uno de los recursos más demandados a partir de nivel 30+ del Distrito.',
        tag: 'district'
      }
    ],
    proTip: 'Si quieres evitar que te raideen fácil, dedica tus primeras Tablas de Arce a subir a Nivel 3 el cuarto donde guardas tus cofres principales.'
  },
  {
    id: 'oak_log',
    name: 'Tronco de Árbol Antiguo',
    nameEn: 'Ancient Tree Log / Yew Log',
    category: 'wood',
    icon: '🪵',
    priority: 'high_value',
    summary: 'Madera mística rara que se procesa en Tablas de Tejo / Árbol Antiguo para el Laboratorio, armas épicas y Distrito.',
    howToGet: [
      'Zonas avanzadas del Norte y eventos especiales de bosque',
      'Cofres de jefes de mazmorra y recompensas de temporada'
    ],
    uses: [
      {
        title: 'Tablas de Tejo / Árbol Antiguo',
        detail: 'Se procesan en el Banco de Carpintero avanzado para obtener Tablas de Tejo.',
        tag: 'craft'
      },
      {
        title: 'Laboratorio y Estructuras Endgame',
        detail: 'Base de madera para mejoras de base de máximo nivel.',
        tag: 'base'
      }
    ],
    proTip: 'No los uses jamás como combustible; son extremadamente escasos y valiosos para el late-game.',
    isExtra: true
  },
  {
    id: 'yew_planks',
    name: 'Tablas de Tejo',
    nameEn: 'Ancient Tree Plank / Yew Plank',
    category: 'wood',
    icon: '🪵',
    priority: 'high_value',
    summary: 'Tablas de madera antigua para mejoras de élite, arcos/bastones legendarios, Laboratorio y niveles altos del Distrito.',
    howToGet: [
      'Banco de Carpintero T3 (Troncos de Árbol Antiguo / Tejo)',
      'Cofres de Oro de Odín y eventos de temporada'
    ],
    uses: [
      {
        title: 'Laboratorio y Cofres Masivos',
        detail: 'Requeridas en estructuras avanzadas de base y almacenamiento máximo.',
        tag: 'base'
      },
      {
        title: 'Armas de Rango y Bastones Épicos',
        detail: 'Usadas en arcos, ballestas y bastones mágicos de tier alto.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito (Alto Nivel)',
        detail: 'Pedidas en tramos avanzados de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Guárdalas para el Distrito y mejoras definitivas de base antes de gastarlas en armas crafteables.'
  },
  {
    id: 'charcoal',
    name: 'Carbón Vegetal',
    nameEn: 'Charcoal',
    category: 'wood',
    icon: '⬛',
    priority: 'keep_always',
    summary: 'El mejor combustible del juego para Hornos y fogatas, e ingrediente obligatorio para fundir Acero, Oricalco y Ebonita.',
    howToGet: [
      'Hoguera / Campfire (1 Tronco de Pino → 1 Carbón, o 1 Tabla de Pino → 2 Carbón)',
      'Cofres de zonas de recursos'
    ],
    uses: [
      {
        title: 'Combustible Óptimo para Hornos',
        detail: 'Quema mucho más tiempo que la madera cruda al fundir Hierro, Cobre y Estaño.',
        tag: 'base'
      },
      {
        title: 'Aleaciones en Horno Avanzado',
        detail: 'Pide 2 Carbón por cada Lingote de Acero, 3 por Oricalco y 4 por Ebonita.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitado en varios niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Sierra tus Troncos en Tablas de Pino (1:1) y quema las Tablas en la Hoguera: cada Tabla rinde 2 Carbones (el doble que quemar troncos directos).'
  },

  // =========================================================================
  // PIEDRAS Y CONSTRUCCIÓN
  // =========================================================================
  {
    id: 'limestone',
    name: 'Piedra Caliza',
    nameEn: 'Limestone',
    category: 'stone',
    icon: '🪨',
    priority: 'common_farm',
    summary: 'Piedra básica para fabricar Bloques de Piedra, herramientas iniciales, estaciones de trabajo y subir el Distrito.',
    howToGet: [
      'Picando rocas en Riscos Verdes, Amarillos y zonas de bosque',
      'Recolección directa del suelo en zonas iniciales'
    ],
    uses: [
      {
        title: 'Bloques de Piedra',
        detail: 'Procesada en la Mesa de Cantero para obtener Bloques de Piedra.',
        tag: 'craft'
      },
      {
        title: 'Estaciones y Hornos',
        detail: 'Base para construir Hornos de Fundición, Hogueras, Pozo y mesas de inicio.',
        tag: 'base'
      },
      {
        title: 'Herramientas básicas',
        detail: 'Hachas y picos de piedra para farmeo económico sin gastar cobre ni hierro.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerida en los primeros niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Al igual que los troncos, conviértela en Bloques de Piedra apenas llegues a base para ahorrar espacio y acelerar muros Nvl 3.'
  },
  {
    id: 'stone_blocks',
    name: 'Bloques de Piedra',
    nameEn: 'Stone Block',
    category: 'stone',
    icon: '🧱',
    priority: 'keep_always',
    summary: 'Material de construcción esencial para Muros Nivel 3 (anti-hachas), Banco de Trabajo, estaciones y el Distrito.',
    howToGet: [
      'Mesa de Cantero (2 Piedras Calizas → 1 Bloque de Piedra, 4 min)',
      'Cofres de zonas amarillas y rojas'
    ],
    uses: [
      {
        title: 'Muros de Piedra (Nivel 3: 20 Bloques)',
        detail: 'La barrera clave para frenar raids con hachas: obliga al atacante a usar Mazo (Sledgehammer).',
        tag: 'base'
      },
      {
        title: 'Banco de Trabajo y Horno Avanzado',
        detail: 'El Workbench pide 8 Bloques de Piedra y el Horno Avanzado pide 20 Bloques.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Uno de los materiales más pedidos en todo el progreso de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Mantén tus Mesas de Cantero trabajando sin parar hasta tener al menos 2 anillos de muros de piedra alrededor de tus cofres.'
  },

  // =========================================================================
  // HUESO Y SUJECIÓN DE HUESO
  // =========================================================================
  {
    id: 'bone',
    name: 'Hueso',
    nameEn: 'Bone',
    category: 'special',
    icon: '🦴',
    priority: 'keep_always',
    summary: 'Drop de enemigos y fauna usado para fabricar Sujeciones de Hueso, Maza de Hueso, Mesa de Comedor y objetos rituales.',
    howToGet: [
      'Esqueletos, Draugr y jefes en Tumbas y Sanctum de Odín',
      'Caza de lobos y osos en bosques'
    ],
    uses: [
      {
        title: 'Sujeción de Hueso',
        detail: 'Se procesa para obtener Sujeciones de Hueso, usadas en arcos, bolas y equipo.',
        tag: 'craft'
      },
      {
        title: 'Mesa de Comedor y Mobiliario',
        detail: 'La Mesa de Comedor requiere 5 Huesos (junto a Tablas de Arce, Clavos y Lacre).',
        tag: 'base'
      },
      {
        title: 'Armas tribales (Maza de Hueso)',
        detail: 'Componente de armas contundentes de inicio/medio juego.',
        tag: 'craft'
      }
    ],
    proTip: 'Si farmeas Tumbas con frecuencia, acumularás huesos rápido: guarda 1-2 stacks para muebles y Sujeciones de Hueso.',
    isExtra: true
  },
  {
    id: 'bone_fastener',
    name: 'Sujeción de Hueso',
    nameEn: 'Bone Fastener',
    category: 'special',
    icon: '🦴',
    priority: 'keep_always',
    summary: 'Atadura artesanal clave para Arcos, Bolas de PvP, armaduras ligeras y requisitos del Distrito.',
    howToGet: [
      'Cofres de Tumbas, Criptas de Esqueletos y Sanctum de Odín',
      'Crafteo a partir de Huesos y Tiras/Cuerda'
    ],
    uses: [
      {
        title: 'Arcos y Armas a distancia',
        detail: 'Cada Arco estándar pide 3 Sujeciones de Hueso para ensamblarse.',
        tag: 'craft'
      },
      {
        title: 'Bolas de PvP (Control de masas)',
        detail: '2 Sujeciones de Hueso + 10 Cuerdas + 2 Chatarras = Bolas que inmovilizan al enemigo 5 segundos.',
        tag: 'raid'
      },
      {
        title: 'Armaduras ligeras y Distrito',
        detail: 'Usada en piezas de cuero/hueso y solicitada en varios niveles de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'No las confundas con las Sujeciones Forjadas (de metal). Las de Hueso son súper útiles para fabricar Bolas baratas para PvP.'
  },

  // =========================================================================
  // ALQUIMIA, ACEITES, RESINA, LACRE Y POCIONES
  // =========================================================================
  {
    id: 'oil',
    name: 'Aceite',
    nameEn: 'Oil',
    category: 'rare',
    icon: '🫙',
    priority: 'keep_always',
    summary: 'Recurso utilitario vital para construir el Banco de Trabajo, Mezcla Explosiva, el Baño, Antorchas, Timón y Maniquí de Armadura.',
    howToGet: [
      'Cofres de zonas amarillas y rojas',
      'Tumbas antiguas, Sótanos y Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Mezcla Explosiva (Raids)',
        detail: 'Necesitas 2 Aceites por cada Mezcla Explosiva para fabricar Bombas Nórdicas.',
        tag: 'raid'
      },
      {
        title: 'Banco de Trabajo y Estructuras',
        detail: 'Necesitas 4 Aceites para el Banco de Trabajo, además de recetas del Baño, Timón y Maniquí de Armadura.',
        tag: 'base'
      },
      {
        title: 'Antorchas y Alquimia',
        detail: '1 Aceite para Antorchas y componente de objetos arrojadizos.',
        tag: 'craft'
      }
    ],
    proTip: 'No tires el Aceite pensando que solo sirve para Antorchas: te hará falta para el Banco de Trabajo y mejoras clave de la base.',
    isExtra: true
  },
  {
    id: 'spirits',
    name: 'Alcohol / Licor',
    nameEn: 'Spirits / Spirit',
    category: 'rare',
    icon: '🍶',
    priority: 'keep_always',
    summary: 'Base líquida esencial de Alquimia y Raids en Frostborn: indispensable para Mezcla Explosiva, Bombas Curativas y pociones de PvP.',
    howToGet: [
      'Mesa de Alquimia / Destilería (fermentación de bayas/cultivos)',
      'Cofres de Sanctum de Odín, Tumbas y zonas amarillas/rojas'
    ],
    uses: [
      {
        title: 'Pociones de Combate (PvP / Jefes)',
        detail: 'Obligatorio para Poción Berserk (3), Velocidad (2), Armadura (2), Disipar (5) y Bomba Curativa (3).',
        tag: 'alchemy'
      },
      {
        title: 'Mezcla Explosiva (Raids)',
        detail: 'Se requieren 4 botellas de Alcohol por cada Mezcla Explosiva (para Bombas Nórdicas).',
        tag: 'raid'
      },
      {
        title: 'Curación y resistencia al frío',
        detail: 'Base de infusiones médicas y bebidas térmicas para zonas nevadas del Norte.',
        tag: 'alchemy'
      }
    ],
    proTip: 'Guarda siempre cada botella de Alcohol/Spirit que encuentres: cuando empieces a hacer PvP o Hard Mode de Odín lo gastarás por docenas.',
    isExtra: true
  },
  {
    id: 'empty_flask',
    name: 'Frasco Vacío',
    nameEn: 'Empty Flask',
    category: 'special',
    icon: '🧪',
    priority: 'keep_always',
    summary: 'Recipiente reutilizable para recoger agua en el Pozo, preparar todas las pociones alquímicas y construir el Laboratorio.',
    howToGet: [
      'Al beber Agua o usar pociones (el frasco vacío suele quedar en tu inventario)',
      'Cofres de zonas verdes, amarillas y mesas de alquimia'
    ],
    uses: [
      {
        title: 'Recolección de Agua',
        detail: 'Se llena en el Pozo de Agua o Colector de Lluvia para obtener Frascos de Agua.',
        tag: 'base'
      },
      {
        title: 'Construcción del Laboratorio',
        detail: 'Requerido en la receta de mejora del Laboratorio de tu base.',
        tag: 'base'
      },
      {
        title: 'Envase de Alquimia',
        detail: 'Necesario (lleno de agua) para absolutamente todas las pociones y bombas curativas.',
        tag: 'alchemy'
      }
    ],
    proTip: '¡No borres tus Frascos Vacíos al beber agua! Devuélvelos al Pozo de tu base para tener agua y pociones infinitas.',
    isExtra: true
  },
  {
    id: 'flask_of_water',
    name: 'Frasco de Agua',
    nameEn: 'Flask of Water',
    category: 'consumable',
    icon: '💧',
    priority: 'common_farm',
    summary: 'Hidratación esencial para sobrevivir y base de cada poción de la Mesa de Alquimia y cocina.',
    howToGet: [
      'Pozo de Agua de la base (llenando Frascos Vacíos)',
      'Cofres de zonas iniciales y misiones diarias'
    ],
    uses: [
      {
        title: 'Ingrediente de Pociones',
        detail: '1 Frasco para Berserk/Velocidad/Armadura/Bomba Curativa y 10 Frascos para Poción de Disipar.',
        tag: 'alchemy'
      },
      {
        title: 'Cocina y Sopas',
        detail: 'Usado en el Caldero para sopas que restauran salud, sed y hambre.',
        tag: 'craft'
      },
      {
        title: 'Supervivencia',
        detail: 'Mantiene la sed llena en sesiones largas de farmeo y Sanctum de Odín.',
        tag: 'dungeon'
      }
    ],
    proTip: 'Construye el Pozo apenas puedas y deja siempre 1 stack de Frascos de Agua al lado de tu Mesa de Alquimia.',
    isExtra: true
  },
  {
    id: 'resin',
    name: 'Resina',
    nameEn: 'Resin',
    category: 'rare',
    icon: '🍯',
    priority: 'high_value',
    summary: 'Savia rara muy demandada: sirve para Trampas de Choque, Frasco de Fuego, armas verdes/moradas, Almacén de Troncos y Distrito.',
    howToGet: [
      'Drop aleatorio al talar árboles en Bosques Amarillos y Rojos',
      'Cofres del Sanctum de Odín (Cofre de Plata) y Tumbas'
    ],
    uses: [
      {
        title: 'Armas y Trampas especiales',
        detail: 'Usada en Ballesta de las Sombras (5 Resina), Garrote con Púas (3), Daga Ritual (2), Frasco de Fuego (3) y Trampa de Choque (1).',
        tag: 'raid'
      },
      {
        title: 'Estructuras y Mobiliario',
        detail: 'Necesaria para el Almacén de Troncos, Timón del Barco y Maniquí de Armadura.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Muy solicitada en proyectos y niveles medios-altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Guarda TODA la Resina que consigas. No se puede fabricar y cuando el Distrito o la Ballesta de las Sombras la piden ahorra horas de tala.'
  },
  {
    id: 'varnish',
    name: 'Barniz',
    nameEn: 'Varnish',
    category: 'rare',
    icon: '🧴',
    priority: 'high_value',
    summary: 'Acabado raro NO crafteable hallado en el Sanctum de Odín y Tierras del Norte; usado en armas épicas (Bastón de Fresno) y el Distrito.',
    howToGet: [
      'No crafteable — Cofres del Sanctum de Odín',
      'Cofres de las Tierras del Norte (Valle del Norte / Páramo del Norte)'
    ],
    uses: [
      {
        title: 'Avance del Distrito',
        detail: 'Solicitado en varios niveles avanzados de Nuevo Heim.',
        tag: 'district'
      },
      {
        title: 'Armas Épicas y Estaciones',
        detail: 'Usado en Bastón de Fresno (2 Barniz), muebles y mejoras avanzadas.',
        tag: 'craft'
      }
    ],
    proTip: 'Al no poder fabricarse en mesas, guarda todo el Barniz que saques en Odín o el Norte bajo llave para tu Distrito.'
  },
  {
    id: 'sealing_wax',
    name: 'Lacre',
    nameEn: 'Sealing Wax',
    category: 'rare',
    icon: '🕯️',
    priority: 'high_value',
    summary: 'Recurso alquímico premium: obligatorio para sellar TODAS las pociones de PvP, Bombas Curativas, Mesa de Comedor, Laboratorio y Distrito.',
    howToGet: [
      'Cofres del Sanctum de Odín, Tumbas Antiguas y Sótanos',
      'Botín de jefes y cofres de zonas rojas'
    ],
    uses: [
      {
        title: 'Pociones de PvP y Bomba Curativa',
        detail: '1 Lacre para Bomba Curativa, Berserk, Velocidad y Armadura; 2 Lacres para Poción de Disipar.',
        tag: 'alchemy'
      },
      {
        title: 'Laboratorio y Mesa de Comedor',
        detail: 'Requerido en la Mesa de Comedor (7 Lacres) y en la mejora del Laboratorio.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Muy solicitado en contribuciones grandes de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'El Lacre es oro líquido para jugadores de PvP y Hard Mode: recógelo siempre de Tumbas y Odín y nunca lo desperdicies.'
  },
  {
    id: 'fish_glue',
    name: 'Pegamento de Pescado',
    nameEn: 'Fish Glue',
    category: 'rare',
    icon: '🐟',
    priority: 'high_value',
    summary: 'Adhesivo artesanal usado en reparación/crafteo de arcos compuestos, estructuras navales y mejoras del Distrito.',
    howToGet: [
      'Caldero de Cocina (cocinando pescados de río/lago)',
      'Cofres costeros, eventos de pesca y Tumbas'
    ],
    uses: [
      {
        title: 'Avance del Distrito',
        detail: 'Requerido en varios niveles específicos de Nuevo Heim.',
        tag: 'district'
      },
      {
        title: 'Armas laminadas y Barco',
        detail: 'Usado en arcos compuestos, sellado de embarcaciones y mobiliario avanzado.',
        tag: 'craft'
      }
    ],
    proTip: 'Aprovecha cada visita al muelle o evento de pesca para acumular pescado y convertirlo en Pegamento de Pescado.'
  },
  {
    id: 'alchemical_powder',
    name: 'Polvo Alquímico',
    nameEn: 'Alchemical Powder',
    category: 'rare',
    icon: '✨',
    priority: 'high_value',
    summary: 'Catalizador mágico para Poción de Armadura (+40 armadura), pociones avanzadas y niveles superiores del Distrito.',
    howToGet: [
      'Mesa de Alquimia (moliendo ingredientes raros) y Jefes de Odín',
      'Cofres de Tumbas y Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Poción de Armadura (+40 Defensa)',
        detail: '1 Polvo Alquímico + 1 Lacre + 2 Alcohol + 1 Agua = Poción de Armadura para tanquear jefes y PvP.',
        tag: 'alchemy'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitado en niveles avanzados de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'La Poción de Armadura marca una diferencia brutal en combates PvP cerrados y contra jefes de Hard Mode.'
  },
  {
    id: 'ghost_flower',
    name: 'Flor Fantasma',
    nameEn: 'Ghost Flower',
    category: 'rare',
    icon: '🌸',
    priority: 'high_value',
    summary: 'Hierba nocturna rara indispensable para la Poción de Disipar (quitar maldiciones/buffs) y proyectos grandes del Distrito.',
    howToGet: [
      'Recolectada en zonas amarillas/rojas (especialmente de noche) y Cementerios',
      'Cofres de Tumbas y Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Poción de Disipar (Dispel Potion)',
        detail: '5 Flores Fantasma + 2 Lacre + 5 Alcohol + 10 Agua: limpia efectos negativos y quita escudos/buffs enemigos en PvP.',
        tag: 'alchemy'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitada en entregas grandes del Distrito de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Cada vez que veas el brillo blanquecino de una Flor Fantasma en el mapa, cógela de inmediato: vale oro para PvP y Distrito.'
  },
  {
    id: 'blood_mushroom',
    name: 'Hongo de Sangre',
    nameEn: 'Blood Mushroom',
    category: 'rare',
    icon: '🍄',
    priority: 'high_value',
    summary: 'Hongo rojo silvestre que sirve como ingrediente principal de la Poción Berserk (aumento masivo de daño).',
    howToGet: [
      'Recolección en bosques rojos, zonas del Norte y alrededores de Tumbas',
      'Cofres de botánica/alquimia en mazmorras'
    ],
    uses: [
      {
        title: 'Poción Berserk',
        detail: '2 Hongos de Sangre + 1 Lacre + 3 Alcohol + 1 Agua: dispara tu daño en PvP y jefes de Odín.',
        tag: 'alchemy'
      },
      {
        title: 'Cocina y recetas avanzadas',
        detail: 'Utilizado en guisos o preparados alquímicos de combate.',
        tag: 'alchemy'
      }
    ],
    proTip: 'Es uno de los consumibles más buscados por clases DPS (Asesino, Berserker, Tirador) para borrar jefes o rivales en segundos.',
    isExtra: true
  },
  {
    id: 'primrose',
    name: 'Prímula',
    nameEn: 'Primrose',
    category: 'rare',
    icon: '🌼',
    priority: 'keep_always',
    summary: 'Flor amarilla curativa y energética: ingrediente clave de la Poción de Velocidad (esencial para escapar o cazar en PvP).',
    howToGet: [
      'Recolección manual en bosques verdes, amarillos y praderas',
      'Cofres de zonas de recursos'
    ],
    uses: [
      {
        title: 'Poción de Velocidad (Speed Potion)',
        detail: '2 Prímulas + 1 Lacre + 2 Alcohol + 1 Agua: te permite perseguir enemigos o huir de emboscadas en zonas rojas.',
        tag: 'alchemy'
      },
      {
        title: 'Infusiones y Misiones',
        detail: 'Utilizada en alquimia ligera y ocasionalmente en encargos de temporada.',
        tag: 'alchemy'
      }
    ],
    proTip: 'Nunca pases de largo una Prímula en zona verde o amarilla: tener Pociones de Velocidad en tu barra rápida salva tu equipo morado.',
    isExtra: true
  },

  // =========================================================================
  // RAIDS, BOMBAS Y GANZÚAS
  // =========================================================================
  {
    id: 'sulphur',
    name: 'Azufre',
    nameEn: 'Sulphur',
    category: 'rare',
    icon: '🧪',
    priority: 'high_value',
    summary: 'Mineral explosivo indispensable para fabricar Mezcla Explosiva y Bomba Nórdica (Raids), construir el Laboratorio y subir el Distrito.',
    howToGet: [
      'Zonas Rocosas Rojas, Minas y cofres de Tumbas/Odín',
      'Alijos secretos y recompensas de torneos/temporada'
    ],
    uses: [
      {
        title: 'Mezcla Explosiva y Bomba Nórdica (Raids)',
        detail: 'Se necesitan 5 Azufres por Mezcla Explosiva + 2 Azufres directos por cada Bomba Nórdica.',
        tag: 'raid'
      },
      {
        title: 'Construcción del Laboratorio',
        detail: 'Requerido junto con Ebonita y Lacre en la mejora del Laboratorio.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido en niveles medios y altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Cada Bomba Nórdica consume un total de 52 Azufres (50 en las 10 Mezclas Explosivas + 2 directos). Guárdalo siempre bajo llave.'
  },
  {
    id: 'gunpowder',
    name: 'Mezcla Explosiva',
    nameEn: 'Explosive Mixture',
    category: 'rare',
    icon: '🧨',
    priority: 'high_value',
    summary: 'Compuesto incendiario de Nivel 70 usado en masa para fabricar Bombas Nórdicas (10 unidades por cada bomba).',
    howToGet: [
      'Crafteo Nvl 70: 4 Alcohol + 2 Polvo Alquímico + 2 Aceite + 5 Azufre + 4 Tiras de Cuero',
      'Cofres de alto nivel y botín de raids'
    ],
    uses: [
      {
        title: 'Fabricación de Bomba Nórdica',
        detail: 'Cada Bomba Nórdica exige 10 Mezclas Explosivas para derribar muros de Hierro (T4/T5).',
        tag: 'raid'
      }
    ],
    proTip: 'Usa la Calculadora de Raids en la pestaña Familia para calcular exactamente cuántas Mezclas Explosivas necesitas antes de gastar Alcohol y Polvo Alquímico.'
  },
  {
    id: 'bomb',
    name: 'Bomba Nórdica',
    nameEn: 'Nord Bomb',
    category: 'rare',
    icon: '💣',
    priority: 'high_value',
    summary: 'El explosivo oficial de asedio endgame (Nvl 88) para derribar Paredes de Hierro (T4: 1 bomba) y Hierro Fortificado (T5: 5 bombas).',
    howToGet: [
      'Crafteo Nvl 88: 2 Lingotes de Oricalco + 10 Mezcla Explosiva + 2 Cuerdas + 5 Lacre + 2 Azufre',
      'Recompensas muy raras de eventos o botín de raids'
    ],
    uses: [
      {
        title: 'Derribar Paredes T4 (Hierro) y T5',
        detail: 'Rompe muros T4 (1 Bomba Nórdica) y muros T5 fortificados (5 Bombas Nórdicas).',
        tag: 'raid'
      },
      {
        title: 'Apertura estratégica en Asedios',
        detail: 'Nunca la gastes en muros de piedra T3 (usa Mazo/Sledgehammer) ni de madera (usa Hachas); resérvala para hierro T4/T5.',
        tag: 'raid'
      }
    ],
    proTip: 'Antes de colocar una Bomba Nórdica, inspecciona bien el nivel del muro y ten Ganzúas listas para abrir los cofres del interior.'
  },
  {
    id: 'lockpick',
    name: 'Ganzúa Simple',
    nameEn: 'Basic Lockpick',
    category: 'metal',
    icon: '🗝️',
    priority: 'keep_always',
    summary: 'Llave de ladrón (Distrito Nvl 17) para abrir Cofres Pequeños con cerradura durante raids familiares.',
    howToGet: [
      'Crafteo (Distrito Nvl 17): 4 Lingotes de Hierro + 3 Tiras de Cuero + 3 Escamas de Dragón',
      'Cofres de zonas amarillas/rojas y eventos'
    ],
    uses: [
      {
        title: 'Abrir Cofres Pequeños en Raids',
        detail: 'Abre cofres pequeños con cerradura dentro de campamentos enemigos durante un asedio.',
        tag: 'raid'
      }
    ],
    proTip: 'Lleva siempre varias Ganzúas cuando vayas de raid; de nada sirve abrir un muro si luego no puedes desbloquear los cofres.'
  },
  {
    id: 'master_lockpick',
    name: 'Ganzúa Maestra',
    nameEn: "Master Thief's Lockpick",
    category: 'rare',
    icon: '🔑',
    priority: 'high_value',
    summary: 'Ganzúa de élite capaz de abrir los Cofres Grandes y Masivos de máximo nivel en raids enemigos.',
    howToGet: [
      'Cofres del Sanctum de Odín, Alijos Secretos y recompensas de temporada',
      'Crafteo avanzado de alto nivel'
    ],
    uses: [
      {
        title: 'Saquear Cofres Masivos en Raids',
        detail: 'Única herramienta eficiente para abrir los cofres donde los enemigos esconden armas moradas, ebonita y marcas.',
        tag: 'raid'
      },
      {
        title: 'Intercambio de alto valor',
        detail: 'Muy cotizada entre familias raiders en el comercio de la comunidad.',
        tag: 'trade'
      }
    ],
    proTip: 'Jamás gastes una Ganzúa Maestra en un cofre pequeño o mediano; resérvala estrictamente para Cofres Masivos o bóvedas.'
  },

  // =========================================================================
  // COMIDA, CURACIÓN Y CULTIVO (RECURSOS EXTRA)
  // =========================================================================
  {
    id: 'bandage',
    name: 'Vendaje',
    nameEn: 'Bandages',
    category: 'consumable',
    icon: '🩹',
    priority: 'keep_always',
    summary: 'Curación instantánea indispensable para PvP, Tumbas y Sanctum de Odín; se craftea con Tela y Cuerda.',
    howToGet: [
      'Crafteo rápido desde inventario (4 Telas de Lino + 2 Cuerdas)',
      'Cofres de zonas, bandidos y recompensas diarias'
    ],
    uses: [
      {
        title: 'Curación de emergencia en combate',
        detail: 'Restaura vida de forma rápida y sin detener tu movilidad tanto como la comida básica.',
        tag: 'dungeon'
      },
      {
        title: 'Misiones diarias de la Taberna',
        detail: 'Frecuentemente solicitados en entregas rápidas de la Taberna para ganar Puntos de Influencia.',
        tag: 'district'
      }
    ],
    proTip: 'Lleva siempre un stack de Vendajes en tu ranura rápida cuando entres a zonas amarillas, rojas o al Sanctum de Odín.',
    isExtra: true
  },
  {
    id: 'healing_salve',
    name: 'Ungüento Curativo',
    nameEn: 'Healing Salve',
    category: 'consumable',
    icon: '🧪',
    priority: 'craft_on_demand',
    summary: 'Curación económica de farmeo que te permite ahorrar Vendajes y pociones caras mientras limpias zonas PvE.',
    howToGet: [
      'Crafteo / Alquimia con bayas y hierbas medicinales',
      'Cofres de zonas verdes/amarillas y eventos'
    ],
    uses: [
      {
        title: 'Farmeo PvE económico',
        detail: 'Ideal para recuperarte entre peleas en Bosques, Riscos y Tumbas sin gastar tela ni lacre.',
        tag: 'dungeon'
      },
      {
        title: 'Entregas de Taberna',
        detail: 'Útil para completar encargos de curación de los PNJ en Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Usa Ungüentos y Carne Seca para PvE rutinario y reserva Vendajes/Bombas Curativas para Jefes y PvP.',
    isExtra: true
  },
  {
    id: 'meat_jerky',
    name: 'Carne Seca',
    nameEn: 'Jerky',
    category: 'consumable',
    icon: '🥩',
    priority: 'keep_always',
    summary: 'La mejor comida práctica para aventuras largas: recupera hambre y salud al instante sin ocupar tiempo de cocción con combustible.',
    howToGet: [
      'Secador de Carne (Meat Drier) colocando Carne Cruda de caza (sin gastar madera)',
      'Cofres de campamentos y bandidos'
    ],
    uses: [
      {
        title: 'Sustento y curación en Mazmorras',
        detail: 'Se acumula en stacks cómodos y cura decentemente mientras exploras Odín y Tumbas.',
        tag: 'dungeon'
      },
      {
        title: 'Encargos diarios de Taberna',
        detail: 'Los NPC de la Taberna suelen pedir carne seca o alimentos preparados a cambio de Influencia.',
        tag: 'district'
      }
    ],
    proTip: 'Construye 2 Secadores de Carne: secan gratis sin gastar leña ni carbón, y convierten cada cacería en curación gratuita.',
    isExtra: true
  },
  {
    id: 'crop_seeds',
    name: 'Semillas de Cultivo',
    nameEn: 'Seeds',
    category: 'consumable',
    icon: '🌱',
    priority: 'common_farm',
    summary: 'Semillas obtenidas de arbustos para plantar en tu Huerto y generar comida infinita sin salir de la base.',
    howToGet: [
      'Al recolectar Fibra Vegetal en cualquier zona de bosque o pradera',
      'Cofres iniciales de granja'
    ],
    uses: [
      {
        title: 'Cultivo en el Huerto (Garden)',
        detail: 'Produce zanahorias/vegetales que luego se cocinan en guisos curativos en la Hoguera o Caldero.',
        tag: 'base'
      },
      {
        title: 'Economía de curación gratuita',
        detail: 'Te da una fuente ilimitada de comida para farmeo diario y misiones de Taberna.',
        tag: 'craft'
      }
    ],
    proTip: 'Ten tus 2 Huertos sembrados siempre; el Guiso de Zanahoria es una de las curaciones más baratas del juego para farmeo.',
    isExtra: true
  },

  // =========================================================================
  // MAZMORRAS, COLGANTES DE ODÍN Y RELIQUIAS RARAS
  // =========================================================================
  {
    id: 'wood_pendant',
    name: 'Colgante de Madera',
    nameEn: 'Wood Pendant',
    category: 'dungeon',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Ficha básica del Sanctum de Odín: reúne 30 para abrir el Cofre de Madera en la entrada del Sanctum cada reinicio (48h).',
    howToGet: [
      'Enemigos menores (Draugr, arqueros y guerreros) en el Sanctum de Odín',
      'Cofres de salas iniciales de la Sala de Invitados'
    ],
    uses: [
      {
        title: 'Abrir el Cofre de Madera de Odín (30 un.)',
        detail: 'Entrega equipo verde/azul, armas para donar al Altar, vendajes, materiales básicos y piezas de taller.',
        tag: 'dungeon'
      },
      {
        title: 'Fuente de ítems para el Altar',
        detail: 'El equipo verde que sobra del cofre se dona directo al Altar para Puntos de Maestría.',
        tag: 'dungeon'
      }
    ],
    proTip: 'Incluso en solitario puedes sacar 30 Colgantes de Madera por reinicio limpiando solo las salas fáciles del piso 1.',
    isExtra: true
  },
  {
    id: 'silver_pendant',
    name: 'Colgante de Plata',
    nameEn: 'Silver Pendant',
    category: 'dungeon',
    icon: '🪙',
    priority: 'high_value',
    summary: 'Ficha intermedia del Sanctum de Odín: reúne 30 para abrir el Cofre de Plata (equipo azul/morado, resina, alicates, lacre).',
    howToGet: [
      'Gigantes de Madera/Piedra, campeones y salas intermedias del Sanctum de Odín',
      'Cofres de la Sala de Invitados y el Santuario'
    ],
    uses: [
      {
        title: 'Abrir el Cofre de Plata de Odín (30 un.)',
        detail: 'Recompensa con armas y armaduras azules/moradas, Alicates, Resina, Lacre, Placas y recursos valiosos.',
        tag: 'dungeon'
      },
      {
        title: 'Acelerar el Distrito',
        detail: 'Los materiales raros que salen del Cofre de Plata ahorran horas de farmeo para Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Si juegas en familia, coordinen limpiar Odín cada 48 horas: el Cofre de Plata es la mejor fuente constante de equipo azul y recursos raros.',
    isExtra: true
  },
  {
    id: 'gold_pendant',
    name: 'Colgante de Oro',
    nameEn: 'Gold Pendant',
    category: 'dungeon',
    icon: '🥇',
    priority: 'high_value',
    summary: 'Ficha de élite del Sanctum de Odín: reúne 30 para abrir el Cofre de Oro con botín morado/legendario y recursos endgame.',
    howToGet: [
      'Jefes del Sanctum de Odín (Jefe Gigante, Necromante, La Forja)',
      'Cofres de tesoro al final de pisos y Hard Mode'
    ],
    uses: [
      {
        title: 'Abrir el Cofre de Oro de Odín (30 un.)',
        detail: 'Garantiza armas y armaduras épicas (moradas), equipo avanzado, Ebonita, Runas y materiales raros.',
        tag: 'dungeon'
      },
      {
        title: 'Altar de Odín / Equipamiento PvP',
        detail: 'Permite equipar a tu familia para PvP/Raids o donar duplicados al 100% por muchísimos Puntos de Maestría.',
        tag: 'dungeon'
      }
    ],
    proTip: 'Guarda tus Colgantes de Oro en un cofre seguro de tu base si aún no juntas 30; nunca los dejes tirados en Odín antes del reinicio.',
    isExtra: true
  },
  {
    id: 'marks_of_odin',
    name: 'Marcas de Clase (Fortaleza/Destreza/Magia)',
    nameEn: 'Class Marks (Fortitude / Dexterity / Magic)',
    category: 'dungeon',
    icon: '🏅',
    priority: 'high_value',
    summary: 'Insignias sagradas obligatorias para desbloquear y ascender clases de Nivel 3 y Nivel 4 en el Altar de Odín.',
    howToGet: [
      'Jefes del Sanctum de Odín (especialmente La Forja y Hard Mode)',
      'Temporadas, Torneos especiales y eventos de cofres'
    ],
    uses: [
      {
        title: 'Desbloquear Clases Nivel 3 y 4',
        detail: 'Además de Puntos de Maestría, las clases avanzadas exigen Marcas específicas según su rama (Guerrero, Arquero o Mago/Curandero).',
        tag: 'dungeon'
      },
      {
        title: 'Comercio entre jugadores',
        detail: 'Si te sobran marcas de una rama que no usas, puedes intercambiarlas con aliados por las de tu clase principal.',
        tag: 'trade'
      }
    ],
    proTip: 'Enfócate en una sola rama principal primero (ej. Arquero o Guerrero) para llegar rápido a Clase Nivel 3 y dominar PvP y Odín.',
    isExtra: true
  },
  {
    id: 'soul_stone',
    name: 'Piedra de Alma',
    nameEn: 'Soul Stone',
    category: 'rare',
    icon: '💎',
    priority: 'high_value',
    summary: 'Gema mística dropeada por jefes de Tumbas y Mazmorras; usada en armas mágicas, bastones, rituales y Distrito.',
    howToGet: [
      'Derrotando Jefes de Tumbas (Tombs) en zonas verdes, amarillas y rojas',
      'Cofres del Sanctum de Odín'
    ],
    uses: [
      {
        title: 'Bastones y Equipo Mágico',
        detail: 'Componente mágico para bastones de curación, fuego, hielo y equipo de mago.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitada en niveles intermedios y altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Hacer rutas rápidas de Tumbas en zona verde/amarilla es la forma más segura de juntar Piedras de Alma sin arriesgar equipo caro.'
  },
  {
    id: 'soul_crystal',
    name: 'Cristal de Alma',
    nameEn: 'Soul Crystal',
    category: 'rare',
    icon: '🔮',
    priority: 'high_value',
    summary: 'Cristal avanzado de mazmorra utilizado en recetas mágicas épicas, encantamientos y mejoras avanzadas del Distrito.',
    howToGet: [
      'Cofres del Salón de Odín, Cementerio de Barcos y Jefes avanzados',
      'Eventos de temporada y Tumbas rojas'
    ],
    uses: [
      {
        title: 'Armas Mágicas Épicas',
        detail: 'Ingrediente para bastones y artefactos mágicos de alto tier.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerido en niveles altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Protégelos en tu bóveda principal: son mucho más escasos que las Piedras de Alma.'
  },
  {
    id: 'dragon_scale',
    name: 'Escama de Dragón',
    nameEn: 'Dragon Scales',
    category: 'rare',
    icon: '🐉',
    priority: 'high_value',
    summary: 'Material legendario de máxima rareza para armaduras dracónicas, armas míticas y niveles endgame del Distrito.',
    howToGet: [
      'Santuarios Legendarios del Dragón y eventos especiales',
      'Cofres de recompensa de élite y Hard Mode'
    ],
    uses: [
      {
        title: 'Armaduras y Escudos Legendarios',
        detail: 'Forja de equipamiento dracónico con defensas excepcionales para PvP de alto nivel.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito (Endgame)',
        detail: 'Solicitada en los niveles más altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Recurso de colección y endgame absoluto: no lo intercambies barato ni lo lleves encima.'
  },
  {
    id: 'dragon_tears',
    name: 'Lágrimas de Dragón',
    nameEn: 'Dragon Tear',
    category: 'rare',
    icon: '💧',
    priority: 'high_value',
    summary: 'Esencia legendaria utilizada en ofrendas especiales, pociones míticas y mejoras finales del Distrito.',
    howToGet: [
      'Altar de Ofrendas, Eventos Especiales y cofres de temporada de élite'
    ],
    uses: [
      {
        title: 'Ofrendas y Rituales Legendarios',
        detail: 'Requerida en recetas alquímicas y objetos ceremoniales de endgame.',
        tag: 'alchemy'
      },
      {
        title: 'Avance del Distrito (Endgame)',
        detail: 'Exigida en hitos finales del Distrito.',
        tag: 'district'
      }
    ],
    proTip: 'Guárdalas siempre en tu cofre más seguro; aparecen muy pocas veces por temporada.'
  },
  {
    id: 'eternal_ice',
    name: 'Hielo Eterno',
    nameEn: 'Eternal Ice',
    category: 'rare',
    icon: '❄️',
    priority: 'high_value',
    summary: 'Cristal glaciar del Norte extremo utilizado en armas de escarcha, equipo nórdico avanzado y Distrito.',
    howToGet: [
      'Tierras Glaciares del Norte Extremo y eventos invernales',
      'Jefes de hielo y cofres de temporada'
    ],
    uses: [
      {
        title: 'Armas y Bastones de Hielo',
        detail: 'Usado en equipo elemental de escarcha para ralentizar y congelar enemigos.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Solicitado en niveles avanzados de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Lleva siempre ropa abrigada y comida térmica al farmear en el Norte para no morir congelado.'
  },
  {
    id: 'rune_of_power',
    name: 'Runa de Poder',
    nameEn: 'Rune of Power',
    category: 'rare',
    icon: 'ᚱ',
    priority: 'high_value',
    summary: 'Reliquia rúnica de Odín usada para potenciar armas legendarias, desbloqueos avanzados y niveles finales del Distrito.',
    howToGet: [
      'Cofres de Nivel Heroico / Hard Mode del Sanctum de Odín',
      'Jefes de élite y recompensas de temporada'
    ],
    uses: [
      {
        title: 'Potenciación y Crafteo Rúnico',
        detail: 'Componente de armas y artefactos rúnicos de máximo poder.',
        tag: 'craft'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Requerida en niveles muy altos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'No la gastes a la ligera: las Runas de Poder son uno de los bienes más escasos del juego.'
  },
  {
    id: 'helm',
    name: 'Timón',
    nameEn: 'Helm',
    category: 'special',
    icon: '☸️',
    priority: 'high_value',
    summary: 'Timón naval clave para completar el Barco/Drakkar y superar requisitos específicos del Distrito.',
    howToGet: [
      'Naufragios, Evento del Barco Hundido y Crafteo naval (requiere Resina y Aceite)',
      'Cofres de eventos costeros'
    ],
    uses: [
      {
        title: 'Construcción del Barco / Drakkar',
        detail: 'Componente obligatorio del timón de mando de tu embarcación.',
        tag: 'base'
      },
      {
        title: 'Avance del Distrito',
        detail: 'Pedido en niveles concretos de Nuevo Heim.',
        tag: 'district'
      }
    ],
    proTip: 'Prepara Aceite y Resina de antemano si planeas fabricar o reparar piezas navales.'
  },
  {
    id: 'influencePoints',
    name: 'Puntos de Influencia',
    nameEn: 'Influence Points',
    category: 'special',
    icon: '🎖️',
    priority: 'keep_always',
    summary: 'Reputación cívica obligatoria para desbloquear y subir el Distrito de Nuevo Heim a partir del nivel 22.',
    howToGet: [
      'Misiones Diarias de la Taberna de Nuevo Heim',
      'Torneos Diarios competitivos (Top 5% / Top 15% y hitos)',
      'Pases de Temporada y cofres de suministros de la capital'
    ],
    uses: [
      {
        title: 'Subir Niveles del Distrito (Nuevo Heim)',
        detail: 'Requisito obligatorio a partir del Nvl 22 para desbloquear más cofres, puertas, población e impuestos.',
        tag: 'district'
      }
    ],
    proTip: 'Sincroniza tus sesiones de farmeo de madera/piedra con los Torneos Diarios para ganar Puntos de Influencia y materiales al mismo tiempo.'
  },
  {
    id: 'mastery_points',
    name: 'Puntos de Maestría',
    nameEn: 'Mastery Points',
    category: 'special',
    icon: '🔥',
    priority: 'keep_always',
    summary: 'Puntos obtenidos al sacrificar equipo en el Altar de Odín para desbloquear y subir el nivel de todas tus clases.',
    howToGet: [
      'Donando armas, armaduras y herramientas al Altar de Odín en tu Distrito',
      'Los ítems al 100% de durabilidad otorgan el 100% de sus puntos'
    ],
    uses: [
      {
        title: 'Desbloquear Clases (Nivel 1 a 4)',
        detail: 'Sube tus ramas de Guerrero, Arquero y Mago/Curandero para ganar daño, vida y habilidades pasivas.',
        tag: 'dungeon'
      }
    ],
    proTip: 'Usa la pestaña "Altar de Odín" de esta app: fabricar Picos Fuertes y Espadas Verdes es la forma más barata de generar miles de puntos.'
  },
  {
    id: 'meteorite_ingot',
    name: 'Lingote de Meteorito',
    nameEn: 'Meteorite Ingot',
    category: 'rare',
    icon: '🟣',
    priority: 'keep_always',
    summary: 'El metal púrpura de mayor dureza del endgame, indispensable para construir y mejorar la fortaleza al Tier 5 (Hierro Fortificado).',
    howToGet: [
      'Fundiendo Mineral de Meteorito en el Horno Avanzado',
      'Zonas endgame, fisuras de Helheim y recompensas de temporada/eventos'
    ],
    uses: [
      {
        title: 'Muros de Hierro Fortificado (Tier 5)',
        detail: 'Cada muro Tier 5 exige 10 Lingotes de Meteorito y resiste hasta 5 Bombas Nórdicas.',
        tag: 'base'
      },
      {
        title: 'Suelos de Hierro Fortificado (Tier 5)',
        detail: 'Requiere 6 Lingotes de Meteorito junto a 12 Ladrillos Volcánicos por cada losa T5.',
        tag: 'base'
      }
    ],
    proTip: 'Reserva cada Lingote de Meteorito para cerrar únicamente los 4-9 cuadros de tu bóveda central T5.'
  },
  {
    id: 'ancient_tree_plank',
    name: 'Tabla de Árbol Antiguo',
    nameEn: 'Ancient Tree Plank',
    category: 'wood',
    icon: '🪵',
    priority: 'keep_always',
    summary: 'Madera oscura veteada de fuego usada junto al Lingote de Meteorito para levantar muros de Hierro Fortificado Tier 5.',
    howToGet: [
      'Banco de Carpintero procesando Troncos de Árbol Antiguo',
      'Bosques endgame del Norte / eventos de temporada'
    ],
    uses: [
      {
        title: 'Muros de Hierro Fortificado (Tier 5)',
        detail: 'Se necesitan 6 Tablas de Árbol Antiguo y 10 Lingotes de Meteorito por cada pared o puerta T5.',
        tag: 'base'
      }
    ],
    proTip: 'Guarda los Troncos de Árbol Antiguo en un cofre seguro dentro del núcleo hasta tener suficiente Meteorito.'
  },
  {
    id: 'brick',
    name: 'Ladrillo Volcánico',
    nameEn: 'Brick',
    category: 'stone',
    icon: '🧱',
    priority: 'keep_always',
    summary: 'Ladrillo refractario reforzado necesario para cimentar los suelos Tier 5 que soportan muros de Hierro Fortificado.',
    howToGet: [
      'Procesado en Mesa de Cantero / Horno con materiales minerales avanzados',
      'Botín de jefes y cofres endgame de Frostborn'
    ],
    uses: [
      {
        title: 'Suelos Tier 5 (Hierro Fortificado)',
        detail: 'Cada losa T5 consume 12 Ladrillos y 6 Lingotes de Meteorito, requisito previo para mejorar las paredes al Tier 5.',
        tag: 'base'
      }
    ],
    proTip: 'Mejora primero los suelos de tu cámara acorazada a T5; sin suelo T5 el juego no permite subir los muros adyacentes.'
  }
];
