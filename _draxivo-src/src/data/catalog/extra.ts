// DRAXIVO 2.0: más variantes de gimnasio, estiramientos y movilidad para los días de descanso.
import { BW, DD, T, W, x, type CatalogEntry } from './types';

const GYM: CatalogEntry[] = [
  // Pecho
  x('press-banca-pausa', 'Press de banca con pausa', 'pecho', 'triceps hombros', 'barra', 'compuesto', W, 'avanzado', 'press-h', 'bench-bar', [
    'Colócate como en el press de banca.',
    'Baja la barra al pecho y mantenla quieta uno o dos segundos.',
    'Empuja con fuerza sin rebotar.',
  ], { role: 'main', aka: ['paused bench'] }),
  x('press-inclinado-multipower', 'Press inclinado en multipower', 'pecho', 'hombros triceps', 'maquina', 'compuesto', W, 'principiante', 'press-h', 'incline-smith', [
    'Banco a 30–45° bajo la barra guiada.',
    'Desbloquea la barra y bájala a la parte alta del pecho.',
    'Empuja hasta estirar los brazos.',
  ], { aka: ['incline smith press'] }),
  x('press-declinado-mancuernas', 'Press declinado con mancuernas', 'pecho', 'triceps', 'mancuernas', 'compuesto', W, 'intermedio', 'press-h', 'decline-db', [
    'Túmbate en el banco declinado con las piernas sujetas.',
    'Baja las mancuernas a los lados de la parte baja del pecho.',
    'Empuja hasta estirar los brazos.',
  ]),
  x('press-hexagonal', 'Press con mancuernas juntas', 'pecho', 'triceps', 'mancuernas', 'compuesto', W, 'principiante', 'press-h', 'bench-db', [
    'Túmbate con las mancuernas juntas sobre el pecho, palmas enfrentadas.',
    'Bájalas apretándolas entre sí.',
    'Empuja sin separarlas.',
  ], { aka: ['squeeze press', 'press hexagonal'] }),
  x('flexiones-arquero', 'Flexiones arquero', 'pecho', 'triceps hombros', 'peso_corporal', 'compuesto', BW, 'avanzado', 'pushup', 'pushup', [
    'Manos muy abiertas y cuerpo en línea.',
    'Baja hacia un lado manteniendo el otro brazo casi estirado.',
    'Empuja y alterna los lados.',
  ], { side: true, aka: ['archer push up'] }),
  x('flexiones-palmada', 'Flexiones con palmada', 'pecho', 'triceps hombros', 'peso_corporal', 'compuesto', BW, 'avanzado', 'plyo', 'pushup', [
    'Baja como en una flexión normal.',
    'Empuja con fuerza para despegar las manos y da una palmada.',
    'Aterriza con los codos algo flexionados.',
  ], { aka: ['clap push up'] }),
  x('aperturas-polea-media', 'Aperturas en polea media', 'pecho', 'hombros', 'polea', 'aislamiento', W, 'principiante', 'fly', 'cable-cross', [
    'Poleas a la altura del pecho, un agarre en cada mano.',
    'Junta las manos delante del pecho en arco.',
    'Vuelve despacio hasta notar estiramiento.',
  ]),
  // Espalda
  x('remo-meadows', 'Remo Meadows', 'espalda', 'biceps', 'barra', 'compuesto', W, 'intermedio', 'row', 'row-landmine', [
    'De lado a la barra anclada, agarra el extremo con una mano.',
    'Rema llevando el codo hacia arriba y atrás.',
    'Baja hasta estirar el brazo.',
  ], { side: true, aka: ['meadows row'] }),
  x('remo-yates', 'Remo Yates', 'espalda', 'biceps', 'barra', 'compuesto', W, 'intermedio', 'row', 'row-bar', [
    'Agarre supino y tronco más erguido que en el remo normal.',
    'Tira de la barra hacia el ombligo.',
    'Baja controlado.',
  ], { aka: ['yates row', 'remo supino'] }),
  x('jalon-supino', 'Jalón con agarre supino', 'espalda', 'biceps', 'polea', 'compuesto', W, 'principiante', 'pull-v', 'lat-pulldown', [
    'Agarra la barra con las palmas hacia ti, a la anchura de los hombros.',
    'Tira hacia la parte alta del pecho.',
    'Sube despacio.',
  ], { role: 'main' }),
  x('remo-polea-unilateral', 'Remo en polea a una mano', 'espalda', 'biceps', 'polea', 'compuesto', W, 'principiante', 'row', 'row-cable', [
    'Sentado o de pie frente a la polea con un agarre.',
    'Tira llevando el codo atrás y gira un poco el tronco.',
    'Vuelve estirando el brazo.',
  ], { side: true }),
  x('dominadas-negativas', 'Dominadas negativas', 'espalda', 'biceps', 'peso_corporal', 'compuesto', BW, 'principiante', 'pull-v', 'pullup', [
    'Sube a la posición alta de la dominada con ayuda de un banco.',
    'Baja lo más lento posible, unos 4–5 segundos.',
    'Vuelve a subir con ayuda y repite.',
  ], { gym: true, aka: ['negative pull up'], tips: ['Es la mejor forma de llegar a tu primera dominada.'] }),
  x('peso-muerto-deficit', 'Peso muerto con déficit', 'espalda', 'isquios gluteos', 'barra', 'compuesto', W, 'avanzado', 'hinge', 'deadlift', [
    'Súbete a un disco o plataforma de pocos centímetros.',
    'Agarra la barra con la espalda neutra.',
    'Levanta como en el peso muerto normal.',
  ], { aka: ['deficit deadlift'] }),
  x('hiperextension-45', 'Hiperextensión a 45°', 'espalda', 'gluteos isquios', 'peso_corporal', 'aislamiento', BW, 'principiante', 'back-ext', 'back-extension', [
    'Ajusta el banco a 45° con la cadera libre.',
    'Baja el tronco flexionando la cadera.',
    'Sube apretando los glúteos.',
  ], { gym: true }),
  x('dominadas-escapulares', 'Dominadas escapulares', 'espalda', 'hombros', 'peso_corporal', 'aislamiento', BW, 'principiante', 'pull-v', 'dead-hang', [
    'Cuélgate de la barra con los brazos estirados.',
    'Baja los hombros sin doblar los codos.',
    'Vuelve a relajarlos despacio.',
  ], { gym: true, aka: ['scapular pull up'] }),
  // Hombros
  x('press-militar-sentado', 'Press militar sentado con barra', 'hombros', 'triceps', 'barra', 'compuesto', W, 'intermedio', 'press-v', 'ohp-seat-bar', [
    'Sentado con respaldo, barra a la altura de la barbilla.',
    'Empuja la barra por encima de la cabeza.',
    'Baja hasta la parte alta del pecho.',
  ], { role: 'main' }),
  x('press-landmine', 'Press landmine', 'hombros', 'pecho triceps', 'barra', 'compuesto', W, 'principiante', 'press-v', 'ohp-bar', [
    'Sujeta el extremo de la barra anclada a la altura del hombro.',
    'Empújala hacia arriba y adelante.',
    'Baja controlando.',
  ], { side: true, aka: ['landmine press'] }),
  x('elevaciones-laterales-maquina', 'Elevaciones laterales en máquina', 'hombros', '', 'maquina', 'aislamiento', W, 'principiante', 'lateral', 'lateral-machine', [
    'Ajusta el asiento para que el hombro quede alineado con el eje.',
    'Eleva los brazos hasta la altura de los hombros.',
    'Baja despacio.',
  ]),
  x('elevaciones-y', 'Elevaciones en Y', 'hombros', 'espalda', 'mancuernas', 'aislamiento', W, 'principiante', 'front-raise', 'front-raise', [
    'Túmbate boca abajo en un banco inclinado con mancuernas ligeras.',
    'Eleva los brazos en diagonal formando una Y.',
    'Baja despacio.',
  ], { aka: ['y raise'] }),
  x('remo-al-menton-polea', 'Remo al mentón en polea', 'hombros', 'espalda', 'polea', 'compuesto', W, 'intermedio', 'lateral', 'upright-row-cable', [
    'De pie frente a la polea baja con una barra corta.',
    'Eleva la barra pegada al cuerpo hasta el pecho.',
    'Baja despacio.',
  ]),
  x('press-kettlebell-unilateral', 'Press a una mano con kettlebell', 'hombros', 'triceps abdominales', 'kettlebell', 'compuesto', W, 'intermedio', 'press-v', 'ohp-kb', [
    'Kettlebell en un hombro y el otro brazo relajado.',
    'Empuja hacia arriba sin inclinar el tronco.',
    'Baja controlado.',
  ], { side: true }),
  // Bíceps
  x('curl-bayesiano', 'Curl bayesiano en polea', 'biceps', '', 'polea', 'aislamiento', W, 'intermedio', 'curl', 'curl-cable', [
    'De espaldas a la polea baja, con el brazo estirado por detrás del cuerpo.',
    'Dobla el codo sin adelantarlo.',
    'Baja hasta estirar del todo.',
  ], { side: true, aka: ['bayesian curl'] }),
  x('curl-martillo-cruzado', 'Curl martillo cruzado', 'biceps', 'antebrazos', 'mancuernas', 'aislamiento', W, 'principiante', 'curl', 'curl-db', [
    'Mancuernas con agarre neutro.',
    'Sube cada mancuerna en diagonal hacia el hombro contrario.',
    'Baja despacio y alterna.',
  ], { aka: ['cross body hammer curl'] }),
  x('curl-arrastre', 'Curl de arrastre', 'biceps', '', 'barra', 'aislamiento', W, 'intermedio', 'curl', 'curl-bar', [
    'Sujeta la barra delante de los muslos.',
    'Súbela pegada al cuerpo llevando los codos hacia atrás.',
    'Baja por el mismo camino.',
  ], { aka: ['drag curl'] }),
  x('curl-polea-alta', 'Curl en polea alta', 'biceps', '', 'polea', 'aislamiento', W, 'intermedio', 'curl', 'curl-cable', [
    'Entre dos poleas altas, un agarre en cada mano y brazos en cruz.',
    'Dobla los codos llevando las manos a las orejas.',
    'Vuelve despacio.',
  ]),
  // Tríceps
  x('press-jm', 'Press JM', 'triceps', 'pecho', 'barra', 'compuesto', W, 'avanzado', 'tri-ext', 'bench-bar', [
    'Túmbate con agarre cerrado y la barra sobre el pecho.',
    'Baja la barra hacia la barbilla doblando los codos hacia delante.',
    'Empuja hasta estirar los brazos.',
  ], { aka: ['jm press'] }),
  x('extension-tate', 'Extensión Tate', 'triceps', '', 'mancuernas', 'aislamiento', W, 'intermedio', 'tri-ext', 'skullcrusher-db', [
    'Túmbate con las mancuernas arriba, palmas hacia los pies.',
    'Baja las mancuernas hacia el pecho abriendo los codos.',
    'Estira los brazos.',
  ], { aka: ['tate press'] }),
  x('patada-triceps-polea', 'Patada de tríceps en polea', 'triceps', '', 'polea', 'aislamiento', W, 'principiante', 'tri-ext', 'kickback', [
    'Inclina el tronco frente a la polea baja con el asa en una mano.',
    'Con el codo pegado, estira el brazo hacia atrás.',
    'Vuelve despacio.',
  ], { side: true, aka: ['cable kickback triceps'] }),
  // Antebrazos
  x('rodillo-muneca', 'Rodillo de muñeca', 'antebrazos', 'hombros', 'otros', 'aislamiento', BW, 'principiante', 'wrist', 'wrist-curl', [
    'Sujeta el rodillo con los brazos al frente.',
    'Enrolla la cuerda girando las muñecas hasta subir el peso.',
    'Desenróllala despacio.',
  ], { aka: ['wrist roller'] }),
  x('colgado-toalla', 'Colgado con toalla', 'antebrazos', 'espalda', 'peso_corporal', 'aislamiento', T, 'intermedio', 'hang', 'dead-hang', [
    'Pasa dos toallas por la barra.',
    'Cuélgate agarrando las toallas.',
    'Aguanta el mayor tiempo posible.',
  ], { gym: true, aka: ['towel hang'] }),
  x('paseo-granjero-barra-hexagonal', 'Paseo del granjero con barra hexagonal', 'antebrazos', 'espalda abdominales cuadriceps', 'barra', 'compuesto', DD, 'intermedio', 'carry', 'farmer', [
    'Colócate dentro de la barra hexagonal y levántala.',
    'Camina con pasos cortos y la espalda erguida.',
    'Registra distancia y tiempo.',
  ]),
  // Cuádriceps
  x('sentadilla-pausa', 'Sentadilla con pausa', 'cuadriceps', 'gluteos', 'barra', 'compuesto', W, 'avanzado', 'squat', 'squat-back', [
    'Baja como en la sentadilla con barra.',
    'Mantén la posición baja dos segundos sin relajarte.',
    'Sube con fuerza.',
  ], { role: 'main', aka: ['pause squat'] }),
  x('sentadilla-zercher', 'Sentadilla Zercher', 'cuadriceps', 'gluteos abdominales', 'barra', 'compuesto', W, 'avanzado', 'squat', 'squat-front', [
    'Sujeta la barra en el pliegue de los codos.',
    'Baja con el tronco erguido.',
    'Sube empujando el suelo.',
  ], { role: 'main', aka: ['zercher squat'] }),
  x('sentadilla-talones-elevados', 'Sentadilla con talones elevados', 'cuadriceps', 'gluteos', 'mancuernas', 'compuesto', W, 'principiante', 'squat', 'squat-goblet', [
    'Apoya los talones en un disco o una cuña.',
    'Baja con el tronco erguido y las rodillas hacia delante.',
    'Sube empujando el suelo.',
  ], { aka: ['heel elevated squat'] }),
  x('sentadilla-pendulo', 'Sentadilla péndulo', 'cuadriceps', 'gluteos', 'maquina', 'compuesto', W, 'principiante', 'squat', 'hack-squat', [
    'Espalda en el respaldo y hombros bajo las almohadillas.',
    'Baja todo lo que puedas controlando.',
    'Empuja con todo el pie.',
  ], { role: 'main', aka: ['pendulum squat'] }),
  x('extension-cuadriceps-unilateral', 'Extensión de cuádriceps a una pierna', 'cuadriceps', '', 'maquina', 'aislamiento', W, 'principiante', 'leg-machine', 'leg-extension', [
    'Ajusta la máquina con una sola pierna bajo el rodillo.',
    'Estira la rodilla hasta arriba.',
    'Baja lentamente.',
  ], { side: true }),
  x('zancada-cruzada', 'Zancada cruzada', 'gluteos', 'cuadriceps', 'peso_corporal', 'compuesto', BW, 'principiante', 'lunge', 'lunge-back', [
    'Da un paso atrás y en diagonal, cruzando por detrás de la otra pierna.',
    'Baja hasta que la rodilla trasera casi toque el suelo.',
    'Vuelve y alterna.',
  ], { side: true, aka: ['curtsy lunge', 'zancada reverencia'] }),
  x('sentadilla-cosaca', 'Sentadilla cosaca', 'cuadriceps', 'gluteos isquios', 'peso_corporal', 'compuesto', BW, 'intermedio', 'lunge', 'cossack', [
    'Pies muy separados.',
    'Baja hacia un lado doblando esa rodilla y estirando la otra pierna.',
    'Pasa al otro lado sin levantarte del todo.',
  ], { side: true, aka: ['cossack squat'] }),
  x('subida-lateral-cajon', 'Subida lateral al cajón', 'cuadriceps', 'gluteos', 'peso_corporal', 'compuesto', BW, 'principiante', 'lunge', 'step-up-bw', [
    'De lado al cajón, apoya el pie más cercano encima.',
    'Sube estirando esa pierna.',
    'Baja despacio.',
  ], { side: true, aka: ['lateral step up'] }),
  x('patinadores', 'Saltos de patinador', 'gluteos', 'cuadriceps gemelos', 'peso_corporal', 'cardio', BW, 'intermedio', 'plyo', 'lateral-lunge', [
    'Salta de lado aterrizando sobre una pierna.',
    'Lleva la otra pierna por detrás sin apoyarla.',
    'Salta al otro lado.',
  ], { aka: ['skaters'] }),
  // Isquios y glúteos
  x('curl-femoral-pie', 'Curl femoral de pie', 'isquios', '', 'maquina', 'aislamiento', W, 'principiante', 'leg-curl', 'leg-curl-standing', [
    'De pie en la máquina con el rodillo detrás del tobillo.',
    'Lleva el talón hacia el glúteo.',
    'Baja despacio.',
  ], { side: true, aka: ['standing leg curl'] }),
  x('glute-ham', 'Elevación glúteo-femoral', 'isquios', 'gluteos', 'maquina', 'compuesto', BW, 'avanzado', 'leg-curl', 'nordic', [
    'Ajusta la máquina GHD con los tobillos sujetos.',
    'Baja el tronco controlando con los isquios.',
    'Sube doblando las rodillas.',
  ], { gym: true, aka: ['glute ham raise', 'ghr'] }),
  x('pull-through', 'Pull-through en polea', 'gluteos', 'isquios', 'polea', 'compuesto', W, 'principiante', 'hinge', 'pull-through', [
    'De espaldas a la polea baja con la cuerda entre las piernas.',
    'Lleva la cadera atrás con la espalda neutra.',
    'Extiende la cadera apretando los glúteos.',
  ], { aka: ['cable pull through'] }),
  x('frog-pump', 'Frog pump', 'gluteos', '', 'peso_corporal', 'aislamiento', BW, 'principiante', 'thrust', 'glute-bridge', [
    'Túmbate boca arriba con las plantas juntas y las rodillas abiertas.',
    'Eleva la cadera apretando los glúteos.',
    'Baja despacio.',
  ]),
  x('patada-gluteo-banda', 'Patada de glúteo con banda', 'gluteos', 'isquios', 'banda', 'aislamiento', BW, 'principiante', 'thrust', 'donkey-kick', [
    'A cuatro patas con la banda en el pie y sujeta con las manos.',
    'Estira la pierna hacia atrás y arriba.',
    'Vuelve despacio.',
  ], { side: true }),
  x('hidrante', 'Hidrante', 'gluteos', '', 'peso_corporal', 'aislamiento', BW, 'principiante', 'abduct', 'donkey-kick', [
    'A cuatro patas.',
    'Separa una rodilla hacia el lado sin girar la cadera.',
    'Baja despacio y repite.',
  ], { side: true, aka: ['fire hydrant'] }),
  x('sentadilla-sumo-mancuerna', 'Sentadilla sumo con mancuerna', 'gluteos', 'cuadriceps', 'mancuernas', 'compuesto', W, 'principiante', 'squat', 'sumo-kb', [
    'Pies muy abiertos y una mancuerna colgando entre las piernas.',
    'Baja con el pecho erguido.',
    'Sube apretando los glúteos.',
  ]),
  x('abduccion-polea', 'Abducción de cadera en polea', 'gluteos', '', 'polea', 'aislamiento', W, 'principiante', 'abduct', 'abduct-cable', [
    'De lado a la polea baja con la tobillera en la pierna más alejada.',
    'Separa la pierna hacia fuera.',
    'Vuelve despacio.',
  ], { side: true }),
  // Gemelos
  x('gemelo-burro', 'Gemelo burro', 'gemelos', '', 'maquina', 'aislamiento', W, 'intermedio', 'calf', 'calf-machine', [
    'Inclina el tronco en la máquina con las puntas en el escalón.',
    'Sube los talones al máximo.',
    'Baja hasta notar estiramiento.',
  ], { role: 'sec', aka: ['donkey calf raise'] }),
  x('gemelo-una-pierna-mancuerna', 'Gemelo a una pierna con mancuerna', 'gemelos', '', 'mancuernas', 'aislamiento', W, 'principiante', 'calf', 'calf-single', [
    'De pie sobre un escalón con una mancuerna en la mano del mismo lado.',
    'Sube sobre la punta del pie.',
    'Baja el talón por debajo del escalón.',
  ], { side: true, role: 'sec' }),
  // Core
  x('plancha-copenhague', 'Plancha Copenhague', 'abdominales', 'cuadriceps', 'peso_corporal', 'aislamiento', T, 'avanzado', 'core-stab', 'side-plank', [
    'De lado, apoya el pie de arriba sobre un banco y el antebrazo en el suelo.',
    'Eleva la cadera con la pierna de abajo en el aire.',
    'Aguanta y cambia de lado.',
  ], { side: true, aka: ['copenhagen plank'] }),
  x('toes-to-bar', 'Pies a la barra', 'abdominales', 'antebrazos espalda', 'peso_corporal', 'aislamiento', BW, 'avanzado', 'core-flex', 'hanging-leg-raise', [
    'Cuélgate de la barra.',
    'Sube los pies hasta tocar la barra.',
    'Baja controlado sin balancearte.',
  ], { gym: true, aka: ['toes to bar'] }),
  x('dragon-flag', 'Dragon flag', 'abdominales', '', 'peso_corporal', 'aislamiento', BW, 'avanzado', 'core-flex', 'leg-raise-lying', [
    'Túmbate en un banco y agárrate detrás de la cabeza.',
    'Eleva el cuerpo recto apoyado sólo en los hombros.',
    'Bájalo lo más lento posible.',
  ], { aka: ['dragon flag'] }),
  x('crunch-maquina', 'Crunch en máquina', 'abdominales', '', 'maquina', 'aislamiento', W, 'principiante', 'core-flex', 'crunch-machine', [
    'Siéntate con los pies sujetos y las asas junto al pecho.',
    'Flexiona el tronco hacia delante.',
    'Vuelve despacio.',
  ]),
  x('plancha-alta', 'Plancha alta', 'abdominales', 'hombros', 'peso_corporal', 'aislamiento', T, 'principiante', 'core-stab', 'pushup', [
    'Apoya las manos bajo los hombros con los brazos estirados.',
    'Cuerpo recto de la cabeza a los talones.',
    'Aguanta el tiempo indicado.',
  ], { aka: ['high plank'] }),
  x('flexion-lateral-mancuerna', 'Flexión lateral con mancuerna', 'abdominales', '', 'mancuernas', 'aislamiento', W, 'principiante', 'core-rot', 'side-bend-db', [
    'De pie con una mancuerna en una mano.',
    'Inclina el tronco hacia ese lado.',
    'Vuelve a la posición erguida.',
  ], { side: true, aka: ['side bend', 'oblicuos'] }),
  x('escaladores-cruzados', 'Escaladores cruzados', 'abdominales', 'hombros', 'peso_corporal', 'compuesto', BW, 'intermedio', 'core-rot', 'mountain-climber', [
    'En plancha con los brazos estirados.',
    'Lleva una rodilla hacia el codo contrario.',
    'Alterna a buen ritmo.',
  ], { aka: ['cross body mountain climbers'] }),
  // Cuerpo completo y cardio
  x('man-maker', 'Man maker', 'cuerpo_completo', 'pecho espalda hombros cuadriceps', 'mancuernas', 'compuesto', W, 'avanzado', 'power', 'renegade-row', [
    'Desde plancha sobre las mancuernas, haz una flexión y un remo con cada brazo.',
    'Salta con los pies hacia las manos y sube las mancuernas a los hombros.',
    'Empújalas por encima de la cabeza.',
  ]),
  x('wall-ball', 'Lanzamiento a la pared (wall ball)', 'cuerpo_completo', 'cuadriceps hombros', 'otros', 'compuesto', W, 'intermedio', 'power', 'thruster-db', [
    'Sujeta el balón junto al pecho frente a una pared.',
    'Haz una sentadilla y lanza el balón hacia arriba al subir.',
    'Recógelo y enlaza la siguiente.',
  ], { aka: ['wall ball'] }),
  x('devil-press', 'Devil press', 'cuerpo_completo', 'pecho hombros gluteos', 'mancuernas', 'compuesto', W, 'avanzado', 'power', 'burpee', [
    'Haz un burpee con las manos sobre las mancuernas.',
    'Al levantarte, lleva las mancuernas del suelo a encima de la cabeza en un solo movimiento.',
    'Bájalas y repite.',
  ]),
  x('bicicleta-asalto', 'Bicicleta de aire (air bike)', 'cardio', 'hombros cuadriceps', 'maquina', 'cardio', DD, 'principiante', 'cardio', 'bike', [
    'Ajusta el sillín.',
    'Pedalea y empuja y tira de los brazos a la vez.',
    'Registra distancia y tiempo.',
  ], { aka: ['assault bike', 'air bike'] }),
  x('sprints', 'Sprints', 'cardio', 'cuadriceps isquios gluteos', 'peso_corporal', 'cardio', DD, 'intermedio', 'cardio', 'run', [
    'Calienta bien antes.',
    'Corre a máxima velocidad durante el tramo indicado.',
    'Recupera andando y repite.',
  ], { aka: ['sprint', 'series de velocidad'] }),
  x('skipping', 'Skipping', 'cardio', 'cuadriceps gemelos', 'peso_corporal', 'cardio', T, 'principiante', 'cardio', 'run', [
    'Corre en el sitio subiendo las rodillas a la altura de la cadera.',
    'Mueve los brazos a la vez.',
    'Mantén el ritmo el tiempo indicado.',
  ], { aka: ['high knees', 'rodillas arriba'] }),
  x('comba-doble', 'Comba doble', 'cardio', 'gemelos hombros', 'otros', 'cardio', BW, 'avanzado', 'cardio', 'jump-rope', [
    'Salta algo más alto que con la comba normal.',
    'Haz pasar la cuerda dos veces por cada salto.',
    'Cuenta las repeticiones válidas.',
  ], { aka: ['double unders'] }),
];

const STRETCH: CatalogEntry[] = [
  x('estiramiento-cuadriceps', 'Estiramiento de cuádriceps de pie', 'movilidad', 'cuadriceps', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'quad-stretch', [
    'De pie, apóyate en una pared si lo necesitas.',
    'Lleva un talón hacia el glúteo y sujeta el pie con la mano.',
    'Mantén las rodillas juntas y la cadera adelante.',
  ], { side: true, aka: ['quad stretch'] }),
  x('estiramiento-flexor-cadera', 'Estiramiento de flexores de cadera', 'movilidad', 'cuadriceps gluteos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'hip-flexor-stretch', [
    'Arrodíllate con una pierna adelantada y la rodilla a 90°.',
    'Aprieta el glúteo de la pierna de atrás.',
    'Lleva la cadera ligeramente hacia delante.',
  ], { side: true, aka: ['hip flexor stretch', 'psoas'] }),
  x('mejor-estiramiento', 'Estiramiento del mundo', 'movilidad', 'gluteos espalda hombros', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'world-stretch', [
    'Da una zancada larga y apoya las manos en el suelo.',
    'Gira el tronco y lleva el brazo del lado de la pierna adelantada hacia el techo.',
    'Vuelve y repite antes de cambiar de lado.',
  ], { side: true, aka: ["world's greatest stretch"] }),
  x('postura-nino', 'Postura del niño', 'movilidad', 'espalda hombros', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'child-pose', [
    'De rodillas, siéntate sobre los talones.',
    'Lleva el pecho hacia los muslos y estira los brazos al frente.',
    'Respira despacio.',
  ], { aka: ["child's pose"] }),
  x('cobra', 'Cobra', 'movilidad', 'abdominales espalda', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'cobra', [
    'Boca abajo con las manos bajo los hombros.',
    'Estira los brazos elevando el pecho y dejando la cadera en el suelo.',
    'Mantén los hombros lejos de las orejas.',
  ], { aka: ['cobra stretch'] }),
  x('perro-boca-abajo', 'Perro boca abajo', 'movilidad', 'isquios gemelos hombros', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'down-dog', [
    'Desde cuatro patas, eleva la cadera formando una V invertida.',
    'Empuja el suelo con las manos y lleva los talones hacia abajo.',
    'Puedes flexionar un poco las rodillas.',
  ], { aka: ['downward dog'] }),
  x('mariposa', 'Estiramiento mariposa', 'movilidad', 'gluteos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'butterfly', [
    'Sentado, junta las plantas de los pies.',
    'Sujeta los pies y deja caer las rodillas hacia fuera.',
    'Mantén la espalda recta.',
  ], { aka: ['butterfly stretch', 'aductores'] }),
  x('estiramiento-pecho-pared', 'Estiramiento de pecho en la pared', 'movilidad', 'pecho hombros', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'chest-stretch', [
    'Apoya la palma y el antebrazo en la pared a la altura del hombro.',
    'Gira el cuerpo hacia el lado contrario.',
    'Mantén sin forzar el hombro.',
  ], { side: true, aka: ['chest stretch'] }),
  x('estiramiento-hombro-cruzado', 'Estiramiento de hombro cruzado', 'movilidad', 'hombros espalda', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'cross-body', [
    'Lleva un brazo estirado por delante del pecho.',
    'Sujétalo con el otro brazo por encima del codo.',
    'Acércalo al pecho suavemente.',
  ], { side: true, aka: ['cross body stretch'] }),
  x('estiramiento-triceps', 'Estiramiento de tríceps', 'movilidad', 'triceps hombros', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'triceps-stretch', [
    'Sube un brazo y dobla el codo llevando la mano a la espalda.',
    'Con la otra mano, empuja suavemente el codo.',
    'Mantén y cambia de brazo.',
  ], { side: true }),
  x('estiramiento-gemelo-pared', 'Estiramiento de gemelo en la pared', 'movilidad', 'gemelos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'calf-stretch', [
    'Apoya las manos en la pared con una pierna atrás.',
    'Mantén el talón de atrás en el suelo y la rodilla estirada.',
    'Lleva la cadera hacia la pared.',
  ], { side: true, aka: ['calf stretch'] }),
  x('estiramiento-figura-4', 'Estiramiento de glúteo en figura 4', 'movilidad', 'gluteos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'figure-four', [
    'Boca arriba, cruza un tobillo sobre la rodilla contraria.',
    'Acerca la pierna de apoyo al pecho.',
    'Notarás el estiramiento en el glúteo.',
  ], { side: true, aka: ['figure four', 'piriforme'] }),
  x('torsion-sentado', 'Torsión sentado', 'movilidad', 'espalda gluteos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'seated-twist', [
    'Sentado con una pierna estirada y la otra cruzada por encima.',
    'Gira el tronco hacia la rodilla doblada.',
    'Crece hacia arriba al respirar.',
  ], { side: true, aka: ['seated twist'] }),
  x('estiramiento-lateral', 'Estiramiento lateral de pie', 'movilidad', 'espalda abdominales', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'side-bend', [
    'De pie, sube un brazo por encima de la cabeza.',
    'Inclina el tronco hacia el lado contrario.',
    'Mantén y cambia de lado.',
  ], { side: true, aka: ['side stretch', 'dorsal'] }),
  x('rodillas-pecho', 'Rodilla al pecho', 'movilidad', 'gluteos espalda', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'knee-hug', [
    'Túmbate boca arriba.',
    'Abraza una rodilla y llévala hacia el pecho.',
    'Mantén y cambia de pierna.',
  ], { side: true, aka: ['knee to chest'] }),
  x('estiramiento-isquios-tumbado', 'Estiramiento de isquiotibiales tumbado', 'movilidad', 'isquios', 'banda', 'movilidad', T, 'principiante', 'mobility', 'leg-raise-lying', [
    'Boca arriba, pasa una banda o toalla por la planta de un pie.',
    'Sube la pierna estirada hasta notar estiramiento.',
    'Mantén y cambia de pierna.',
  ], { side: true }),
];

const MOBILITY: CatalogEntry[] = [
  x('circulos-brazos', 'Círculos de brazos', 'movilidad', 'hombros', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'arm-circles', [
    'De pie con los brazos en cruz.',
    'Dibuja círculos pequeños que se van haciendo grandes.',
    'Cambia de sentido a mitad.',
  ], { aka: ['arm circles'] }),
  x('balanceo-piernas', 'Balanceo de piernas', 'movilidad', 'isquios gluteos', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'leg-swing', [
    'Apóyate en una pared con una mano.',
    'Balancea una pierna adelante y atrás de forma controlada.',
    'Aumenta poco a poco el recorrido.',
  ], { side: true, aka: ['leg swings'] }),
  x('gusano', 'Gusano (inchworm)', 'movilidad', 'isquios hombros abdominales', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'inchworm', [
    'De pie, inclínate y apoya las manos en el suelo.',
    'Camina con las manos hasta la plancha.',
    'Vuelve caminando con las manos hacia los pies.',
  ], { aka: ['inchworm'] }),
  x('sentadilla-profunda', 'Sentadilla profunda mantenida', 'movilidad', 'cuadriceps gluteos', 'peso_corporal', 'movilidad', T, 'principiante', 'mobility', 'deep-squat', [
    'Baja a la sentadilla más profunda que puedas con los talones apoyados.',
    'Empuja las rodillas hacia fuera con los codos.',
    'Respira y mantén.',
  ], { aka: ['deep squat hold'] }),
  x('deslizamientos-pared', 'Deslizamientos en la pared', 'movilidad', 'hombros espalda', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'wall-slide', [
    'De espaldas a la pared con los brazos en W.',
    'Desliza los brazos hacia arriba sin despegarlos de la pared.',
    'Baja despacio.',
  ], { aka: ['wall slides'] }),
  x('cadera-circulos', 'Círculos de cadera de pie', 'movilidad', 'gluteos', 'peso_corporal', 'movilidad', BW, 'principiante', 'mobility', 'leg-swing', [
    'Apóyate en una pared y sube una rodilla.',
    'Dibuja un círculo grande con la rodilla hacia fuera.',
    'Repite en ambos sentidos y cambia de pierna.',
  ], { side: true, aka: ['hip circles'] }),
];

export const EXTRA: CatalogEntry[] = [...GYM, ...STRETCH, ...MOBILITY];
