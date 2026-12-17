// Fuentes de consulta. La fecha corresponde al cotejo editorial, no a una revisión clínica.
export const checked = '2026-12-17';
export const resources = {
  citas: [
    'Ministerio de Salud Pública · Citas médicas',
    'https://www.salud.gob.ec/agendamiento-de-citas-medicas/',
  ],
  urgencias: [
    'Servicio Integrado de Seguridad ECU 911',
    'https://www.ecu911.gob.ec/servicio-integrado-de-seguridad-ecu-911/',
  ],
  higiene: [
    'Planned Parenthood · Cuidado de la vulva y la vagina',
    'https://www.plannedparenthood.org/es/temas-de-salud/para-adolescentes/pubertad/mi-vulva-y-vagina-son-normales',
  ],
  flujo: [
    'MedlinePlus · Picazón y flujo vaginal',
    'https://medlineplus.gov/spanish/ency/article/003158.htm',
  ],
  colicos: [
    'MedlinePlus · Períodos menstruales dolorosos',
    'https://medlineplus.gov/spanish/ency/article/003150.htm',
  ],
  dolor: [
    'MedlinePlus · Dolor menstrual',
    'https://medlineplus.gov/spanish/periodpain.html',
  ],
  sueno: [
    'MedlinePlus · Dormir bien',
    'https://medlineplus.gov/spanish/healthysleep.html',
  ],
  estres: [
    'OMS · Preguntas y respuestas sobre el estrés',
    'https://www.who.int/es/news-room/questions-and-answers/item/stress',
  ],
  consentir: [
    'Planned Parenthood · Consentimiento sexual',
    'https://www.plannedparenthood.org/es/temas-de-salud/relaciones/consentimiento-sexual',
  ],
  hablar: [
    'Planned Parenthood · Hablar de sexo con tu pareja',
    'https://www.plannedparenthood.org/es/temas-de-salud/sexo-placer/sexo-y-placer/como-hablo-con-mi-pareja-sobre-sexo',
  ],
  its: [
    'OMS · Infecciones de transmisión sexual',
    'https://www.who.int/es/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)',
  ],
  pruebas: [
    'MedlinePlus · Pruebas de ITS',
    'https://medlineplus.gov/spanish/pruebas-de-laboratorio/pruebas-de-infecciones-de-transmision-sexual-its/',
  ],
  vihEcuador: [
    'Ministerio de Salud Pública de Ecuador · Acceso a la prueba rápida de VIH',
    'https://www.salud.gob.ec/gobierno-del-ecuador-supera-la-meta-mundial-de-diagnostico-de-vih-y-garantiza-una-vida-plena-a-mas-de-44-800-personas-con-tratamiento-continuo/',
  ],
  pep: [
    'OMS · Profilaxis posterior a la exposición al VIH (en inglés)',
    'https://www.who.int/publications/i/item/9789240095137',
  ],
  condon: [
    'OMS · Preservativos',
    'https://www.who.int/es/news-room/fact-sheets/detail/condoms',
  ],
  externo: [
    'Planned Parenthood · Cómo usar el condón',
    'https://www.plannedparenthood.org/es/temas-de-salud/anticonceptivos/el-condon/como-se-pone-un-condon',
  ],
  emergencia: [
    'OMS · Anticoncepción de urgencia',
    'https://www.who.int/es/news-room/fact-sheets/detail/emergency-contraception',
  ],
};
export const topics = {
  cuerpo: ['Cuidado íntimo', 'silueta'],
  vinculos: ['Placer y vínculos', 'encuentro'],
  sexual: ['Salud sexual', 'brote'],
  salud: ['Salud diaria', 'descanso'],
};
export const guides = [
  {
    slug: 'higiene-intima',
    topic: 'cuerpo',
    title: '¿Cómo cuido mi vulva?',
    tags: 'lavado lavar jabón limpieza vagina olor flujo vaginal higiene genital picor pica picazón ardor irritación',
    answer:
      'Puedes lavar suavemente la vulva con agua tibia. La vagina se limpia sola y no necesita lavados internos.',
    sections: [
      [
        '¿Qué parte es cuál?',
        'La vulva es la parte externa de los genitales. Incluye los labios y la zona que rodea la entrada de la vagina. La vagina es el canal interno. Es fácil confundir los nombres al contar lo que sientes en una consulta.',
      ],
      [
        'En la ducha',
        'Lava con suavidad los pliegues externos y seca la zona sin frotar. Evita las duchas vaginales, los aerosoles perfumados y los limpiadores dentro de la vagina. Pueden causar irritación.',
      ],
      [
        '¿Y si noto un olor diferente?',
        'El flujo y el olor pueden variar durante el ciclo. Si notas un olor fuerte y nuevo, picazón, ardor o un cambio llamativo en el flujo, consulta con personal de salud. Si tienes fiebre junto con dolor pélvico o abdominal, busca atención de inmediato.',
      ],
    ],
    action:
      'Para explicar una molestia, puede ayudarte distinguir dónde la sientes, desde cuándo y qué cambió en tu rutina.',
    sources: ['higiene', 'flujo'],
    related: 'dolor-menstrual',
  },
  {
    slug: 'consentimiento',
    topic: 'vinculos',
    title: '¿Puedo cambiar de opinión?',
    tags: 'poner límites consentimiento consentir decir parar cambiar parecer permiso sí no pareja presión intimidad',
    answer:
      'Sí. Puedes cambiar de opinión en cualquier momento, incluso si ya habías dicho que sí. Si alguien quiere parar, la actividad se detiene.',
    sections: [
      [
        'Un sí para cada momento',
        'Aceptar un beso solo significa que quieres ese beso. Estar en pareja, haberlo disfrutado antes o haber empezado a acercarse no obliga a nadie a continuar. El acuerdo tiene que ser libre, claro y específico.',
      ],
      [
        'Cuando hay dudas',
        'Si la otra persona guarda silencio, se aparta o parece incómoda, detente. Pregunta cómo se siente y dale espacio para responder. Si no hay un sí claro, no sigas. Una persona dormida o demasiado intoxicada para decidir no puede consentir.',
      ],
      [
        'Palabras que puedes hacer tuyas',
        '«¿Te gustaría que te besara?» deja espacio para elegir. «Hasta aquí me siento bien» o «Quiero parar» también son respuestas completas. No tienes que justificar un límite.',
      ],
    ],
    action:
      'Si escuchas un «no», respétalo sin discutir ni insistir. Puedes responder «Gracias por decírmelo, paramos aquí».',
    sources: ['consentir'],
    related: 'hablar-de-placer',
  },
  {
    slug: 'pruebas-its',
    topic: 'sexual',
    title: '¿Necesito pruebas de ITS si me siento bien?',
    tags: 'examen chequeo ETS VIH sida test análisis detectar hacer hago pedir solicitar prueba rápida gratis gratuita infecciones transmisión sexual síntomas pruebas PEP condón roto',
    answer:
      'Es posible. Muchas infecciones de transmisión sexual (ITS) no dan señales. Un profesional de salud puede ayudarte a elegir qué pruebas hacerte y cuándo.',
    alert:
      'Si pudiste exponerte al VIH, busca atención urgente ahora. La profilaxis posexposición (PEP) debe iniciarse cuanto antes, idealmente en las primeras 24 horas y a más tardar a las 72 horas. Si pasó más tiempo, consulta igualmente.',
    sections: [
      [
        '¿Qué me pueden preguntar?',
        'La fecha del contacto, si hubo sexo oral, vaginal o anal y qué protección usaste ayudan a decidir qué muestras hacen falta. También es útil mencionar si una pareja recibió un diagnóstico o si tienes molestias.',
      ],
      [
        '¿Qué tipo de prueba me harán?',
        'Depende de la infección que se quiera detectar. Pueden pedir sangre u orina, o tomar una muestra con un hisopo en una zona concreta, como la garganta. Pregunta qué incluye cada prueba.',
      ],
      [
        'Dónde pedir una prueba de VIH en Ecuador',
        'El Ministerio de Salud Pública indica que puedes pedir una prueba rápida de VIH gratuita, voluntaria y confidencial en los centros de salud del país. Esa prueba solo detecta el VIH. Pregunta por separado qué otras pruebas de ITS te convienen.',
      ],
      [
        'Antes de irte',
        'Pregunta cuándo recibirás los resultados y si una prueba hecha ahora tendría que repetirse. Si alguna da positivo, pide indicaciones sobre tratamiento, prevención y cómo avisar a tus parejas.',
      ],
    ],
    action:
      'Una forma de empezar es decir «Me siento bien, pero quiero saber qué pruebas me convienen y en qué fechas».',
    sources: ['its', 'pruebas', 'vihEcuador', 'pep'],
    related: 'preservativo',
  },
  {
    slug: 'dormir-mejor',
    topic: 'salud',
    title: '¿Cómo puedo dormir mejor?',
    tags: 'sueño insomnio descanso noche cansancio cafeína dormir conciliar cuesta no duermo desvelo',
    answer:
      'Prueba a levantarte a una hora parecida cada día. Una rutina sencilla al final de la jornada también puede ayudarte a descansar.',
    sections: [
      [
        'Prepara la noche durante el día',
        'Observa a qué hora tomas el último café. La cafeína de la tarde o de la noche puede dificultar el sueño. Si trabajas por turnos y tomas café, prueba a reservarlo para el comienzo del turno.',
      ],
      [
        'Hazle espacio al descanso',
        'Si puedes, baja la luz, deja el teléfono a un lado y elige una actividad tranquila que te guste. Leer unas páginas o escuchar música suave puede marcar el final del día. Procura que tu dormitorio esté fresco y oscuro.',
      ],
      [
        '¿Cuándo pedir ayuda?',
        'Si los problemas para dormir continúan, te cuesta mantenerte despierto durante el día o el cansancio afecta tu rutina, coméntalo en consulta. Cuenta cuánto tiempo duermes y cómo te sientes al despertar.',
      ],
    ],
    action:
      'Esta noche elige un solo cambio que puedas repetir mañana. ¿Qué te resulta más fácil, adelantar el último café o apagar antes la pantalla?',
    sources: ['sueno'],
    related: 'estres',
  },
  {
    slug: 'dolor-menstrual',
    topic: 'cuerpo',
    title: '¿Cuándo consultar por dolor menstrual?',
    tags: 'menstruación cólicos regla ciclo periodo dolor duele dolores pélvico dismenorrea',
    answer:
      'Si los cólicos te impiden estudiar, trabajar o hacer tu vida habitual, vale la pena pedir una consulta. También si el dolor empeora o aparece fuera de la menstruación.',
    alert:
      'Busca atención inmediata si el dolor es repentino o intenso, si tienes fiebre y dolor pélvico o si el dolor viene con flujo inusual o de mal olor. Si hay retraso menstrual o posibilidad de embarazo, díselo al equipo de salud.',
    sections: [
      [
        '¿Por qué puede doler?',
        'Durante la menstruación, el útero se contrae. Puedes sentir cólicos en la parte baja del abdomen y a veces molestias en la espalda. Hay distintas causas posibles y no todas se distinguen solo por la intensidad.',
      ],
      [
        'Cómo contar lo que te pasa',
        'Piensa en el día en que empezó, cuánto duró y si mejoró al terminar el período. Describir «ayer tuve que volver a casa por el dolor» puede ayudar tanto como ponerle un número del uno al diez.',
      ],
      [
        'Una pregunta para la consulta',
        'Si los cólicos cambiaron, puedes preguntar qué causas conviene estudiar, qué opciones de alivio hay en tu caso y qué señales deberían hacerte volver antes.',
      ],
    ],
    action:
      'Si recuerdas tus dos últimos ciclos, compara cuándo empezó el dolor y qué actividades tuviste que cambiar. Puedes consultar aunque no tengas un registro.',
    sources: ['dolor', 'colicos'],
    related: 'higiene-intima',
  },
  {
    slug: 'hablar-de-placer',
    topic: 'vinculos',
    title: '¿Cómo digo lo que me gusta?',
    tags: 'sexo deseo comunicación pareja intimidad placer hablar preferencias disfrutar',
    answer:
      'Busca un momento tranquilo y empieza por algo concreto que te haga sentir bien. También puedes compartir lo que aún no sabes o prefieres dejar para otro día.',
    sections: [
      [
        'Empieza por ti',
        '¿Qué te ayuda a sentir cercanía? Puede ser tiempo para conversar, un abrazo largo o la libertad de ir despacio. Darle un nombre a una sensación puede facilitar que la compartas.',
      ],
      [
        'Una conversación en dos direcciones',
        '«Me gusta cuando nos tomamos nuestro tiempo. ¿Cómo lo vives tú?» es una invitación a escuchar. Si a la otra persona le cuesta hablar, pueden retomar el tema más tarde.',
      ],
      [
        'Cuando quieren cosas distintas',
        'A veces hay ganas de cercanía y pocas ganas de sexo. Puedes decir «Hoy me apetece estar cerca y abrazarnos, ¿te gustaría?». Si no hay acuerdo, respeta la pausa. Ninguna opción es una obligación.',
      ],
    ],
    action:
      'Prueba a completar dos frases en privado. «Algo que disfruto es…» y «Algo que prefiero evitar es…». Tú decides si quieres compartirlas.',
    sources: ['hablar', 'consentir'],
    related: 'consentimiento',
  },
  {
    slug: 'preservativo',
    topic: 'sexual',
    title: '¿Qué debo revisar al usar un condón?',
    tags: 'preservativo externo condones látex lubricante prevención anticoncepción embarazo VIH ITS roto romper rompió rompe rotura emergencia PEP',
    answer:
      'Revisa la fecha de vencimiento y que el empaque esté intacto. Usa un condón nuevo desde el inicio hasta el final de cada relación sexual.',
    alert:
      'Si el condón se rompió y pudo haber exposición al VIH, acude ahora a urgencias para valorar la profilaxis posexposición (PEP). Si está indicada, debe iniciarse cuanto antes, a más tardar a las 72 horas. Si hay riesgo de embarazo, consulta hoy por la anticoncepción de urgencia. Hay opciones hasta cinco días después y son más eficaces cuanto antes se usen.',
    sections: [
      [
        'Antes del contacto',
        'Abre el empaque con los dedos, sin dientes ni tijeras. Para un condón externo, comprueba el sentido en que se desenrolla. Aprieta la punta para dejar espacio y desenróllalo hasta la base del pene erecto antes del contacto genital.',
      ],
      [
        '¿Qué es compatible con el látex?',
        'Si usas lubricante, elige uno de uso sexual a base de agua o silicona compatible con el condón. Los aceites y algunas cremas pueden debilitar el látex. Comprueba las indicaciones del envase.',
      ],
      [
        'Al terminar',
        'Sujeta el condón por la base al retirar el pene, antes de que pierda la erección. Deséchalo en la basura. El uso correcto reduce el riesgo de muchas ITS, aunque algunas se transmiten por contacto con piel que queda descubierta.',
      ],
    ],
    action:
      'Si un condón se rompe, detente, retíralo y usa uno nuevo si deciden continuar. Consulta sobre las pruebas de ITS que pueden hacer falta.',
    sources: ['condon', 'externo', 'its', 'pep', 'emergencia'],
    related: 'pruebas-its',
  },
  {
    slug: 'estres',
    topic: 'salud',
    title: '¿Qué hago si el estrés me supera?',
    tags: 'ansiedad agobio tensión salud mental rutina ayuda estrés apoyo manejar gestionar controlar reducir',
    answer:
      'Intenta identificar qué te pesa hoy y elige una tarea pequeña que puedas hacer con calma. Hablar con alguien de confianza puede ayudarte a pedir el apoyo que necesitas.',
    sections: [
      [
        'Reconoce tus señales',
        'A veces el estrés se nota en la dificultad para concentrarte, en el sueño o en cómo reaccionas ante un imprevisto. Pregúntate qué ha cambiado en los últimos días y qué parte de tu rutina echas de menos.',
      ],
      [
        'Empieza por algo cotidiano',
        'Si el día se desordenó, prueba a reservar un momento para comer sin prisa, caminar o descansar. Elige algo a tu alcance que te gustaría repetir.',
      ],
      [
        'Hay espacio para pedir ayuda',
        'Cuando el malestar persiste, cuesta manejarlo o interfiere con el trabajo, los estudios o los vínculos, habla con un profesional de salud. Puedes contar cómo te has sentido esta semana y qué has probado.',
      ],
    ],
    action:
      'Para pedir compañía, prueba con algo concreto. «He tenido un día difícil. ¿Puedes escucharme un rato?»',
    sources: ['estres'],
    related: 'dormir-mejor',
  },
];
