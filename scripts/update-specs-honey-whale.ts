// Corre esto con: npm run update:specs
//
// Agrega spec/description a productos que ya existen (creados por
// import-honey-whale-precios.ts) usando las fichas técnicas reales del
// catálogo Honey Whale (los 121 modelos con specs que mandó el cliente).
// Solo toca spec/description — nunca precio, stock, nombre, categoría ni
// imageUrl, y usa update() (no set/merge), así que si el slug no existe
// truena con un error claro en vez de crear un producto a medias sin
// precio ni categoría. BK05 está excluido a propósito: ya está cargado a
// mano con specs y foto reales, no se pisa.
//
// Este archivo se va a ir reescribiendo con cada tanda nueva de specs que
// llegue del catálogo — es seguro volver a correrlo, los productos ya
// actualizados simplemente se vuelven a escribir con los mismos datos.
import { getAdminDb } from "../src/lib/firebase-admin";

const adminDb = getAdminDb();

type Row = { slug: string; spec: string; description: string };

const rows: Row[] = [
  {
    slug: "bicicleta-b20",
    spec: "Motor 350-440W, hasta 25 km/h, autonomía 35 km, batería 36V/7.8Ah",
    description: "Compacta pero potente: la B20 ofrece gran velocidad y autonomía sin que tu bolsillo sufra\n\nSoporte: 120 KG · Llantas: 14 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-bk08",
    spec: "Motor 1050Wx2, hasta 55 km/h, autonomía 65 km, batería 48V/23.5Ah",
    description: "Llantas de gran tamaño para recorrer distancias mayores y batería extraíble que facilita la carga.\n\nSoporte: 150 KG · Llantas: 26 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-bw02",
    spec: "Motor 500-790W, hasta 40 km/h, autonomía 45 km, batería 48V/10.4Ah",
    description: "Diseñada para todas las estaturas y con asientos cómodos, es una opción práctica y versátil para la movilidad urbana.\n\nSoporte: 140 KG · Llantas: 20 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-f6",
    spec: "Motor 500-790W, hasta 40 km/h, autonomía 45 km, batería 48V/10.4Ah",
    description: "Bicicleta con diseño delgado y batería extraíble, equipada con una plancha de carga para llevar tus cosas y recorrer mayores distancias sin complicaciones.\n\nSoporte: 120 KG · Llantas: 20 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-f6pro-s",
    spec: "Motor 500-900W, hasta 45 km/h, autonomía 50 km, batería 48V/10.4Ah",
    description: "Con llantas de 20 pulgadas, ideal para paseos urbanos cómodos y seguros, además cuenta con una plancha de carga para llevar un acompañante o tus cosas.\n\nSoporte: 120 KG · Llantas: 20 Pulg · Material: Aluminio",
  },
  {
    slug: "bicicleta-f6s",
    spec: "Motor 500W, hasta 40 km/h, autonomía 45 km, batería 48V/13Ah",
    description: "Versión mejorada de la F6 con amortiguador hidráulico\n\nSoporte: 130 KG · Llantas: 20 Pulg · Material: Aluminio",
  },
  {
    slug: "bicicleta-k6",
    spec: "Motor 500W, hasta 40 km/h, autonomía 50 km, batería 48V/13Ah",
    description: "Diseño tipo montaña con llantas de 26 pulgadas\n\nSoporte: 130 KG · Llantas: 26 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-k6pro",
    spec: "Motor 850W, hasta 55 km/h, autonomía 62 km, batería 48V/15.6Ah",
    description: "Bicicleta de alto rendimiento con amortiguación eficiente, perfecta para terrenos irregulares y paseos con mayor comodidad.\n\nSoporte: 120 KG · Llantas: 20 Pulg · Material: Hierro",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-k7",
    spec: "Motor 500-1080W, hasta 48 km/h, autonomía 45 km, batería 48V/15Ah",
    description: "Canasta de amplio tamaño para guardar todo lo necesario para trayectos largos. Potencia única.\n\nSoporte: 150 KG · Llantas: 20 Pulg · Material: Hierro",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-s10",
    spec: "Motor 500-750W, hasta 45 km/h, autonomía 50 km, batería 48V/12Ah",
    description: "Con un diseño renovado que potencia la autonomía y la potencia, ahora incluye respaldo para mayor confort en tus viajes.\n\nSoporte: 180 KG · Llantas: 20 Pulg · Material: Acero de alto carbono",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-s13",
    spec: "Motor 500-800W, hasta 40 km/h, autonomía 60 km, batería 48V/15Ah",
    description: "Triciclo resistente que soporta grandes cargas y ofrece estabilidad, con asiento cómodo y respaldo para viajes confortables.\n\nSoporte: 130 KG · Llantas: 20 Pulg · Material: Aluminio",
  },
  {
    slug: "bicicleta-s3",
    spec: "Motor 350W, hasta 30 km/h, autonomía 35 km, batería 36V/8Ah",
    description: "Bicicleta urbana compacta plegable fácil de transportar\n\nSoporte: 120 KG · Llantas: 14 Pulg · Material: Metal",
  },
  {
    slug: "bicicleta-s4",
    spec: "Motor 350W, hasta 32 km/h, autonomía 38 km, batería 48V/10Ah",
    description: "Mayor rango de batería con suspensión central mejorada\n\nSoporte: 120 KG · Llantas: 14 Pulg · Material: Metal",
  },
  {
    slug: "bicicleta-s6pro-s",
    spec: "Motor 350-750W, hasta 35 km/h, autonomía 45 km, batería 48V/15Ah",
    description: "Olvídate del tráfico y del estrés: bici plegable con suspensión, perfecta para recorrer la ciudad sin perder comodidad\n\nSoporte: 120 KG · Llantas: 14 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-s8",
    spec: "Motor 350-450W, hasta 35 km/h, autonomía 50 km, batería 36V/15Ah",
    description: "Diseño ligero con batería extraíble y resistencia iXP4, ideal para moverte sin preocupaciones bajo lluvias moderadas.\n\nSoporte: 120 KG · Llantas: 26 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "bicicleta-s9pro",
    spec: "Motor 500-1000W, hasta 45 km/h, autonomía 50 km, batería 48V/13Ah",
    description: "Cuadro plegable y movilidad súper fácil, con una mochila amplia para guardar todo lo que necesites en tus trayectos diarios.\n\nSoporte: 150 KG · Llantas: 20 Pulg · Material: Aluminio",
  },
  {
    slug: "moto-bicicleta-st03",
    spec: "Motor 500W, hasta 35 km/h, autonomía 55 km, batería 48V/20Ah",
    description: "Excelente rendimiento con diseño clásico y pedales de apoyo\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    slug: "moto-bicicleta-u1s",
    spec: "Motor 350-650W, hasta 31 km/h, autonomía 65 km, batería 48V/20Ah",
    description: "Motobici ligera y cómoda, ideal para cualquier viaje. Su diseño práctico te ofrece la libertad de moverte con facilidad.\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    // Reclasificado: el catálogo real lo muestra como scooter de
    // movilidad (slug/categoría movidos de moto-bicicleta-yl-07 a
    // patin-yl-07 — ver scripts/fix-yl07-categoria.ts para la migración
    // del documento ya existente en Firestore).
    slug: "patin-yl-07",
    spec: "Motor 250-300W, hasta 6 km/h, autonomía 28 km, batería 24V/20Ah",
    description: "Este equipo está diseñado pensando en quienes necesitan un apoyo extra, ofreciendo facilidad de uso y una velocidad segura para ayudar en la movilidad diaria.\n\nSoporte: 130 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    slug: "moto-dm04",
    spec: "Motor 3000-3700W, 3 velocidades (40/60/80 km/h), autonomía hasta 100 km, batería 72V/38Ah",
    description: "La moto que estabas esperando, conoce la potencia que te brinda y disfruta de su doble asiento.\n\nVelocidades: 40 km/h (hasta 100 km) · 60 km/h (hasta 75 km) · 80 km/h (hasta 60 km)\nSoporte: 150 KG · Llantas: 110/70-12 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-dm05",
    spec: "Motor 3000-3700W, 4 velocidades (40/55/65/80 km/h), autonomía hasta 100 km, batería 72V/38Ah",
    description: "Lleva todo lo que necesites gracias a su caja de seguridad en la parte trasera. Además, cuenta con sliders para mayor seguridad.\n\nVelocidades: 40 km/h (hasta 100 km) · 55 km/h (hasta 80 km) · 65 km/h (hasta 74 km) · 80 km/h (hasta 60 km)\nSoporte: 150 KG · Llantas: 130/70-12 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-dm06",
    spec: "Motor 3000-3700W, 3 velocidades (45/60/90 km/h), autonomía hasta 100 km, batería 72V/38Ah",
    description: "El modelo deportivo más cotizado de todo el mercado. Disfruta de la velocidad máxima y el nuevo diseño de este equipo.\n\nVelocidades: 45 km/h (hasta 100 km) · 60 km/h (hasta 75 km) · 90 km/h (hasta 60 km)\nSoporte: 200 KG · Llantas: 120/70-12 Pulg · Material: Acero",
  },
  {
    slug: "moto-f160",
    spec: "Motor 4500W, hasta 95 km/h, autonomía 100 km, batería 72V/50Ah",
    description: "Motocicleta tipo pistera urbana de alto cilindraje eléctrico\n\nSoporte: 200 KG · Llantas: 13 Pulg · Material: Aleación de Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-i009",
    spec: "Motor 800-1200W, hasta 50 km/h, autonomía 70 km, batería 60V/24Ah",
    description: "Motobici cómoda, con cajuela para transportar tus artículos y autonomía suficiente para llegar a cualquier lugar sin preocupaciones.\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Acero",
  },
  {
    slug: "moto-kc-cool",
    spec: "Motor 600W, hasta 42 km/h, autonomía 55 km, batería 48V/20Ah",
    description: "Estilo moderno y juvenil con pantalla digital inteligente\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-kcpro",
    spec: "Motor 500-800W, hasta 45 km/h, autonomía 60 km, batería 60V/20Ah",
    description: "Con un diseño que combina estilo y practicidad, te permite desplazarte por la ciudad de manera fácil, ágil y sin complicaciones, disfrutando cada recorrido.\n\nSoporte: 200 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    slug: "moto-u3pro",
    spec: "Motor 400-650W, hasta 45 km/h, autonomía 60 km, batería 48V/20Ah",
    description: "Motobici ligera y cómoda, ideal para cualquier viaje.\n\nSoporte: 150 KG · Llantas: D.8 T.14 Pulg · Material: Acero",
  },
  {
    slug: "moto-u3s",
    spec: "Motor 600W, hasta 40 km/h, autonomía 55 km, batería 48V/20Ah",
    description: "Diseño ergonómico con canastilla delantera y respaldo trasero\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    slug: "moto-u4s",
    spec: "Motor 600W, hasta 40 km/h, autonomía 55 km, batería 48V/20Ah",
    description: "Moped compacto urbano para un usuario\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-u7s",
    spec: "Motor 800-1700W, hasta 55 km/h, autonomía 50 km, batería 48V/20Ah",
    description: "Motobici resistente con asiento ajustable para colocar cajas u objetos, capaz de cargar hasta 200 kg sin perder comodidad en el manejo.\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    slug: "moto-u8s",
    spec: "Motor 1000W, hasta 50 km/h, autonomía 65 km, batería 60V/20Ah",
    description: "Rendimiento óptimo con caja de transporte adaptable\n\nSoporte: 160 KG · Llantas: 10 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-u9s",
    spec: "Motor 500-700W, hasta 45 km/h, autonomía 130 km, batería 60V/36Ah",
    description: "Nuestra motobici con mayor autonomía, disponible en varios colores para combinar estilo y rendimiento en cada viaje.\n\nSoporte: 200 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-una",
    spec: "Motor 400-800W, hasta 45 km/h, autonomía 60 km, batería 60V/20Ah",
    description: "Motobici compacta y cómoda para viajar con acompañante, con autonomía suficiente para llegar a cualquier destino.\n\nSoporte: 200 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    // Reclasificado de moto-v1 a trimoto-v1: el catálogo real lo muestra
    // como triciclo (ver fix-v-trimotos-categoria.ts para la migración del
    // documento ya existente). Specs corregidas con la ficha real.
    slug: "trimoto-v1",
    spec: "Motor 800-900W, hasta 25 km/h, autonomía 50-60 km, batería 60V/20Ah",
    description: "Trimoto amplia y atractiva, con cajuela para tus cosas y velocidad ideal para trayectos cómodos y seguros.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    slug: "moto-v11",
    spec: "Motor 2000W, hasta 65 km/h, autonomía 80 km, batería 72V/32Ah",
    description: "Motocicleta eléctrica tipo scooter de gran potencia\n\nSoporte: 180 KG · Llantas: 12 Pulg · Material: Acero",
  },
  {
    slug: "moto-v15",
    spec: "Motor 2500W, hasta 70 km/h, autonomía 85 km, batería 72V/32Ah",
    description: "Moped maxi scooter de alta velocidad con frenos ABS mecánicos\n\nSoporte: 180 KG · Llantas: 12 Pulg · Material: Acero",
  },
  {
    slug: "moto-v16",
    spec: "Motor 5000W, hasta 100 km/h, autonomía 110 km, batería 72V/52Ah",
    description: "La máxima expresión en scooters eléctricos de largo alcance\n\nSoporte: 200 KG · Llantas: 13 Pulg · Material: Aleación de Acero",
  },
  {
    // Reclasificado de moto-v3 a trimoto-v3 (ver nota en trimoto-v1).
    slug: "trimoto-v3",
    spec: "Motor 600-650W, hasta 25 km/h, autonomía 50-60 km, batería 60V/20Ah",
    description: "Trimoto con asiento retráctil que se convierte en espacio adicional, perfecta para compartir tu viaje con comodidad.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Reclasificado de moto-v4 a trimoto-v4 (ver nota en trimoto-v1).
    slug: "trimoto-v4",
    spec: "Motor 500-850W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Trimoto ideal para viajes acompañados, con gran autonomía y un tercer asiento adicional para llevar a un peque cómodamente.\n\nSoporte: 200 KG · Llantas: 12 Pulg · Material: Aluminio",
  },
  {
    // Reclasificado de moto-v5 a trimoto-v5 (ver nota en trimoto-v1).
    slug: "trimoto-v5",
    spec: "Motor 800-900W, hasta 25 km/h, autonomía 50-60 km, batería 60V/20Ah",
    description: "Con velocidad moderada, pero con un diseño increíble y colores llamativos que destacan en cualquier recorrido.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Reclasificado de moto-v6 a trimoto-v6 (ver nota en trimoto-v1).
    slug: "trimoto-v6",
    spec: "Motor 1500-1700W, hasta 25 km/h, autonomía 50-60 km, batería 60V/32Ah",
    description: "Trimoto con dos asientos amplios, diseñada para disfrutar viajes cómodos en familia o con amigos.\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "moto-zl",
    spec: "Motor 800-1200W, hasta 55 km/h, autonomía 55 km, batería 72V/20Ah",
    description: "Equipo veloz con la sensación de una motoneta, pero con la ventaja de ser eléctrico y colores vibrantes que te harán destacar en cada trayecto.\n\nSoporte: 150 KG · Llantas: 14 Pulg · Material: Acero",
  },
  {
    slug: "patin-c1pro",
    spec: "Motor 500W, hasta 45 km/h, autonomía 40 km, batería 48V/13Ah",
    description: "Estilo scooter tipo sentado con canastilla trasera útil para carga\n\nSoporte: 140 KG · Llantas: 12 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "patin-discover",
    spec: "Motor 3000-3500W, hasta 65 km/h, autonomía 55 km, batería 60V/20Ah",
    description: "Con llantas impresionantes el Discoverer no solo corre con potencia, también roba miradas allá por donde pasa.\n\nSoporte: 150 KG · Llantas: 13.5 Pulg · Material: Acero",
  },
  {
    slug: "patin-e9max-n",
    spec: "Motor 500W, hasta 35 km/h, autonomía 32 km, batería 36V/10.4Ah",
    description: "Versión actualizada con sistema de frenado optimizado\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-e9maxs",
    spec: "Motor 500W, hasta 35 km/h, autonomía 30 km, batería 36V/10Ah",
    description: "Autonomía extendida con amortiguador traseros y delanteros\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo (p. 11): "MODELO M2 PRO / e9 pro"
    // — el JSON traía valores ligeramente distintos (30 km/h, 7.5Ah).
    slug: "patin-e9pro-m2",
    spec: "Motor 350-500W, hasta 32 km/h, autonomía 22 km, batería 36V/7.8Ah",
    description: "Ideal para trayectos cortos en la ciudad, ligero, fácil de transportar y disponible en varios colores.\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-e9t",
    spec: "Motor 350W, hasta 30 km/h, autonomía 25 km, batería 36V/7.8Ah",
    description: "Estructura reforzada ideal para el uso constante en trayectos mixtos\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Metal",
  },
  {
    slug: "patin-f3",
    spec: "Motor 350W, hasta 25 km/h, autonomía 18 km, batería 36V/6Ah",
    description: "Diseño ágil y dinámico para traslados diarios en la ciudad\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-f4",
    spec: "Motor 350W, hasta 28 km/h, autonomía 20 km, batería 36V/7.5Ah",
    description: "Plegado rápido con excelente balance entre autonomía y peso\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-f8",
    spec: "Motor 2x2000W, hasta 85 km/h, autonomía 85 km, batería 72V/35Ah",
    description: "El scooter más potente de la gama con aceleración de competición\n\nSoporte: 180 KG · Llantas: 11 Pulg · Material: Titanio y Aluminio",
  },
  {
    slug: "patin-g2",
    spec: "Motor 800W, hasta 45 km/h, autonomía 45 km, batería 48V/15Ah",
    description: "Diseño deportivo y aerodinámico con frenos de disco dobles\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "patin-g2pro",
    spec: "Motor 800-1640W, hasta 50 km/h, autonomía 50 km, batería 48V/16Ah",
    description: "Con un diseño que se adapta, ofrece buena velocidad y una experiencia de manejo cómoda y divertida.\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "patin-g3pro",
    spec: "Motor 800-1640W, hasta 60 km/h, autonomía 56 km, batería 48V/18Ah",
    description: "Con más velocidad y autonomía que el G2 Pro, y amortiguadores de alto rendimiento lo hacen ideal para sacarle el máximo provecho a cada trayecto.\n\nSoporte: 150 KG · Llantas: 12 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "patin-g4max",
    spec: "Motor 2x1000-1640W, hasta 72 km/h, autonomía 60-70 km, batería 60V/20.8Ah",
    description: "Con un diseño que llama la atención y una velocidad al máximo, el G4 max te garantiza un camino rápido y lleno de estilo.\n\nSoporte: 150 KG · Llantas: 12 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-h10",
    spec: "Motor 1000W, hasta 50 km/h, autonomía 50 km, batería 48V/18Ah",
    description: "Chasis extendido con máxima capacidad de respuesta hidráulica\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-h2",
    spec: "Motor 800W, hasta 45 km/h, autonomía 40 km, batería 48V/13Ah",
    description: "Suspensión de alto desempeño y neumáticos todoterreno\n\nSoporte: 140 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-h2d",
    spec: "Motor 2x800W, hasta 50 km/h, autonomía 45 km, batería 48V/18Ah",
    description: "Motor dual para la máxima potencia en aceleración y pendientes\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-h2d-ultra",
    spec: "Motor 2x1000W, hasta 60 km/h, autonomía 55 km, batería 52V/20Ah",
    description: "Versión extrema con mayor capacidad de aceleración y respuesta frenado\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo (p. 18) — el JSON traía
    // specs y hasta descripción distintas (no mencionaba asiento/cajuela,
    // que sí trae la foto real).
    slug: "patin-h3",
    spec: "Motor 800-1000W, hasta 55 km/h, autonomía 60 km, batería 48V/15Ah",
    description: "Rígido pero cómodo, con un asiento acolchonado y una mini cajuela práctica. Su buena velocidad lo hace ideal para llegar a cualquier destino.\n\nSoporte: 120 KG · Llantas: D.11 T.10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "patin-h4",
    spec: "Motor 1800-2400W, hasta 70 km/h, autonomía 75 km, batería 60V/20.8Ah",
    description: "Scooter resistente y confiable, alcanza hasta 70 km/h para que te sientas seguro y estable en cada trayecto.\n\nSoporte: 120 KG · Llantas: 11 Pulg · Material: Aluminio y acero",
  },
  {
    slug: "patin-m1",
    spec: "Motor 350-500W, hasta 25 km/h, autonomía 15 km, batería 36V/5.2Ah",
    description: "Un equipo eléctrico que no te pesa con su diseño ultraligero\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-m1-elite",
    spec: "Motor 400-500W, hasta 25 km/h, autonomía 16 km, batería 36V/5.2Ah",
    description: "Tan ligero que hasta un niño puede manejarlo y es plegable para caber en cualquier rincón de tu casa\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Metal",
  },
  {
    slug: "patin-m1-max",
    spec: "Motor 350-500W, hasta 32 km/h, autonomía 22 km, batería 36V/7.8Ah",
    description: "El compañero perfecto para tus trayectos con batería de mayor capacidad\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Metal",
  },
  {
    slug: "patin-m4",
    spec: "Motor 500-800W, hasta 40 km/h, autonomía 35 km, batería 48V/10Ah",
    description: "Chasis robusto con manubrio ajustable y luz frontal potente\n\nSoporte: 130 KG · Llantas: 10 Pulg · Material: Aleación de Aluminio",
  },
  {
    slug: "patin-m5elite",
    spec: "Motor 600W, hasta 42 km/h, autonomía 38 km, batería 48V/13Ah",
    description: "Acabados premium con cuadro reforzado y máxima estabilidad\n\nSoporte: 130 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-m5pro",
    spec: "Motor 500W, hasta 40 km/h, autonomía 35 km, batería 48V/11Ah",
    description: "Incluye asiento desmontable para un trayecto más cómodo\n\nSoporte: 130 KG · Llantas: 10 Pulg · Material: Metal",
  },
  {
    slug: "patin-s2",
    spec: "Motor 350-500W, hasta 25 km/h, autonomía 18-20 km, batería 36V/6.6Ah",
    description: "Equipo ligero y divertido con luces en la base\n\nSoporte: 120 KG · Llantas: 8.5 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-s2max",
    spec: "Motor 350-500W, hasta 32 km/h, autonomía 22 km, batería 36V/7.8Ah",
    description: "Equipo ligero y compacto, con un plus de amortiguación\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Metal",
  },
  {
    slug: "patin-s5",
    spec: "Motor 500W, hasta 32 km/h, autonomía 25 km, batería 36V/8.8Ah",
    description: "Potencia adicional para superar pendientes urbanas con mayor soltura\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t1",
    spec: "Motor 800W, hasta 45 km/h, autonomía 45 km, batería 48V/15Ah",
    description: "Modelo urbano robusto con excelente estabilidad a alta velocidad\n\nSoporte: 140 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo (p. 18).
    slug: "patin-t4a",
    spec: "Motor 600-750W, hasta 45 km/h, autonomía 35 km, batería 48V/10Ah",
    description: "Con excelente amortiguación y velocidad de hasta 45 km/h, es ideal para moverse rápido.\n\nSoporte: 120 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t4b",
    spec: "Motor 800W, hasta 45 km/h, autonomía 40 km, batería 48V/13Ah",
    description: "Motor con tracción optimizada para pendientes pronunciadas\n\nSoporte: 140 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t4bn",
    spec: "Motor 800W, hasta 45 km/h, autonomía 42 km, batería 48V/14Ah",
    description: "Edición especial con batería optimizada de mayor densidad\n\nSoporte: 140 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t4d",
    spec: "Motor 2x1000W, hasta 55 km/h, autonomía 50 km, batería 52V/18Ah",
    description: "Doble motor dinámico con opción de tracción sencilla o doble\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t5",
    spec: "Motor 1000W, hasta 50 km/h, autonomía 50 km, batería 48V/18Ah",
    description: "Excelente suspensión de doble resorte para máxima absorción de impactos\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t8a",
    spec: "Motor 800W, hasta 48 km/h, autonomía 45 km, batería 48V/15Ah",
    description: "Estructura pesada de gran estabilidad para tramos largos\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    slug: "patin-t8b",
    spec: "Motor 1200W, hasta 55 km/h, autonomía 55 km, batería 52V/20Ah",
    description: "Motorización superior para usuarios que requieren gran torque\n\nSoporte: 150 KG · Llantas: 10 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo (p. 22).
    slug: "patin-t8max",
    spec: "Motor 800-1000W, hasta 65 km/h, autonomía 65 km, batería 52V/20Ah",
    description: "Equipo con buena velocidad y autonomía, diseño moderno y amortiguadores que garantizan comodidad en cada viaje.\n\nSoporte: 120 KG · Llantas: 12 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-h21",
    spec: "Motor 1000-2140W, hasta 35 km/h, autonomía 60-70 km, batería 60V/58Ah",
    description: "Equipo de carga con capacidad de hasta 600 kg, techo en el área del conductor y bocina con conexión Bluetooth para un viaje más cómodo y entretenido.\n\nSoporte: 600 KG · Llantas: 12 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo (los datos anteriores
    // describían un carguero industrial que no corresponde a este modelo).
    slug: "trimoto-hn-c80-pro",
    spec: "Motor 650-1500W, hasta 30 km/h, autonomía 50 km, batería 60V/32Ah",
    description: "Mantiene la misma comodidad de la V6, pero con techo incorporado para protegerte del sol y la lluvia durante tus viajes.\n\nSoporte: 200 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n1",
    spec: "Motor 500-1300W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Trimoto ideal para salir en familia o con amigos, con dos hileras de asientos cómodos, canasta frontal y asientos removibles que revelan una cajuela.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n2",
    spec: "Motor 650-1500W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Trimoto con dos hileras de asientos cómodos, un poco más ancha y con gran autonomía, perfecta para llegar a cualquier lugar con familia o amigos.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n5",
    spec: "Motor 650-1500W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Cuenta con asientos modificables y techo para protegerte del sol y la lluvia, ideal para viajes cómodos acompañado.\n\nSoporte: 200 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n7",
    spec: "Motor 500-1300W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Trimoto perfecta para compartir viajes, con gran autonomía y un tercer asiento pensado para transportar a un peque con comodidad.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n8",
    spec: "Motor 500-1300W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Ideal para trayectos largos en compañía, con gran autonomía y un tercer asiento y canasta.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-n9",
    spec: "Motor 650-1500W, hasta 30 km/h, autonomía 50 km, batería 60V/32Ah",
    description: "Trimoto espaciosa y cómoda para más de una persona, con canasta, buena velocidad y autonomía suficiente para recorrer largas distancias.\n\nSoporte: 200 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-hn-v1",
    spec: "Motor 500-1300W, hasta 30 km/h, autonomía 50 km, batería 60V/20Ah",
    description: "Con estilo retro y colores pasteles, esta trimoto roba miradas y es un equipo ideal para presumir mientras disfrutas cada viaje.\n\nSoporte: 150 KG · Llantas: 8 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "trimoto-sz-110",
    spec: "Motor 800-1905W, hasta 40 km/h, autonomía 50-60 km, batería 60V/32Ah",
    description: "Vehículo con capacidad de 300 kg, diseño más compacto y área de carga que se convierte en asiento para llevar un acompañante cuando lo necesites.\n\nSoporte: 300 KG · Llantas: 16 Pulg · Material: Acero",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-008",
    spec: "Motor 225W, hasta 8 km/h, autonomía 7 km, batería 7Ah",
    description: "Moto deportikids con posapies para mayor estabilidad. Cuenta con música y luces led.\n\nSoporte: 60 KG · Llantas: 14.2 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-009",
    spec: "Motor 12-18W, hasta 4 km/h, autonomía 3 km, batería 6V/4Ah",
    description: "La cuatrimoto ideal para niñas que les gusten las aventuras y terrenos arriesgados.\n\nSoporte: 30 KG · Llantas: 8.2 Pulg · Material: Metal",
  },
  {
    slug: "vehiculo-infantil-bdq-018",
    spec: "Motor 2x45W, hasta 8 km/h, autonomía 12 km, batería 12V/7Ah",
    description: "Coche montable de dos plazas con reproducción de música MP3\n\nSoporte: 45 KG · Llantas: 8 Pulg · Material: Plástico ABS",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-0818",
    spec: "Motor 40-100W, hasta 4 km/h, autonomía 5 km, batería 12V/4Ah",
    description: "Equipo con cuatro llantas para mayor estabilidad, disponible en 3 colores.\n\nSoporte: 40 KG · Llantas: 6.9 Pulg · Material: Metal",
  },
  {
    slug: "vehiculo-infantil-bdq-1200",
    spec: "Motor 4x45W, hasta 10 km/h, autonomía 18 km, batería 12V/12Ah",
    description: "Camioneta eléctrica de 2 plazas con puertas abatibles\n\nSoporte: 55 KG · Llantas: 11 Pulg · Material: Plástico ABS",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-1206",
    spec: "Motor 2x90W, hasta 6 km/h, autonomía 7 km, batería 12V/7Ah",
    description: "Equipo con bocina para escuchar música y pasar horas de diversión. Cuenta con luces led.\n\nSoporte: 50 KG · Llantas: 13.39 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-1208",
    spec: "Motor 20-28W, hasta 4 km/h, autonomía 5 km, batería 12V/4.5Ah",
    description: "Camioneta infantil con bluetooth y control remoto para mayor seguridad.\n\nSoporte: 30 KG · Llantas: 8.86 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-6088",
    spec: "Motor 250-300W, hasta 24 km/h, autonomía 22 km, batería 24V/8Ah",
    description: "Moto infantil con amortiguación para terrenos complicados. Disponible en diferentes colores.\n\nSoporte: 50 KG · Llantas: 14 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-6288",
    spec: "Motor 12-18W, hasta 4 km/h, autonomía 3 km, batería 6V/4Ah",
    description: "Trimoto con diseño deportivo que cuenta con luces led que prenden en la oscuridad.\n\nSoporte: 30 KG · Llantas: 9.8 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-6388",
    spec: "Motor 20-28W, hasta 4 km/h, autonomía 3 km, batería 12V/4.5Ah",
    description: "Moto infantil tipo chopper con 3 llantas para mayor estabilidad y una caja de almacenamiento.\n\nSoporte: 30 KG · Llantas: 11 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-6688",
    spec: "Motor 12-18W, hasta 4 km/h, autonomía 3 km, batería 6V/4Ah",
    description: "Moto de 3 ruedas, recomendada para menores de 5 años, cuenta con música y luces led.\n\nSoporte: 30 KG · Llantas: 9.8 Pulg · Material: Metal",
  },
  {
    slug: "vehiculo-infantil-bdq-6988",
    spec: "Motor 2x55W, hasta 10 km/h, autonomía 18 km, batería 12V/12Ah",
    description: "Montable estilo tractor con remolque desmontable\n\nSoporte: 60 KG · Llantas: 11 Pulg · Material: Plástico ABS",
  },
  {
    slug: "vehiculo-infantil-bdq-8",
    spec: "Motor 4x45W, hasta 10 km/h, autonomía 18 km, batería 12V/12Ah",
    description: "Coche infantil deportivo con aceleración suave y cinturón de seguridad\n\nSoporte: 60 KG · Llantas: 11 Pulg · Material: Plástico ABS",
  },
  {
    slug: "vehiculo-infantil-bdq-8110",
    spec: "Motor 4x55W, hasta 12 km/h, autonomía 18 km, batería 24V/7Ah",
    description: "Buggy de playa para niños con tracción integral\n\nSoporte: 60 KG · Llantas: 11 Pulg · Material: Plástico ABS",
  },
  {
    slug: "vehiculo-infantil-bdq-9",
    spec: "Motor 45W, hasta 6 km/h, autonomía 10 km, batería 12V/4.5Ah",
    description: "Cuatrimoto infantil con diseño deportivo y sonidos\n\nSoporte: 35 KG · Llantas: 7 Pulg · Material: Plástico ABS",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-bdq-916",
    spec: "Motor 12-18W, hasta 4 km/h, autonomía 3 km, batería 6V/4Ah",
    description: "Trimoto infantil para trayectos cortos, disponible en 3 colores y cuenta con música y luces led.\n\nSoporte: 30 KG · Llantas: 8.7 Pulg · Material: Metal",
  },
  {
    slug: "vehiculo-infantil-bdq-k1",
    spec: "Motor 2x45W, hasta 8 km/h, autonomía 12 km, batería 12V/7Ah",
    description: "Cuatrimoto infantil todoterreno ligera\n\nSoporte: 45 KG · Llantas: 8 Pulg · Material: Plástico ABS",
  },
  {
    slug: "vehiculo-infantil-bdq-s08",
    spec: "Motor 35W, hasta 5 km/h, autonomía 8 km, batería 6V/4.5Ah",
    description: "Montable eléctrico infantil básico para niños pequeños\n\nSoporte: 30 KG · Llantas: 6 Pulg · Material: Plástico ABS",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-e10s",
    spec: "Motor 130-180W, hasta 14 km/h, autonomía 6 km, batería 21.6V/2.5Ah",
    description: "Disponible en varios colores y con luces RGB en los laterales y un pop de color en el manubrio.\n\nSoporte: 70 KG · Llantas: 6.5 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-e11",
    spec: "Motor 100-170W, hasta 16 km/h, autonomía 6 km, batería 21.6V/2.5Ah",
    description: "El scooter ideal para niñas y niños que les guste salir a rodar.\n\nCuenta con luces RGB en los laterales.\n\nSoporte: 75 KG · Llantas: 6.5 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-e2",
    spec: "Motor 100-138W, hasta 15 km/h, autonomía 8 km, batería 24V/2.5Ah",
    description: "Equipo con base antiderrapante y luces RGB que prenden en diferentes colores.\n\nSoporte: 65 KG · Llantas: 6.3 Pulg · Material: Hierro",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-e6",
    spec: "Motor 80-160W, hasta 10 km/h, autonomía 15 km, batería 22.2V/2.5Ah",
    description: "Diseño colorido con una tierna ilustración en la base que no encontrarás en ningún otro equipo.\n\nSoporte: 60 KG · Llantas: 6 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-e8",
    spec: "Motor 120-180W, hasta 15 km/h, autonomía 8 km, batería 22.2V/2Ah",
    description: "Llantas que prenden al rodar y luces RGB en los laterales con todo el estilo Honey Whale.\n\nSoporte: 60 KG · Llantas: D.6.5 T.6 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-j2",
    spec: "Motor 300-350W, hasta 20 km/h, autonomía 12 km, batería 36V/3.6Ah",
    description: "Vehículo de dos ruedas, recomendado para niños de 7 años en adelante. Materiales pesados.\n\nSoporte: 70 KG · Llantas: 12 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-jl-005",
    spec: "Motor 250-350W, hasta 18 km/h, autonomía 10 km, batería 36V/3.6Ah",
    description: "Scooter con asiento y canasta trasera, cuenta con música y faro de luz en el frente.\n\nSoporte: 80 KG · Llantas: 8 Pulg · Material: Aluminio",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-jl-006",
    spec: "Motor 300W, hasta 18 km/h, autonomía 10 km, batería 36V/3.6Ah",
    description: "Este patín cuenta con encendido con llave para mayor seguridad y canastilla trasera.\n\nSoporte: 50 KG · Llantas: 8 Pulg · Material: Metal",
  },
  {
    slug: "vehiculo-infantil-mz007a",
    spec: "Motor 2x55W, hasta 10 km/h, autonomía 15 km, batería 12V/10Ah",
    description: "Cuatrimoto eléctrica grande para niños con llantas de gomas tipo EVA\n\nSoporte: 50 KG · Llantas: 10 Pulg · Material: Plástico ABS / Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-mz007b",
    spec: "Motor 200-250W, hasta 20 km/h, autonomía 7 km, batería 36V/3.6Ah",
    description: "Avalancha con facilidad para derrapar, se recomienda a mayores de 8 años por su velocidad.\n\nSoporte: 70 KG · Llantas: 8-2.8 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-mz008",
    spec: "Motor 150W, hasta 15 km/h, autonomía 6 km, batería 36V/3Ah",
    description: "Avalancha retractil para toda la familia, compatible con bluetooth y luces en el frente.\n\nSoporte: 50 KG · Llantas: 6.3-2.8 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-mz008b",
    spec: "Motor 100-150W, hasta 15 km/h, autonomía 6 km, batería 36V/3Ah",
    description: "Equipo retractil con diseño colorido para pasar horas de diversión con tus hijos.\n\nSoporte: 50 KG · Llantas: 6.3-2.8 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-mz008c",
    spec: "Motor 100-150W, hasta 15 km/h, autonomía 6 km, batería 36V/3Ah",
    description: "Diseño único en este equipo, ideal para niños que les guste derrapar y tener horas de diversión.\n\nSoporte: 50 KG · Llantas: 6.3-2.8 Pulg · Material: Metal",
  },
  {
    // Corregido con la ficha real del catálogo.
    slug: "vehiculo-infantil-nm1",
    spec: "Motor 360W, hasta 22 km/h, autonomía 12 km, batería 36V/4Ah",
    description: "La moto infantil más rápida de Honey Whale, se recomienda a niños mayores de 5 años.\n\nSoporte: 50 KG · Llantas: 12.5 Pulg · Material: Metal",
  },
];

async function main() {
  let updated = 0;
  let missing = 0;

  for (const row of rows) {
    try {
      await adminDb.collection("products").doc(row.slug).update({
        spec: row.spec,
        description: row.description,
      });
      updated++;
    } catch (err) {
      if ((err as { code?: number }).code === 5) {
        // gRPC NOT_FOUND — el slug no existe, no lo inventamos.
        console.warn(`  ⚠ No existe un producto con slug "${row.slug}" — se saltó.`);
        missing++;
        continue;
      }
      throw err;
    }
  }

  console.log(`Specs actualizadas: ${updated} productos, ${missing} slugs no encontrados.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
