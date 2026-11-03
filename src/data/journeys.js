// Viajes del Pentateuco. Cada parada: [lon, lat] aproximadas. Las ubicaciones marcadas «aprox» se debaten.
// `via` son puntos de paso entre la parada anterior y esta (siguen ríos o rutas de caravanas).

const CANAAN_VIEW = { w: 30.5, e: 37.0, s: 29.2, n: 33.0 };

export const JOURNEYS = [
  {
    id: "abraham-1",
    group: "Abraham",
    title: "De Ur a Canaán",
    emoji: "🐪",
    icon: "🐪",
    refs: "Génesis 11:27 – 12:8",
    bounds: { w: 33, e: 50, s: 28.5, n: 38 },
    intro:
      "Abram sale de la ciudad de Ur con su familia y sigue el curso del Éufrates hasta Harán. Allí Dios lo llama a ir a una tierra que no conoce, y Abram obedece.",
    readings: [["genesis", 11, "Gn 11–12"]],
    stops: [
      {
        id: "ur", name: "Ur", lon: 46.1, lat: 30.96, ref: "Gn 11:27-31", label: "l",
        what: "Aquí vivía Abram, hijo de Taré. Con su padre, su esposa Sarai y su sobrino Lot, sale de Ur rumbo a Canaán.",
        fact: "El sitio actual es Tell el-Muqayyar, en el sur de Irak. Se conserva un gran zigurat, un templo en forma de escalera dedicado al dios luna. Era una ciudad rica y avanzada.",
      },
      {
        id: "haran", name: "Harán", lon: 39.03, lat: 36.86, ref: "Gn 11:31 – 12:4", label: "r",
        via: [[44.4, 32.55], [42.8, 33.65], [40.15, 35.33], [39.0, 35.95]],
        what: "La familia se establece aquí y Taré muere. Dios llama a Abram: debe dejar su tierra y su parentela, con la promesa de hacer de él una gran nación y bendecir por él a todas las familias de la tierra. Abram tiene 75 años y se va.",
        fact: "Harán queda en el sureste de la actual Turquía y también era un centro de culto al dios luna. Seguían el río Éufrates, la ruta natural de las caravanas.",
      },
      {
        id: "siquem", name: "Siquem", lon: 35.28, lat: 32.21, ref: "Gn 12:5-7", label: "l",
        via: [[37.16, 36.2], [36.3, 33.5]],
        what: "Abram llega a Canaán y recorre la tierra hasta la encina de Moré, en Siquem. Allí Dios le dice que dará esa tierra a su descendencia, y Abram construye un altar. Los cananeos todavía vivían allí.",
        fact: "Siquem estaba en un valle entre los montes Ebal y Gerizim, cerca de la actual Nablus. Siglos después, Jacob comprará un terreno aquí y los huesos de José serán sepultados en él.",
      },
      {
        id: "betel", name: "Betel", lon: 35.22, lat: 31.93, ref: "Gn 12:8", label: "r",
        what: "Abram arma su tienda en el monte al oriente de Betel, con Betel al oeste y Hai al este. Construye otro altar e invoca el nombre del Señor, y luego sigue avanzando hacia el Neguev.",
        fact: "Betel significa «casa de Dios». Antes se llamaba Luz; Jacob le cambiará el nombre después de su sueño (Gn 28:19).",
      },
    ],
    extras: [],
  },

  {
    id: "abraham-2",
    group: "Abraham",
    title: "En la tierra prometida",
    emoji: "⛺",
    icon: "🐪",
    refs: "Génesis 12:9 – 23:20",
    bounds: CANAAN_VIEW,
    intro:
      "Abraham va y viene por Canaán, el Neguev y Egipto. En cada lugar levanta un altar, hace pactos y espera el cumplimiento de la promesa: un hijo y una tierra.",
    readings: [["genesis", 12, "Gn 12–13"], ["genesis", 18, "Gn 18–23"]],
    stops: [
      {
        id: "betel", name: "Betel", lon: 35.22, lat: 31.93, ref: "Gn 12:8-10", label: "t",
        what: "Desde aquí Abram avanza por etapas hacia el sur, hacia el Neguev. Cuando el hambre golpea la tierra, baja a Egipto.",
        fact: "Es el punto de partida de este mapa: Abram ya está dentro de la tierra que Dios le prometió, pero todavía no la posee.",
      },
      {
        id: "egipto", name: "Egipto", lon: 31.3, lat: 30.05, ref: "Gn 12:10-20", label: "t",
        via: [[34.8, 31.2], [34.2, 30.7], [32.9, 30.3]],
        what: "Por el hambre, Abram baja a Egipto. Teme que lo maten por causa de Sarai y dice que es su hermana; el faraón la toma, pero Dios hiere a su casa con plagas y se la devuelve. Abram sale de Egipto con ganado, plata y oro.",
        fact: "Es la primera vez que Egipto aparece en la Biblia como refugio en tiempo de hambre. El relato no dice en qué ciudad estaba el faraón. Siglos después la familia de Jacob también bajará allí.",
        approx: true,
      },
      {
        id: "hebron", name: "Hebrón", lon: 35.1, lat: 31.53, ref: "Gn 13; 18; 23", label: "r",
        via: [[32.9, 30.3], [34.2, 30.7], [34.8, 31.2], [35.22, 31.93]],
        what: "Regresa por el Neguev y pasa otra vez por Betel. Allí él y Lot, con tanto ganado, deben separarse: Lot elige el valle del Jordán y Abram se queda en Canaán. Dios le renueva la promesa y Abram se instala junto a las encinas de Mamre, en Hebrón, donde edifica otro altar. Aquí Dios le anuncia el nacimiento de Isaac (cap. 18) y aquí sepultará a Sara, en la cueva de Macpela (cap. 23).",
        fact: "Hebrón es una de las ciudades más antiguas del mundo. En la cueva de Macpela fueron sepultados también Isaac, Rebeca, Lea y Jacob.",
      },
      {
        id: "gerar", name: "Gerar", lon: 34.6, lat: 31.4, ref: "Gn 20", label: "l",
        what: "Abraham se traslada al Neguev y vive un tiempo en Gerar. Vuelve a decir que Sara es su hermana; el rey Abimelec la toma, pero Dios le habla en sueños y se la devuelve. Abraham ora y Dios sana a la casa de Abimelec.",
        fact: "Gerar estaba en el límite entre la llanura costera y el desierto. Isaac repetirá allí casi la misma historia con Rebeca (Gn 26).",
        approx: true,
      },
      {
        id: "beerseba", name: "Beerseba", lon: 34.79, lat: 31.25, ref: "Gn 21:22-34", label: "l",
        what: "Abraham y Abimelec hacen un pacto por un pozo. Abraham planta un tamarisco e invoca allí el nombre del Dios eterno. También por aquí vagaron Agar e Ismael en el desierto.",
        fact: "Beerseba significa «pozo del juramento» (o «de los siete»). Quedó como el extremo sur de la tierra de Israel.",
      },
      {
        id: "moria", name: "Moria", lon: 35.235, lat: 31.778, ref: "Gn 22:1-19", label: "r",
        what: "Dios pone a prueba a Abraham y le pide ofrecer a Isaac. Abraham obedece, confiando en que Dios proveerá; en el último momento el ángel lo detiene y Dios provee un carnero. Abraham llama al lugar «El Señor proveerá».",
        fact: "La tradición une este monte con Jerusalén, donde después se construyó el templo (2 Cr 3:1). El viaje desde Beerseba duró tres días (Gn 22:4).",
        approx: true,
      },
    ],
    extras: [
      {
        id: "sodoma", name: "Sodoma", lon: 35.47, lat: 31.12, ref: "Gn 13:10-13; 18–19", label: "r",
        what: "Lot escogió la fértil llanura del Jordán y acabó viviendo en Sodoma. Abraham intercedió por la ciudad y después vio desde las alturas cercanas a Hebrón el humo de su destrucción (Gn 19:27-28).",
        fact: "La ubicación exacta de Sodoma se debate: se ha propuesto al sur o al norte del mar Muerto.",
        approx: true,
      },
    ],
  },

  {
    id: "jacob-1",
    group: "Jacob",
    title: "La huida a Harán",
    emoji: "🪜",
    icon: "🐑",
    refs: "Génesis 28 – 31",
    bounds: { w: 33.5, e: 41, s: 30.5, n: 37.5 },
    intro:
      "Jacob huye de su hermano Esaú, sueña con una escalera en Betel y pasa unos veinte años con su tío Labán, en Harán.",
    readings: [["genesis", 28, "Gn 28–31"]],
    stops: [
      {
        id: "beerseba", name: "Beerseba", lon: 34.79, lat: 31.25, ref: "Gn 28:10", label: "l",
        what: "Jacob sale de Beerseba rumbo a Harán. Huye de la ira de Esaú, a quien había quitado la bendición, y sus padres lo envían a buscar esposa entre la familia de su madre.",
        fact: "Va solo y sin nada. Más tarde regresará con familia, rebaños y sirvientes.",
      },
      {
        id: "betel", name: "Betel", lon: 35.22, lat: 31.93, ref: "Gn 28:11-22", label: "r",
        what: "En su primera noche de camino sueña con una escalera entre la tierra y el cielo. Dios le repite la promesa hecha a Abraham y le dice que estará con él. Al despertar, Jacob levanta como señal la piedra en que apoyó la cabeza y llama al lugar Betel.",
        fact: "Jacob descubre que Dios estaba en ese lugar sin que él lo supiera. Es el primer encuentro personal de Jacob con Dios.",
      },
      {
        id: "haran", name: "Harán", lon: 39.03, lat: 36.86, ref: "Gn 29–31", label: "l",
        via: [[36.3, 33.5], [37.16, 36.2]],
        what: "Jacob llega a casa de su tío Labán. Trabaja siete años por Raquel, es engañado y recibe primero a Lea, y trabaja otros siete por Raquel. Aquí nacen once de sus hijos y crecen sus rebaños. En total pasan unos veinte años.",
        fact: "Harán es la misma ciudad donde se detuvo Abraham. La familia conservaba lazos allí.",
      },
    ],
    extras: [],
  },

  {
    id: "jacob-2",
    group: "Jacob",
    title: "El regreso a Canaán",
    emoji: "🏠",
    icon: "🐑",
    refs: "Génesis 31 – 35",
    bounds: { w: 34.0, e: 36.9, s: 31.2, n: 32.8 },
    intro:
      "Después de veinte años, Jacob vuelve con sus esposas, sus hijos y sus rebaños. En el camino lucha con Dios, se reconcilia con Esaú y recibe un nuevo nombre: Israel.",
    readings: [["genesis", 31, "Gn 31–35"]],
    stops: [
      {
        id: "galaad", name: "Monte Galaad", lon: 35.85, lat: 32.4, ref: "Gn 31:21-55", label: "r",
        what: "Jacob huye con sus familias y rebaños. Labán lo alcanza en los montes de Galaad, pero Dios le había advertido en sueños que no le hiciera daño. Hacen un pacto y levantan un montón de piedras como testimonio.",
        fact: "Galaad es la región montañosa al oriente del Jordán. Al montón de piedras lo llamaron «Galaad», que significa «montón de testimonio».",
        approx: true,
      },
      {
        id: "peniel", name: "Peniel", lon: 35.69, lat: 32.19, ref: "Gn 32:22-32", label: "r",
        what: "De noche, junto al arroyo Jaboc, Jacob lucha hasta el amanecer con un hombre que es Dios. Queda cojo y recibe un nuevo nombre: Israel. Llama al lugar Peniel, «rostro de Dios». Al día siguiente se reconcilia con Esaú.",
        fact: "De aquí viene el nombre «Israel», que el texto explica como «el que lucha con Dios». Es el origen del nombre del pueblo.",
        approx: true,
      },
      {
        id: "siquem", name: "Siquem", lon: 35.28, lat: 32.21, ref: "Gn 33:18 – 34:31", label: "l",
        what: "Jacob acampa frente a la ciudad, compra un terreno y levanta un altar. En Siquem ocurre también la dolorosa historia de Dina y la venganza de sus hermanos.",
        fact: "Es el terreno que Jacob compró y donde, siglos después, se sepultarán los huesos de José.",
      },
      {
        id: "belen", name: "Betel y Belén", lon: 35.2, lat: 31.7, ref: "Gn 35:1-20", label: "l",
        via: [[35.22, 31.93]],
        what: "Dios manda a Jacob volver a Betel. Allí entierra los ídolos de su casa, levanta un altar y Dios confirma su nuevo nombre. De camino a Efrata (Belén) muere Raquel al dar a luz a Benjamín.",
        fact: "Belén es la ciudad de donde saldrá el rey David y donde nacerá Jesús (Miqueas 5:2).",
      },
      {
        id: "hebron", name: "Hebrón", lon: 35.1, lat: 31.53, ref: "Gn 35:27-29", label: "l",
        what: "Jacob regresa a casa de su padre Isaac, en Mamre. Isaac muere a los 180 años y lo sepultan sus hijos Esaú y Jacob.",
        fact: "Aquí termina el viaje de Jacob y comienza la historia de José.",
      },
    ],
    extras: [],
  },

  {
    id: "jose",
    group: "José",
    title: "De Hebrón a Egipto",
    emoji: "🧥",
    icon: "🐪",
    refs: "Génesis 37 – 47",
    bounds: CANAAN_VIEW,
    intro:
      "José, vendido por sus hermanos, es llevado a Egipto como esclavo. Allí Dios lo levanta hasta ser gobernador, y años después toda su familia baja a vivir bajo su cuidado.",
    readings: [["genesis", 37, "Gn 37–47"]],
    stops: [
      {
        id: "hebron", name: "Hebrón", lon: 35.1, lat: 31.53, ref: "Gn 37:14", label: "l",
        what: "Jacob envía a José, de 17 años, a ver cómo están sus hermanos y el rebaño.",
        fact: "José era el hijo preferido de su padre, y sus hermanos lo envidiaban, en parte por su famosa túnica.",
      },
      {
        id: "siquem", name: "Siquem", lon: 35.28, lat: 32.21, ref: "Gn 37:12-17", label: "l",
        what: "Los hermanos pastoreaban cerca de Siquem. Allí un hombre le dice a José que se habían ido a Dotán.",
        fact: "Desde Hebrón son unos 75 km en línea recta: José recorre toda esa distancia a pie para cumplir el encargo de su padre.",
      },
      {
        id: "dotan", name: "Dotán", lon: 35.24, lat: 32.41, ref: "Gn 37:17-36", label: "r",
        what: "Los hermanos, llenos de envidia, lo arrojan a una cisterna vacía. Después lo venden por veinte piezas de plata a unos mercaderes ismaelitas que van camino a Egipto.",
        fact: "Dotán estaba junto a una ruta comercial que unía Galaad con Egipto. Los mercaderes llevaban especias, bálsamo y mirra.",
      },
      {
        id: "egipto", name: "Egipto", lon: 31.3, lat: 29.95, ref: "Gn 39 – 41", label: "t",
        via: [[34.7, 32.1], [34.45, 31.5], [33.0, 31.05], [32.3, 30.7]],
        what: "José sirve en la casa de Potifar, es acusado falsamente y va a la cárcel. Allí interpreta sueños; al interpretar los del faraón es nombrado gobernador de todo Egipto, a los 30 años, y prepara al país para siete años de hambre.",
        fact: "El relato no dice en qué ciudad vivía el faraón; muchos piensan en la zona de Menfis, cerca del actual El Cairo.",
        approx: true,
      },
      {
        id: "gosen", name: "Gosén", lon: 31.85, lat: 30.55, ref: "Gn 45 – 47", label: "r",
        what: "Durante el hambre, los hermanos bajan a comprar grano. José se da a conocer y los perdona, y trae a toda su familia. Jacob, que había salido de Beerseba, y unas 70 personas se establecen en Gosén.",
        fact: "Gosén era una región fértil al este del delta del Nilo, buena para el pastoreo. Allí crecerá el pueblo hasta el Éxodo.",
        approx: true,
      },
    ],
    extras: [],
  },

  {
    id: "exodo-1",
    group: "Éxodo",
    title: "De Egipto al Sinaí",
    emoji: "🌊",
    icon: "🚶",
    refs: "Éxodo 12 – 19",
    bounds: { w: 31, e: 36, s: 27.5, n: 31.8 },
    intro:
      "Dios saca a su pueblo de Egipto con mano poderosa, abre el mar y los guía por el desierto hasta el monte donde hará alianza con ellos. Las ubicaciones exactas del trayecto se discuten; este mapa sigue la ruta tradicional.",
    readings: [["exodo", 12, "Éx 12–19"]],
    stops: [
      {
        id: "ramses", name: "Ramesés", lon: 31.83, lat: 30.8, ref: "Éx 12:37", label: "t",
        what: "Después de la décima plaga y la Pascua, el faraón deja ir al pueblo. Salen de Ramesés unos 600.000 hombres de a pie, sin contar los niños, junto con mucha gente de toda clase y ganado.",
        fact: "Ramesés puede ser la ciudad llamada Pi-Ramsés, en el delta oriental. Los israelitas habían trabajado construyendo ciudades de almacenaje (Éx 1:11).",
        approx: true,
      },
      {
        id: "sucot", name: "Sucot", lon: 32.1, lat: 30.55, ref: "Éx 12:37; 13:20", label: "r",
        what: "Es la primera parada de la salida. Allí hornean panes sin levadura con la masa que habían sacado de Egipto.",
        fact: "Sucot significa «cobertizos». Suele ubicarse en el Wadi Tumilat, aunque no es seguro.",
        approx: true,
      },
      {
        id: "mar", name: "El mar", lon: 32.55, lat: 30.15, ref: "Éx 14", label: "r",
        what: "Dios guía con una columna de nube de día y una de fuego de noche. El faraón los persigue con sus carros y el pueblo queda entre el mar y el ejército. Dios abre el mar, pasan en seco y las aguas cubren a los egipcios.",
        fact: "El nombre hebreo se suele traducir «Mar Rojo», pero también puede entenderse como «mar de las cañas». El lugar exacto del cruce sigue debatido.",
        approx: true,
      },
      {
        id: "mara", name: "Mara", lon: 32.95, lat: 29.5, ref: "Éx 15:22-26", label: "r",
        what: "Tres días caminan sin hallar agua. En Mara el agua es amarga y el pueblo murmura. Dios le muestra a Moisés un árbol que, echado al agua, la vuelve dulce.",
        fact: "Mara significa «amargura». Es la primera queja del pueblo después de haber cruzado el mar.",
        approx: true,
      },
      {
        id: "elim", name: "Elim", lon: 33.35, lat: 28.95, ref: "Éx 15:27", label: "r",
        what: "Llegan a un oasis con doce fuentes de agua y setenta palmeras, y acampan allí junto al agua.",
        fact: "Después de la amargura, Dios les da descanso. Doce fuentes para doce tribus.",
        approx: true,
      },
      {
        id: "refidim", name: "Refidim", lon: 33.65, lat: 28.62, ref: "Éx 17", label: "l",
        what: "No hay agua otra vez. Dios manda a Moisés golpear la roca y sale agua. Allí Amalec ataca al pueblo; mientras Moisés mantiene las manos en alto, Israel vence con Josué al frente.",
        fact: "Es el primer combate de Israel como pueblo. Un detalle: Aarón y Hur sostienen los brazos cansados de Moisés (17:12).",
        approx: true,
      },
      {
        id: "sinai", name: "Monte Sinaí", lon: 33.975, lat: 28.54, ref: "Éx 19", label: "r",
        what: "Tres meses después de la salida llegan al Sinaí. Dios se manifiesta en el monte con truenos, fuego y humo, y entrega los Diez Mandamientos y la ley. El pueblo acepta la alianza. Allí permanecerán cerca de un año.",
        fact: "La tradición identifica el monte con Jebel Musa («monte de Moisés»), en el sur del Sinaí, donde hoy está el monasterio de Santa Catalina. Otros proponen otros lugares.",
        approx: true,
      },
    ],
    extras: [],
  },

  {
    id: "exodo-2",
    group: "Éxodo",
    title: "Del Sinaí a Moab",
    emoji: "🏜️",
    icon: "🚶",
    refs: "Números 10 – Deuteronomio 34",
    bounds: { w: 32.5, e: 37, s: 28, n: 32.5 },
    intro:
      "Una generación entera recorre el desierto: se rebela en Cades, vaga cuarenta años y por fin llega a las llanuras de Moab, frente a la tierra prometida. Moisés la mira desde el monte Nebo.",
    readings: [["numeros", 10, "Nm 10–36"], ["deuteronomio", 1, "Dt 1–34"]],
    stops: [
      {
        id: "sinai", name: "Sinaí", lon: 33.975, lat: 28.54, ref: "Nm 10:11-12", label: "r",
        what: "Después de casi un año en el Sinaí, la nube se levanta y el pueblo parte en orden, tribu por tribu, siguiendo el arca.",
        fact: "El campamento se organizaba alrededor del tabernáculo, con tres tribus en cada lado.",
        approx: true,
      },
      {
        id: "cades", name: "Cades-barnea", lon: 34.42, lat: 30.69, ref: "Nm 13–14", label: "r",
        via: [[34.2, 29.7]],
        what: "Desde aquí Moisés envía doce espías a Canaán. Diez dan un mal informe y el pueblo se rebela. Dios decreta que esa generación no entrará a la tierra: serán cuarenta años en el desierto. Solo Josué y Caleb confiaron.",
        fact: "Cades es un oasis en el límite sur de Canaán. Israel pasa allí mucho tiempo y allí muere María (Nm 20:1).",
        approx: true,
      },
      {
        id: "hor", name: "Monte Hor", lon: 35.4, lat: 30.32, ref: "Nm 20:22-29", label: "r",
        what: "Edom no deja pasar al pueblo por su territorio. En el monte Hor muere Aarón y su hijo Eleazar recibe las vestiduras de sumo sacerdote.",
        fact: "La tradición lo identifica con Jebel Harún, cerca de Petra, aunque su ubicación es incierta.",
        approx: true,
      },
      {
        id: "ezion", name: "Ezión-geber", lon: 35.0, lat: 29.53, ref: "Nm 21:4-9; 33:35", label: "l",
        what: "Como Edom no los deja pasar, rodean su territorio por el camino del Mar Rojo. El pueblo se impacienta y vienen serpientes ardientes. Moisés levanta una serpiente de bronce y quien la miraba vivía.",
        fact: "Ezión-geber estaba en el golfo de Aqaba; Salomón tendrá allí un puerto (1 R 9:26). Jesús recordará la serpiente levantada en Juan 3:14.",
        approx: true,
      },
      {
        id: "arnon", name: "Arnón", lon: 35.78, lat: 31.47, ref: "Nm 21:10-35", label: "r",
        via: [[36.05, 30.1], [36.15, 31.0]],
        what: "Rodean Edom y Moab hasta el arroyo Arnón, frontera de los amorreos. Allí Israel derrota al rey Sehón y luego a Og, rey de Basán, y toma su tierra.",
        fact: "El Arnón (hoy Wadi Mujib) desemboca en el mar Muerto por un cañón profundo.",
      },
      {
        id: "moab", name: "Llanuras de Moab y monte Nebo", lon: 35.725, lat: 31.8, ref: "Nm 22 – Dt 34", label: "t",
        what: "Acampan frente a Jericó. Balaam intenta maldecir a Israel pero termina bendiciéndolo. Moisés pronuncia sus discursos (Deuteronomio), nombra a Josué y sube al monte Nebo, desde donde ve la tierra prometida. Allí muere.",
        fact: "Desde el monte Nebo se ven el valle del Jordán, el mar Muerto y, en días claros, hasta las colinas de Judea. Deuteronomio dice que Dios mismo lo sepultó (Dt 34:6).",
      },
    ],
    extras: [],
  },
];

export const GROUPS = ["Abraham", "Jacob", "José", "Éxodo"];
