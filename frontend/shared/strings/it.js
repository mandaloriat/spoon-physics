/**
 * Ogni parola che il laboratorio dice in italiano.
 *
 * Rispecchia `strings/en.js` chiave per chiave. Una chiave presente là e assente qui non è un
 * errore fatale: `shared/i18n.js` mostra l'inglese e lo segnala in console, perché una frase
 * inglese in mezzo all'italiano è visibilmente da tradurre, mentre uno spazio vuoto no.
 *
 * **Il vocabolario è quello dell'ingegneria italiana, non un calco.** `lift` è *portanza*,
 * `truss` è *travatura reticolare*, `ampere-turns` sono *amperspire*: dove esiste il termine
 * tecnico si usa quello. Restano in inglese i nomi propri del software (`mock.laplace2d`,
 * `mesh`, `Fenix Spoon`) e i simboli, che sono gli stessi in ogni lingua — è la ragione per cui
 * ADR-011 aveva scelto una lingua sola, ed è il motivo per cui la traduzione si ferma dove
 * comincia l'API.
 *
 * **Non è qui, di proposito.** Gli avvisi di validità dentro `report.json` e il titolo di ogni
 * capacità da `GET /api/v1/solvers` arrivano dal server e restano nella lingua in cui il server
 * li ha scritti. ADR-020 spiega perché e dove andrebbero tradotti.
 */

export default {
  lang: {
    label: 'Lingua',
  },

  brand: {
    // La tagline che ADR-016 fissava e ADR-022 sostituiva non c'è più: l'header porta solo il
    // marchio, e ora è la hero della home a fare l'affermazione. ADR-025.
    name: 'Spoon Physics',
  },

  nav: {
    label: 'Sezioni del laboratorio',
    code: 'Codice',
    details: 'Dettagli del modello',
  },

  footer: {
    advanced: 'Laboratorio avanzato',
    builtWith: 'Costruito con ',
    and: ' e ',
    notAffiliated: 'Non affiliato al FEniCS Project.',
    source: 'Sorgente',
    licence: ' · MIT',
    // Una frase al posto del riquadro di avvertenza che ogni pagina portava.
    caveat: 'Modelli per esplorare idee, non strumenti di progetto professionale.',
  },

  stats: {
    seconds: 'durata',
    cells: 'celle',
    dofs: 'gradi di libertà',
    iterations: 'iterazioni',
    elements: 'elementi',
    grid: 'griglia',
  },

  /* ------------------------------------------------------- che cosa sa fare questo server */

  solver: {
    mock: {
      label: 'Anteprima rapida',
      summary:
        'Una griglia cartesiana risolta in NumPy. Risponde all’istante — ideale mentre si modella la geometria.',
      caveat: 'È un’approssimazione: griglia regolare, senza mesh adattata al corpo.',
    },
    fenicsx: {
      label: 'Calcolo FEniCSx',
      summary:
        'Una mesh Gmsh non strutturata risolta agli elementi finiti. Più lenta, e più fedele vicino al contorno.',
      caveat: 'Richiede un worker con dolfinx installato.',
    },
    panel: {
      label: 'Metodo a pannelli',
      summary:
        'Distribuzioni di sorgenti e vortici sul corpo stesso, chiuse dalla condizione di Kutta. Il contorno è esatto invece che discretizzato, e il campo lontano è soddisfatto analiticamente.',
      caveat: 'Millisecondi di aritmetica — non l’anteprima di qualcosa di meglio.',
    },
    missing: 'Non disponibile su questo server: {modes}.',
  },

  /* ------------------------------------------------------------ la struttura delle pagine */

  experiment: {
    sliceFailed: 'Il server non è riuscito a tagliare quel piano (HTTP {status}).',
    sliceMismatch:
      'Due tagli dello stesso piano sono tornati su griglie diverse, quindi non ne viene disegnato nessuno.',
    pageTitle: '{title} — Spoon Physics',
    notSet: 'non impostato',
    submitting: 'Invio in corso…',
    solving: 'Risoluzione…',
    cancelled: 'Annullato.',
    done: 'Fatto.',
    iteration: 'iterazione {index}',
    iterationOf: 'iterazione {index} di {total}',
    residual: ' — residuo {value}',
    download: 'Scarica: ',
    maintenanceStatus: 'Le simulazioni sono sospese per manutenzione.',
    unreachable: 'Server irraggiungibile — {detail}',
    kept: '{count} prove su {capacity}, solo in questo browser.',
    evicted: '{count} tra le più vecchie eliminate per fare spazio.',
    loaded: 'Caricati i dati del tentativo {label}. Premi Calcola per ricalcolarlo.',
  },

  /* -------------------------------------------------------------- i renderer condivisi */

  exercise: {
    notRunYet: 'non ancora calcolato',
    notReported: 'questo tentativo non lo riporta',
    reading: 'questo tentativo: {value}',
    atMost: 'al massimo',
    atLeast: 'almeno',
    within: ' con uno scarto massimo del {amount}',
    verificationGap:
      'Le due vie indipendenti alla risposta differiscono del {value} %, oltre il {limit} % che questa sfida richiede. Raffina la discretizzazione e riprova.',
    notApplicable: 'non applicabile',
    needs: 'richiede {key}',
    everySolve: 'Calcolato a ogni tentativo.',
    everyRun: 'Verificato a ogni tentativo.',
    notRun: 'non eseguito',
    inside: 'Dentro il campo di validità dichiarato. ',
    insideTail:
      'Ogni limite che questo modello dichiara è stato confrontato con questo tentativo e nessuno è stato superato.',
    explainLocked: 'Disponibile dopo il primo calcolo: prima viene la tua previsione.',

    /* L'esito, in una riga. I motivi stanno un pannello più sotto. */
    outcome: {
      metLead: 'Sfida riuscita.',
      metTail:
        'Salva il tentativo e cerca una soluzione diversa: {next}. Due risultati simili possono nascere da progetti molto diversi.',
      metTailPlain:
        'Salva il tentativo e cerca una soluzione diversa. Due risultati simili possono nascere da progetti molto diversi.',
      missedLead: 'Non ancora.',
      missedTail: 'Guarda quale limite è stato superato e cambia una scelta alla volta.',
      outsideMetLead: 'I numeri centrano l’obiettivo, ma questo tentativo non conta.',
      outsideMetTail: 'Il modello è fuori dal proprio campo di validità.',
      outsideLead: 'Questo tentativo non conta.',
      outsideTail: 'La configurazione è fuori dal campo di validità del modello.',
      unverifiedLead: 'Il tentativo non è ancora giudicabile.',
      unverifiedTail: 'Il controllo numerico non è superato.',
      failedLead: 'Il calcolo non è arrivato in fondo.',
      failedTail: 'Guarda il messaggio qui sopra e riprova.',
    },

    /* I due indicatori che non rispondono alla stessa domanda. */
    credibility: {
      numeric: 'Calcolo stabile',
      physical: 'Modello applicabile',
      yes: 'sì',
      improve: 'da migliorare',
      unchecked: 'non controllato',
      caution: 'con cautela',
      no: 'no',
      /* Gli stati positivi delle due spie del pannello. Gli stati negativi riusano le parole
         qui sopra, così le due rese dello stesso indicatore non possono contraddirsi. */
      settled: 'stabile',
      inRange: 'nei limiti',
      numericWhat:
        'Dice se il risultato cambia poco quando il calcolo viene raffinato o confrontato per una seconda via.',
      physicalWhat:
        'Dice se la configurazione resta dentro le ipotesi fisiche dichiarate dal modello.',
      seeChecks: 'Vedi i controlli →',
    },

    /* La frase sotto ogni risultato principale. */
    tile: {
      within: 'Dentro la tolleranza.',
      short: 'Mancano {delta}.',
      over: 'Superi l’obiettivo di {delta}.',
      spare: 'Ti restano {margin}.',
      above: 'Sei oltre il limite di {delta}.',
      below: 'Mancano {delta} al minimo.',
      barAria: '{value} su un limite di {limit}',
      /* L'obiettivo come lo dichiara la riga dell'etichetta: "su 800 N/m", "sotto 0,080". */
      goalOf: 'su {value} {unit}',
      goalUnder: 'sotto {value} {unit}',
      goalAtLeast: 'almeno {value} {unit}',
    },
  },

  path: {
    label: 'Il percorso della sfida',
    predict: 'Prevedi',
    attempt: 'Prova',
    improve: 'Migliora',
    compare: 'Confronta',
    done: 'fatto',
  },

  prediction: {
    heading: 'Prima di calcolare',
    unknown: 'Non so ancora',
    dismiss: 'Non ora',
    note: 'La previsione non influisce sul calcolo. Serve soltanto per confrontare ciò che ti aspettavi con ciò che è successo.',
    youSaid: 'Avevi previsto:',
  },

  teacher: {
    summary: 'Per docenti',
    objective: 'Obiettivo',
    prediction: 'Previsione utile',
    misconception: 'Errore comune',
    discussion: 'Discussione finale',
    prerequisites: 'Prerequisiti',
    duration: 'Tempo',
  },

  runs: {
    none: 'Non hai ancora salvato tentativi. Calcola una configurazione, salvala, poi cambiane una scelta e riprova.',
    one: 'Salva un secondo tentativo per vedere che cosa cambia davvero.',
    select: 'Seleziona questo tentativo per il confronto',
    load: 'Carica',
    delete: 'Elimina',
    rename: 'Dai un nome a questo tentativo',
    namePlaceholder: 'per esempio “più curvo”',
    yes: 'sì',
    no: 'no',
    selectTwo: 'Seleziona due o più tentativi per confrontarli.',
    field: 'Grandezza',
    run: 'Tentativo {index}',
    differOne: '{differ} grandezza differisce; {same} sono identiche e nascoste.',
    differMany: '{differ} grandezze differiscono; {same} sono identiche e nascoste.',
    blocks: {
      exercise: 'Sfida',
      solver: 'Calcolo',
      model: 'Modello',
      geometry: 'Geometria',
      physical: 'Le tue scelte',
      numerics: 'Impostazioni del calcolo',
      dimensionless: 'Adimensionali',
      metrics: 'Risultati',
      sweep: 'Scansione',
      verification: 'Controlli numerici',
      validity: 'Limiti del modello',
      cost: 'Calcolo',
    },
  },

  curve: {
    empty: 'Non c’è ancora nulla da tracciare.',
    aria: '{y} in funzione di {x}',
  },

  workspace: {
    density: 'Densità',
    unavailable: 'Non disponibile.',
    clear: 'cancella',
    at: 'in ({x}, {y})',
    scaleAria: 'Scala di colore per {field}, da {min} a {max}',
    fixed: 'bloccata',
    noRun: 'Esegui prima il calcolo.',
    pan: { label: 'Sposta', title: 'Trascina per spostare la vista' },
    probe: {
      label: 'Sonda',
      title: 'Clicca per fissare valore e coordinate in un punto',
      why: 'La sonda ha bisogno di un campo calcolato. Esegui prima il calcolo.',
    },
    edit: {
      label: 'Modifica forma',
      title: 'Mostra e trascina i punti di controllo della geometria',
    },
    /* Ingrandisci, riduci e reimposta sono confluiti in Inquadra più rotella e tastiera — ADR-025. */
    fit: {
      label: 'Inquadra',
      why: 'Non c’è nulla da inquadrare finché la geometria non è nota.',
    },
    vectors: {
      label: 'Vettori',
      title: 'Frecce del campo di velocità',
      whyBuild: 'Questa versione del visualizzatore non disegna vettori.',
      whyField: 'Questo risultato non pubblica alcun campo vettoriale: non c’è nulla da disegnare.',
    },
    streamlines: {
      label: 'Linee di corrente',
      title: 'Curve integrate dal campo di velocità',
      whyField:
        'Questo risultato non pubblica alcun campo di velocità. Una linea di corrente è un integrale di quel campo, quindi non c’è nulla da integrare.',
      whyMesh:
        'Qui l’integrazione campiona la griglia regolare. Scegli il risultato su griglia, oppure usa le frecce vettoriali sulla mesh.',
    },
    lockScale: {
      label: 'Blocca scala',
      title: 'Tieni fissa la scala di colore mentre confronti le prove',
      why: 'Il visualizzatore calcola la scala di colore dai dati e non espone alcun modo per imporne una: una scala bloccata sarebbe in disaccordo con l’immagine.',
    },
    export: {
      label: 'Esporta immagine',
      title: 'Scarica la vista corrente come PNG',
      why: 'Disponibile una volta disegnato un campo.',
    },
  },

  /* -------------------------------------------------------------------------- la home page */

  divergence: {
    title: 'Divergenza torsionale · Spoon Physics',
    link: 'Divergenza torsionale e risposta alla raffica',
    question: 'Quando l’ala va in divergenza?',
    intro:
      'Sposta l’asse elastico dal 38% al 17% della corda. Come cambia lo svergolamento in punta? Poi applica una raffica e confronta la pressione in punta con le tensioni alla radice.',
    station: 'Sezione',
    limit: 'Velocità di divergenza',
    tip: 'Svergolamento in punta',
    bending: 'Momento alla radice',
    profile: 'Profilo',
    speed: 'Velocità',
    alpha: 'Incidenza',
    axis: 'Asse elastico',
    gj: 'GJ alla radice',
    span: 'Semiapertura',
    chord: 'Corda alla radice',
    taper: 'Corda punta / radice',
    stiffness_ratio: 'GJ punta / radice',
    elements: 'Elementi della trave',
    geometry: 'Pianta, rigidezza e mesh',
    run: 'Calcola l’ala',
    cancel: 'Annulla',
    reset: 'Ripristina',
    rigid: 'Ala rigida',
    elastic: 'Ala flessibile',
    load: 'Carico normale · N/m',
    cp: 'Pressione sul profilo · Cₚ',
    model: 'Equazioni, verifiche e limiti',
    method:
      'Con ρ = 1,225 kg/m³, q = ½ρV². Il metodo a pannelli di Hess–Smith fornisce la pressione e la sua derivata a incidenza nulla. Ogni striscia vede l’incidenza rigida più la torsione locale. I momenti delle pressioni caricano una trave a elementi finiti incastrata alla radice. La prima perdita di rigidezza torsionale determina la pressione critica.',
    limits:
      'Strisce indipendenti, piccole rotazioni, asse elastico rettilineo, corda e GJ lineari. La mappa mostra un flusso ideale 2D con pressione linearizzata. A velocità nulla Cₚ è un limite normalizzato. Sono esclusi scia indotta, stallo, comprimibilità e previsione del flutter. La depressione è tracciata verso l’alto.',
    trial:
      'Con ala uniforme, raddoppia gli elementi. Come varia l’errore sulla pressione critica? Poi quadruplica GJ e prova a prevedere la nuova velocità di divergenza.',
    notes: 'Equazioni e verifiche riproducibili',
    disclaimer:
      'Modelli didattici. Non utilizzare i risultati per il dimensionamento o la verifica di un velivolo.',
    prompt:
      'La linea tratteggiata indica l’asse elastico. Avvia il calcolo per confrontare le due ali.',
    cancelFail: 'Impossibile annullare il calcolo.',
    absent: 'Assente',
    unstable:
      'Velocità pari o superiore a quella di divergenza. Il modello lineare non ha un equilibrio stabile. Riduci la velocità per rivedere l’ala flessibile.',
    large:
      'L’incidenza locale supera 8°. I valori sono estrapolazioni lineari. Riduci la velocità per tornare nel campo delle piccole rotazioni.',
    positive:
      'Una piccola rotazione a cabrare aumenta il momento cabrante. Al crescere della velocità questo effetto riduce la rigidezza efficace.',
    negative:
      'Il momento aerodinamico contrasta un piccolo aumento d’incidenza. In questo modello non esiste una pressione di divergenza positiva.',
    check: 'q = {q} Pa. Momento flettente alla radice dell’ala rigida {b} kN·m.',
    error: 'Scarto della pressione critica rispetto alla trave continua {e}%.',
    mesh: '{n} elementi di trave · 160 pannelli aerodinamici',
    scale: 'Torsione ×{k} · freccia ×{b}',
    rigidOnly: 'Solo carichi rigidi',
    measure: 'A {s} m dalla radice l’incidenza efficace è {a}° e il carico normale è {f} N/m.',
    offline: 'Calcolo dell’ala non disponibile. Riprova più tardi.',
    case: 'Studio',
    static: 'Volo stazionario',
    pulse: 'Raffica verticale',
    gust: 'Picco di raffica',
    duration: 'Durata raffica',
    mass: 'Massa lineare alla radice',
    ei: 'EI alla radice',
    wall: 'Spessore del cassone',
    time: 'Tempo in secondi',
    peak: 'Picco del momento',
    history: 'Momento flettente alla radice nei due secondi',
    flow: 'Flusso sul profilo',
    cpField: 'Coefficiente Cₚ',
    velocity: 'Velocità · m/s',
    delta: 'Pressione Δp · Pa',
    internal: 'Lungo l’apertura',
    sigma: 'Flessione σ · MPa',
    tau: 'Torsione τ · MPa',
    moment: 'Momento flettente · N·m',
    torque: 'Momento torcente · N·m',
    shear: 'Taglio · N',
    flex: 'Freccia · m',
    gustMethod:
      'La raffica segue un impulso 1 − cos uniforme lungo l’apertura. Sei modi flessionali e sei torsionali descrivono la risposta attorno all’equilibrio statico. La mappa quasi stazionaria usa l’incidenza efficace. Il carico normale include anche le forze di massa aggiunta. La curva rigida si riferisce a prima della raffica.',
    failed: 'Impossibile leggere i campi dell’ala. Ripeti il calcolo.',
    freq: 'Momento alla radice · 0–2 s al rallentatore (¼×). Primi modi nel vuoto · flessione {b} Hz, torsione {t} Hz.',
    noDynamics:
      'Il modello ridotto ha un modo che non si smorza. Sono visibili solo i risultati statici. Riduci la velocità.',
    excessive:
      'La freccia supera il 10% della semiapertura. L’ipotesi di piccoli spostamenti non è più attendibile.',
    sample: 'Cₚ {cp} · Δp {dp} Pa · {v} m/s',
    hint: 'Tocca un punto del flusso per leggere pressione e velocità.',
    cut: 'A {x} m dalla radice · {v}',
    extreme: 'Massimo in modulo · {v} a {x} m',
    box: 'Tensioni nominali su un cassone chiuso a parete sottile (30% × 8% della corda locale, spessore {t} mm). σ negativa indica compressione sul dorso. τ è dovuta alla sola torsione. Lo spessore modifica solo le tensioni. EI e GJ sono dati indipendenti.',
    motion: 'Raffica {g} m/s · punta {h} mm · radice {m} kN·m',
    play: 'Avvia',
    pause: 'Pausa',
  },
  drone: {
    pass: 'Entro i 20 cm. Scostamento massimo {value} cm.',
    miss: 'Oltre i 20 cm. Scostamento massimo {value} cm.',
    title: 'Volo del quadricottero · Spoon Physics',
    link: 'Meccanica di volo del quadricottero',
    question: 'Quanto scende un drone quando si inclina?',
    lede: 'Parti in volo stazionario. Inclina il drone di 25° per spostarti a destra, poi riportalo in piano. Riesci a restare entro 20 cm dalla quota iniziale?',
    figure:
      'Vista frontale del quadricottero. Le frecce azzurre seguono la spinta delle coppie di rotori. Il peso è in arancio.',
    lift: 'Spinta verticale {value} N',
    weight: 'Peso {value} N',
    inspect: 'A metà',
    geometry:
      'La vista segue il drone. Ogni quadretto vale 1 m, il drone è ingrandito. Le spinte azzurre si inclinano con i rotori. Il peso, in arancio, resta verticale.',
    tilt: 'Inclinazione richiesta',
    duration: 'Durata del comando',
    payload: 'Carico utile',
    gust: 'Forza verso il basso',
    none: 'Nessuna',
    strategy: 'Controllo della spinta',
    fixed: 'Spinta costante',
    cosine: 'Compensazione',
    hold: 'Mantieni quota',
    loss: 'Perdita massima di quota',
    required: 'Spinta per restare in quota',
    beyond:
      'Servono più dei 20 N disponibili. Con questo carico, oltre {angle}° il drone perde quota anche a piena spinta.',
    clipped:
      'Il limite statico è {angle}°. Durante la manovra il comando raggiunge il limite dei motori.',
    available:
      'Con questo carico i 20 N disponibili bastano fino a {angle}° di inclinazione costante, senza disturbi.',
    enable: 'Prova il mantenimento di quota',
    disable: 'Ripeti a spinta costante',
    base: 'Traslazione',
    disturbance: 'Disturbo',
    heavy: 'Pieno carico',
    csv: 'Scarica CSV',
    baseGuide:
      'Dopo mezzo secondo il drone si inclina. Confronta la spinta verticale con il peso. Quando il drone torna in piano ha già smesso di scendere?',
    gustGuide:
      'Tra 1 e 1,5 s una forza spinge il drone verso il basso. Confronta la compensazione della sola inclinazione con il mantenimento di quota.',
    heavyGuide:
      'Riduci il carico o l’inclinazione. Quando torna possibile sostenere il peso? Osserva la spinta delle due coppie di rotori.',
    seek: 'Tocca un grafico per fermarti in un punto.',
    track: 'Variazione di quota (m) · {name} (tratteggio)',
    force: 'Spinta verticale e carico totale tratteggiato (N)',
    roll: 'Rollio e comando tratteggiato (°)',
    motors: 'Spinta per coppia (N) · sinistra in blu, destra in arancio',
    compare: 'Stessa manovra, tre strategie',
    error: 'Massimo |Δh|',
    travel: 'Distanza in 6 s',
    limit: 'Limite motori',
    yes: 'Sì',
    no: 'No',
    interpret:
      'Per la prova dei 20 cm conta lo scostamento massimo in entrambe le direzioni. L’ultima colonna segnala se il comando richiesto ha superato i limiti anche solo durante la rotazione.',
    margin:
      'Il peso è {weight} N. A inclinazione costante φ, senza disturbi, serve una spinta pari al peso diviso per cos φ, qui {thrust} N. Quattro rotori da 5 N consentono al massimo {angle}° in equilibrio verticale.',
    controls:
      'La prima strategia richiede una spinta pari al peso. La seconda compensa l’angolo misurato. La terza corregge anche quota e velocità verticale. Tutte danno priorità al rollio quando i motori raggiungono il limite. La forza aggiuntiva agisce per mezzo secondo a partire da 1 s.',
    limits:
      'Modello didattico nel piano verticale. Massa a vuoto 1 kg, carico al centro, resistenza lineare e ritardo dei motori di 45 ms. La quota è relativa al punto di partenza. Sono esclusi terreno, imbardata, beccheggio e consumo della batteria. I parametri sono illustrativi.',
    source: 'Equazioni di riferimento · MIT, Underactuated Robotics',
  },

  flight: {
    title: 'Dinamica longitudinale · Spoon Physics',
    link: 'Dinamica longitudinale del velivolo',
    question: 'Cosa succede quando lasci la barra?',
    lede: 'Dai un breve comando a cabrare a 50 m/s. Dopo pochi secondi il muso sembra fermo. Eppure quota e velocità continuano a cambiare.',
    loading: 'Caricamento del modello…',
    failed: 'Modello di volo non disponibile. Ricarica la pagina per riprovare.',
    figure:
      'Vista laterale del velivolo. La linea arancio indica l’assetto, la freccia azzurra la direzione del volo.',
    play: 'Avvia',
    pause: 'Pausa',
    release: 'Al rilascio',
    time: 'Tempo in secondi',
    rate: 'Velocità di riproduzione',
    geometry:
      'La linea arancio segue il muso (θ). La freccia azzurra segue la traiettoria (γ). La differenza è la variazione di incidenza Δα.',
    command: 'Comando',
    pull: 'Cabra',
    push: 'Picchia',
    doublet: 'Cabra e picchia',
    amplitude: 'Ampiezza',
    duration: 'Durata per impulso',
    damper: 'Smorzatore di beccheggio',
    off: 'Disattivato',
    peak: 'Picco di |q|',
    compare:
      'Senza smorzatore, {value} °/s. A parità di comando il picco si riduce del {percent}%.',
    try: 'Quanto si riduce la velocità di rotazione del muso se attivi lo smorzatore?',
    enable: 'Prova con smorzatore',
    disable: 'Ripeti senza smorzatore',
    window: 'Finestra di osservazione',
    shortView: 'Corto periodo · 5 s',
    longView: 'Fugoide · 80 s',
    csv: 'Scarica CSV · 80 s',
    excursion: 'Picco di |Δh|',
    doubletGuide:
      'Passa da «Cabra e picchia» a «Cabra». Confronta i due picchi. Quale manovra cambia meno la quota? Quale fa ruotare il muso più in fretta?',
    shortGuide:
      'Nei primi secondi osserva come cambiano la velocità di beccheggio e l’incidenza. Passa poi alla fugoide per seguire lo stesso volo per 80 secondi.',
    longGuide:
      'Confronta massimi di quota e minimi di velocità. Quanto tempo passa fra due salite?',
    overlay:
      'Nei primi due grafici il tratteggio indica il volo senza smorzatore. Tocca una curva per fermare il tempo.',
    single: 'Tocca un grafico per fermare il tempo.',
    q: 'Velocità di beccheggio q (°/s)',
    alpha: 'Variazione di incidenza Δα (°)',
    height: 'Variazione di quota Δh (m)',
    speed: 'Velocità V (m/s)',
    input: 'Comando (tratteggio) e deflessione effettiva (°)',
    split: 'Assetto θ (°) · corto periodo in blu, fugoide in arancio',
    modal: 'Due ritmi nello stesso volo',
    mode: 'Modo',
    short: 'Corto periodo',
    long: 'Fugoide',
    period: 'Periodo',
    half: 'T½',
    meaning:
      'Il periodo misura un’oscillazione completa. Il tempo di dimezzamento T½ indica quando l’ampiezza del singolo modo scende alla metà dopo il rilascio. ζ è il rapporto di smorzamento. Nell’ultimo grafico i due contributi si sommano per dare θ.',
    model: 'Modello, convenzioni e riferimento',
    conventions:
      'Volo rettilineo orizzontale a 50 m/s, potenza invariata. Al rilascio, il comando del pilota torna a zero. Il comando è espresso come deflessione equivalente della superficie di coda, positiva con bordo d’uscita in basso. Nella manovra doppia i due impulsi sono opposti e durano lo stesso tempo.',
    feedback:
      'Lo smorzatore somma al comando del pilota il termine Kq. Il guadagno K è in secondi, q in gradi al secondo. È una retroazione ideale, senza ritardi né saturazione. Non mantiene la quota.',
    limits:
      'Modello lineare a quattro stati per piccole perturbazioni. Angoli e quota sono variazioni rispetto al volo iniziale. Il disegno è schematico. I risultati valgono solo attorno al punto di equilibrio scelto e non sono indicazioni di pilotaggio.',
    source: 'Dati e autovalori di riferimento · Harry Smith, Aircraft Flight Mechanics',
  },

  flutter: {
    title: 'Flutter · Spoon Physics',
    link: 'Flutter di un’ala flessibile',
    question: 'Quando entra in flutter l’ala?',
    lede: 'A 45 m/s, confronta la molla di partenza con una più rigida del 20%. In quale caso si smorzano le oscillazioni?',
    loading: 'Caricamento del modello…',
    failed: 'Impossibile caricare il modello. Ricarica la pagina per riprovare.',
    section: 'Vento da sinistra',
    figure:
      'Sezione alare che trasla verticalmente e ruota attorno al perno azzurro. Il rombo arancio indica il baricentro.',
    scale: 'Moto ×2',
    play: 'Avvia',
    pause: 'Pausa',
    reset: 'Riparti',
    time: 'Tempo in secondi',
    rate: 'Velocità di riproduzione',
    limit:
      'La traccia si ferma al limite scelto per i piccoli movimenti, 8° o 75 mm. Il modello lineare non prevede l’ampiezza finale.',
    wind: 'Velocità dell’aria',
    below: 'Sotto',
    at: 'Alla soglia',
    above: 'Sopra',
    stiffness: 'Rigidezza torsionale',
    damping: 'Smorzamento strutturale',
    initial: 'Angolo iniziale',
    onset: 'Soglia di flutter',
    frequency: 'Frequenza del modo',
    growth: 'Tasso di crescita',
    read: 'Leggi il moto',
    pitch: 'Beccheggio (°) · tempo (s)',
    plunge: 'Spostamento verticale (mm) · tempo (s)',
    phase: 'Velocità angolare (°/s) · angolo (°)',
    sweep: 'Crescita (1/s) · velocità dell’aria (m/s)',
    modes: 'Frequenza e smorzamento dei due modi',
    pair: 'Modo',
    freq: 'Frequenza',
    ratio: 'Smorzamento',
    modal:
      'Le due coppie di autovalori oscillanti sono ordinate per crescita alla velocità scelta. Frequenza in Hz e crescita in 1/s. La verticale tratteggiata indica il primo passaggio per lo zero. I due autovalori reali della scia restano stabili.',
    model: 'Modello, ipotesi e riferimento',
    explain:
      'Il perno azzurro scende quando h aumenta. Un angolo positivo solleva il bordo d’attacco. Il rombo arancio è il baricentro. Le forze aerodinamiche accoppiano i due moti. La scia risponde con ritardo e l’aria può cedere energia alla vibrazione.',
    conditions:
      'Corda 1 m, perno al 40% della corda e baricentro al 45%. Pulsazioni disaccoppiate di riferimento di 16 e 40 rad/s. La rigidezza è relativa alla molla torsionale di riferimento. Lo smorzamento si applica a entrambe le coordinate disaccoppiate. Rilascio da fermo con stati di scia nulli.',
    bounds:
      'Sezione lineare in flusso incomprimibile con due stati di scia secondo l’approssimazione di Jones della funzione di Wagner. Sei secondi a 120 campioni/s. La soglia vale per questo modello didattico, che esclude stallo, limiti strutturali e saturazione non lineare.',
    source: 'Confronta la sezione di riferimento di Aeroelasticity.jl',
    stable: 'Oscillazione smorzata',
    neutral: 'Alla soglia',
    unstable: 'Flutter',
    stableNote:
      'Le oscillazioni si spengono. Nel piano delle fasi la traiettoria tende all’origine. Cambia l’angolo iniziale e controlla se si sposta la soglia.',
    neutralNote:
      'Dopo il transitorio rimane un’oscillazione periodica. L’ampiezza dipende dal disturbo iniziale. Il modello lineare non ha un ciclo limite attrattivo.',
    unstableNote:
      'L’oscillazione meno smorzata cresce. Mantieni la velocità e aumenta la rigidezza torsionale. Il tasso di crescita cambia segno?',
  },

  embed: {
    publish: 'Incorpora il dissipatore',
    title: 'Dissipatore interattivo · Spoon Physics',
    intro:
      'Aggiungi una figura interattiva al tuo articolo. I lettori possono variare il numero di alette e aprire il laboratorio con il valore scelto.',
    options: 'Impostazioni',
    initial: 'Alette iniziali',
    language: 'Lingua della figura',
    theme: 'Tema',
    auto: 'Automatico',
    light: 'Chiaro',
    dark: 'Scuro',
    curve: 'Mostra il grafico della temperatura',
    preview: 'Anteprima',
    limits:
      'La figura usa 20 simulazioni già calcolate. Cambia solo il numero di alette. La base è larga 60 mm, le alette sono alte 25 mm e spesse 1,5 mm. Potenza di 30 W in aria ferma a 25 °C. Le altre modifiche del laboratorio restano fuori dalla figura.',
    html: 'HTML per il tuo articolo',
    copy: 'Copia HTML',
    copied: 'Codice copiato.',
    manual: 'Copia il testo selezionato.',
    direct: 'Apri la figura',
    paste:
      'Incolla il codice in un blocco HTML che accetti iframe. Se il sito li blocca, usa il link alla figura. Le prove nell’anteprima non cambiano il valore iniziale.',
    loading: 'Caricamento della mappa termica…',
    unavailable: 'Mappa termica non disponibile. Apri il laboratorio per proseguire.',
    open: 'Apri il laboratorio',
    conditions: 'Modello 2D · 30 W · aria ferma a 25 °C',
    peak: 'Temperatura massima',
    scale: 'Scala locale',
    axes: 'Temperatura massima (°C) per n. di alette',
    curveLabel:
      'Temperatura massima in funzione del numero di alette. Il minimo è {temp} con {count} alette.',
  },

  desk: {
    classMode: 'In classe',
    predictFirst: 'Fai una previsione prima di scoprire ogni risultato.',
    topics: 'Esperimenti',
    classHint: 'Raccogli le ipotesi. A ogni nuova prova il risultato torna coperto.',
    print: 'Stampa scheda',
    share: 'Copia link per la classe',
    copied: 'Link copiato',
    reveal: 'Mostra risultato',
    note: 'Annota la misura',
    noted: 'Misura annotata',
    book: 'Quaderno delle misure',
    download: 'Scarica CSV',
    remove: 'Rimuovi',
    next: 'Cambia il valore e annota un’altra misura per vedere il grafico.',
    local: 'Misure di questa scheda del browser. Scarica il CSV per conservarle.',
    guide: 'Appunti per chi insegna',
    plan: '15 minuti a coppie. Datevi 2 minuti per scrivere una previsione individuale, 8 per le prove e 5 per discutere i risultati. Scambiatevi i ruoli di chi regola e chi annota a metà delle prove.',
    sheet: 'Scheda di laboratorio',
    group: 'Gruppo ____________________________     Data __________________',
    before: '1. Fai una previsione e motivala',
    during: '2. Raccogli le misure',
    measure: 'Varia solo la grandezza della prima colonna. Scegli tu il valore dell’ultima prova.',
    after: '3. Interpreta i dati',
    exit: 'Che cosa confermi o correggi della tua previsione? Cita due misure.',
    observation: 'Osservazioni',
    unavailable: 'Anteprima non disponibile. Puoi aprire gli esperimenti completi qui sotto.',
    airfoil: {
      name: 'Ala',
      question: 'A zero gradi la portanza è zero?',
      instruction: 'Porta l’angolo a 0°. Poi cerca il punto in cui la portanza cambia segno.',
      caption: 'NACA 2412 · aria a 40 m/s · corda di 1 m',
      input: 'Angolo d’attacco',
      output: 'Portanza per metro d’ala',
      open: 'Apri la galleria del vento',
      guess: 'Disegna il profilo e indica il verso della forza che ti aspetti a 0°.',
      discuss:
        'Fra quali angoli si annulla la portanza? Guarda la mappa di pressione. Che cosa cambia sopra e sotto l’ala?',
      key: 'A 0° si leggono circa 253 N/m. La portanza cambia segno fra −2,2° e −2,1° perché la linea media del profilo è curva. Nel modello ideale manca lo stallo.',
    },
    truss: {
      name: 'Ponte',
      question: 'Un ponte più alto si flette di meno?',
      instruction:
        'Raddoppia l’altezza della travatura. Di quanto scende il punto più basso rispetto alla posizione iniziale?',
      caption: '24 m · 4 kN/m e peso proprio · deformata ×15',
      input: 'Altezza della travatura',
      output: 'Freccia massima elastica',
      open: 'Modifica il ponte',
      guess: 'Se la travatura passa da 2 a 4 m, la freccia dimezza? Stima un valore in millimetri.',
      discuss:
        'Confronta il passaggio da 2 a 3 m con quello da 4 a 5 m. Lo stesso metro in più ha lo stesso effetto?',
      key: 'Da 2 a 4 m la freccia elastica passa da 23,51 a 8,18 mm. In tutte le prove almeno un’asta supera il limite di progetto. Usate il modello lineare per confrontare la rigidezza, poi controllate l’instabilità nel calcolo completo.',
      warning: 'Modello elastico. Almeno un’asta supera il limite di progetto.',
      map: 'Travatura reticolare. Blu per le aste tese, arancio per quelle compresse. Il tratteggio mostra la posizione iniziale.',
      tension: 'Trazione',
      compression: 'Compressione',
    },
    heatsink: {
      name: 'Dissipatore',
      question: 'Più alette raffreddano sempre meglio?',
      instruction:
        'Cerca la temperatura più bassa. La base resta larga 60 mm. Osserva lo spazio che rimane per l’aria.',
      caption: '30 W · aria ferma a 25 °C · scala locale',
      input: 'Numero di alette',
      output: 'Temperatura massima',
      open: 'Progetta il dissipatore',
      guess:
        'Quale dissipatore sarà più fresco fra quelli con 6, 10 e 16 alette? Disegna come pensi che circolerà l’aria.',
      discuss:
        'Cerca il minimo con due prove vicine. Che cosa perdi quando aggiungi superficie? Cosa cambierebbe con una ventola?',
      key: 'Il minimo fra le configurazioni disponibili è a 10 alette, circa 104,3 °C. Con 16 si sale a 153,6 °C. I canali più stretti ostacolano la convezione naturale. Il minimo dipende da queste condizioni.',
      map: 'Temperatura nella sezione di alluminio. La scala di colori si adatta a ogni prova.',
    },
    sensor: {
      name: 'Sensore',
      question: 'A distanza doppia la capacità si dimezza?',
      instruction:
        'Allontana lo specchio dall’elettrodo. Confronta la capacità a 90 e 180 micrometri.',
      caption: 'Elettrodo anulare a 1 V · sezione fuori scala',
      input: 'Distanza dallo specchio',
      output: 'Capacità elettrica',
      open: 'Calibra il sensore',
      guess:
        'Come cambierebbe la capacità fra due piastre ideali? Scrivi il rapporto che ti aspetti.',
      discuss:
        'Moltiplica la capacità per la distanza in ogni riga. Il prodotto resta costante? Che cosa accade ai bordi dell’elettrodo?',
      key: 'A 90 µm si ottengono 32,54 pF e a 180 µm 18,19 pF. La capacità resta superiore alla metà. Anche il campo ai bordi contribuisce alla carica.',
      map: 'Sezione schematica di un elettrodo anulare sopra uno specchio conduttore. La freccia indica la distanza.',
      mirror: 'Specchio',
      electrode: 'Elettrodo',
    },
  },

  home: {
    title: 'Spoon Physics — sfide di fisica interattiva',
    description:
      'Prova la galleria del vento, costruisci un ponte, raffredda un chip o calibra un sensore. Quattro sfide di fisica open source per confrontare progetti e risultati.',
    howItWorks: 'Come funziona',
    experiments: 'Esperimenti completi',
    field: 'Campo di moto',
    speed: 'Velocità',
    pressure: 'Pressione',
    speedMap: 'Flusso intorno al NACA 2412. Dal blu al giallo la velocità cresce da 20 a 70 m/s.',
    pressureMap:
      'Flusso intorno al NACA 2412. Dal blu al rosso il coefficiente di pressione cresce da −1,5 a 1.',
    airfoil: {
      domain: '01 / Aerodinamica',
      time: '5–8 min',
      question: 'Quanta inclinazione serve a un’ala?',
      mission: 'Sostieni circa 80 kg per ogni metro di ala.',
    },
    truss: {
      domain: '02 / Strutture',
      time: '8–12 min',
      question: 'Quale asta cede per prima?',
      mission: '10 tonnellate sull’impalcato, al massimo 2,4 tonnellate di acciaio.',
    },
    heatsink: {
      domain: '03 / Calore',
      time: '6–10 min',
      question: 'Più alette raffreddano sempre meglio?',
      mission: '30 W sotto 95 °C, con 170 g di alluminio.',
    },
    sensor: {
      domain: '04 / Metrologia',
      time: '8–12 min',
      question: 'Un condensatore può dirti dov’è uno specchio?',
      mission: 'Misura spostamenti fino a venti micron con una risposta lineare.',
    },
    /* Il laboratorio avanzato rimane distinto dalle quattro sfide. */
    solenoid: {
      name: 'Campo magnetico in una sezione 2D',
    },

    disclaimerLabel: 'Nota.',
    disclaimer:
      'Questi modelli servono per esplorare idee e confrontare soluzioni. Non sono strumenti di progetto professionale.',

    methodSummary: 'Metodo, codice e dati',
    methodBody:
      'Per l’ala combiniamo due soluzioni del metodo a pannelli. Per ponte, dissipatore e sensore abbiamo eseguito un calcolo per ogni posizione del cursore. Negli esperimenti completi puoi modificare altri parametri e verificare i risultati.',
    methodAirfoil: '<strong>Ala</strong> — un metodo a pannelli sulla superficie del profilo.',
    methodTruss: '<strong>Ponte</strong> — un elemento di asta per ogni asta, risolto una volta.',
    methodHeatsink:
      '<strong>Dissipatore</strong> — conduzione nel metallo, con convezione e irraggiamento sulle superfici.',
    methodSensor:
      '<strong>Sensore di traferro</strong> — elettrostatica su una sezione di un solido di rivoluzione, risolta a una serie di traferri.',
    methodSolenoid: '<strong>Magnetostatica</strong> — il campo in una sezione bidimensionale.',
    capabilityChecking: 'Verifica di che cosa è installato su questo server…',
    capabilityBoth:
      'Su questo server sono attivi sia il calcolo rapido sia quello a elementi finiti.',
    capabilityPreviewOnly:
      'Su questo server è attivo solo il calcolo rapido: non è installato FEniCSx. Le sfide restano utilizzabili, e quella sull’ala non ne ha bisogno.',
    capabilityPaused: 'I nuovi calcoli sono temporaneamente sospesi per manutenzione.',
    capabilityUnreachable:
      'Al momento il server non è raggiungibile; le sfide potrebbero non essere disponibili.',
    madeSummary: 'Com’è fatto',
    madeBody:
      'Il laboratorio è un’applicazione costruita su <a href="https://github.com/mandaloriat/fenix-spoon">Fenix Spoon</a>, un toolkit open source che mette un solutore agli elementi finiti dietro una pagina web. Quello che trovi qui è l’esperienza didattica costruita sopra — i problemi, le spiegazioni, il design e il deployment pubblico.',
    madeLicence:
      'Il codice di questo laboratorio è su <a href="https://github.com/mandaloriat/spoon-physics">GitHub</a> con licenza MIT. I calcoli a elementi finiti sono svolti da <a href="https://fenicsproject.org/">FEniCSx</a>, il resto da <a href="https://numpy.org/">NumPy</a>.',
  },

  guide: {
    heading: 'Prima di cominciare',
    chapterOf: 'Capitolo {n} di {total}',
    goToChapter: 'Capitolo {n}: {title}',
    next: 'Avanti',
    back: 'Indietro',
    backWhy: 'Questo è il primo capitolo.',
    skip: 'Vai al simulatore →',
    finish: 'Vai al simulatore →',
    reopen: 'Rileggi la spiegazione',
    presetBusy: 'Un calcolo è già in corso. Fra un attimo è pronto.',
    presetNoSolver: 'Questo server non ha un solutore per questo esercizio.',
    presetPaused: 'Le nuove simulazioni sono sospese per manutenzione.',
  },

  bench: {
    mission: 'La sfida',
    widgetsMissing:
      'I widget del browser non sono stati costruiti. Esegui <code>./scripts/fetch-widgets.sh</code> e ricarica la pagina.',
    workspace: 'Banco di prova',
    visualisationTools: 'Strumenti di visualizzazione',
    stageAria: 'Campo calcolato. Trascina per spostare, più e meno per ingrandire.',
    field: 'Campo',
    fieldShown: 'Campo mostrato',
    configure: 'Cambia il progetto',
    design: 'Le tue scelte',
    reading: 'Lettura',
    more: 'Forma, aria e numerica',
    conditions: 'Condizioni della prova',
    numericsHeading: 'Numerica',
    whatFollows: 'Valori ricavati',
    advanced: 'Altri controlli',
    advancedError:
      'Queste cambiano l’errore, non la risposta. Di quanto la cambiano è ciò che misura il pannello dei controlli.',
    solverLabel: 'Calcolo',
    checkingServer: 'Verifica di che cosa sa fare questo server…',
    run: 'Calcola',
    cancel: 'Annulla',
    keep: 'Salva tentativo',
    compare: 'Confronta tentativi',
    answer: 'Com’è andata',
    everyQuantity: 'Tutti i risultati',
    trust: 'Il risultato è credibile?',
    checks: 'Controlli numerici e limiti',
    cost: 'Dettagli del calcolo',
    keptRuns: 'I tuoi tentativi',
    exportCsv: 'Esporta CSV',
    exportJson: 'Esporta JSON',
    exportData: 'Esporta CSV / JSON',
    deleteAll: 'Elimina tutto',
    compareChip: '+ confronta',
    why: 'Perché succede',
    lesson: 'Dettagli del modello',
    modelLimits: 'Il modello e i suoi limiti',
    checksRun: 'Controlli su questa prova',
    lessonLead:
      'Formule, condizioni al contorno, controlli ed esportazione. Non serve leggerli per giocare: servono quando vuoi sapere come è stato calcolato.',
    maintenance:
      'Il laboratorio non accetta nuove simulazioni in questo momento. Puoi comunque leggere la sfida, {alternative} e guardare i tentativi che hai salvato.',
  },

  /* -------------------------------------------------------------------- il profilo alare */

  airfoil: {
    /* Gli obiettivi come li legge uno studente. §2.4: prima il significato, poi il simbolo. */
    goal: {
      lift: 'Portanza: 800 N per metro, con uno scarto del 2 %',
      twist: 'Tendenza a ruotare: sotto il limite',
    },
    /* Le due letture del pannello (ADR-025) e i suggerimenti dopo un tentativo fallito (§7.7). */
    headline: {
      lift: 'Portanza',
      liftHint: 'Portanza per metro di apertura, dalla pressione integrata su tutta la superficie.',
      twist: 'Rotazione',
      twistHint:
        'Momento di beccheggio rispetto al quarto di corda, rispetto al limite della sfida.',
    },
    hint: {
      lowLift: 'La portanza è bassa. Cambia prima l’angolo e lascia fermo il profilo.',
      highLift:
        'La portanza è oltre l’obiettivo. Riduci l’angolo e osserva come cambia la pressione.',
      moment:
        'La portanza va bene, ma il profilo tende a ruotare troppo. Prova una forma meno curva.',
      outside: 'Il calcolo continua, ma a questo angolo un flusso reale potrebbe separarsi.',
    },
    figures: {
      flowAria: 'Una sezione alare con l’aria che le scorre attorno',
      sliceAria: 'Una fetta tagliata da un’ala, che lascia una sezione',
      nacaAria: 'Le parti che un numero NACA a quattro cifre nomina',
      faster: 'più veloce · pressione più bassa',
      slower: 'più lenta · pressione più alta',
      oneSlice: 'una fetta',
      perMetre: 'e tutto è per metro di apertura',
      chord: 'la corda',
      firstDigit: '2 % di curvatura',
      secondDigit: '40 % indietro',
      lastTwo: '12 % di spessore',
      nose: 'naso',
      tail: 'coda',
    },
    title: 'Trova l’assetto dell’ala — Spoon Physics',
    description:
      'Una sfida di fisica: scegli il profilo, regola l’angolo e fai sostenere all’ala la portanza richiesta senza farla ruotare troppo. Prima prevedi, poi calcola e confronta i tentativi.',
    /* La striscia della missione: tutto l'incarico in una riga, e la via verso il resto. */
    missionHeading: 'Falla portare 800 N per metro.',
    missionConstraint: 'entro il 2 % · |C_m,c/4| < 0,08',
    whyTarget: 'Perché questo obiettivo?',
    crumb: '/ 01 L’ala',
    editorAria: 'Profilo alare: punti di controllo trascinabili',
    profile: 'Profilo',
    shapeHeading: 'Forma',
    shapeTool: 'Forma',
    editShape: 'Modifica forma',
    doneEditing: 'Fine modifica',
    resetProfile: 'Reimposta profilo',
    fitProfile: 'Inquadra il profilo',
    custom: 'Personalizzato',
    customDragged: 'Personalizzato (trascinato)',
    studyHeading: 'Studio',
    studyLead:
      'Una sola incidenza, o una scansione. La scansione è l’unico modo per ottenere un centro aerodinamico, e costa una soluzione invece di una per angolo.',
    noDrag:
      'Nessuna resistenza e nessuna efficienza: questo modello è non viscoso, quindi entrambe sono nulle e un rapporto fra zeri non è una grandezza. La forza lungo la corda che esce dall’integrazione delle pressioni è nel pannello di verifica, dove le compete — è una barra d’errore.',
    surfacePressure: 'Pressione sulla superficie',
    pressureCurve: 'Curva di pressione sulla superficie',
    acrossSweep: 'Lungo la scansione',
    sweepNote:
      'Il centro aerodinamico è la pendenza di regressione del momento di beccheggio rispetto alla portanza, sottratta al quarto di corda. La teoria del profilo sottile dice 0,25; lo spessore lo sposta leggermente all’indietro. L’R² della regressione è mostrato perché una retta attraverso una curva non è un punto.',
    maintenanceAlternative: 'rimodellare il profilo',
    noSolver: 'Questo server non ha alcun solutore capace di imporre una condizione di Kutta.',
    noSolverHere:
      'Questo server non ha alcun solutore che imponga una condizione di Kutta, quindi questo esercizio non può essere eseguito qui.',
    previewReady:
      'Angolo impostato dall’anteprima. Premi Calcola per verificare portanza e momento.',
    previewCheck: 'Scarto di portanza rispetto all’anteprima di {delta} N/m.',
    ready: 'Scegli un profilo, fai una previsione e premi Calcola.',
    edited: 'Modificato a mano: il menu dei profili non descrive più questa forma.',
    described:
      '{label} — curvatura {camber} %, al {position} % della corda, spessore {thickness} %.',
    readback:
      'Il solutore ha letto: corda {chord} m, spessore {thickness} %, curvatura {camber} %, {panels} pannelli da {vertices} vertici del contorno.',
    notes: {
      'NACA 0009': 'simmetrico, sottile',
      'NACA 0012': 'simmetrico — la sezione di riferimento',
      'NACA 1408': 'appena curvato, sottile',
      'NACA 1412': 'appena curvato',
      'NACA 2312': 'curvatura molto avanzata',
      'NACA 2412': 'la classica sezione da aviazione generale',
      'NACA 2415': 'stessa linea media, più spesso',
      'NACA 2512': 'curvatura molto arretrata',
      'NACA 4412': 'fortemente curvato',
      'NACA 4415': 'fortemente curvato, spesso',
    },
    shape: {
      camber: 'Curvatura',
      camberTitle: 'Curvatura massima, come frazione della corda. A 0 il profilo è simmetrico.',
      position: 'Posizione della curvatura',
      positionTitle:
        'Dove si trova la curvatura massima lungo la corda — il terzo parametro della serie a quattro cifre.',
      thickness: 'Spessore',
      thicknessTitle: 'Spessore massimo, come frazione della corda.',
      chordUnit: '{value} % della corda',
    },
    params: {
      alpha: 'Angolo d’attacco',
      alphaTitle:
        'Direzione della corrente indisturbata rispetto alla corda. È la corrente a inclinarsi, non il profilo.',
      speed: 'Velocità della corrente',
      speedTitle: 'Velocità indisturbata molto a monte, in m/s.',
      kutta: 'Condizione di Kutta',
      kuttaTitle:
        'Una scelta di modello. Disattivala e la circolazione, e quindi la portanza, è nulla a ogni incidenza — che è ciò che questa pagina calcolava prima di averla.',
      kuttaEnforced: 'imposta (modello portante)',
      kuttaNone: 'nessuna (senza circolazione)',
      panels: 'Pannelli',
      panelsHint: 'Il suo unico effetto legittimo è sui residui di verifica.',
      trailingEdge: 'Bordo d’uscita',
      trailingEdgeHint: 'Una base aperta fa dipendere la condizione di Kutta da come la si chiude.',
      trailingEdgeClosed: 'chiuso',
      trailingEdgeAsDrawn: 'come disegnato',
      resolution: 'Risoluzione del campo',
      resolutionHint: 'Influenza l’immagine e nessun numero riportato.',
      convergence: 'Verifica la convergenza',
      convergenceHint:
        'Risolvi anche col doppio dei pannelli, e riporta di quanto si è spostata la portanza.',
      sweepFrom: 'Scansione da',
      sweepFromHint: 'Lascia vuoto per una sola incidenza.',
      sweepTo: 'Scansione a',
      sweepToHint: 'Fine della scansione.',
      sweepStep: 'Passo della scansione',
      sweepStepHint: 'Ogni angolo in più costa una sostituzione all’indietro, non una soluzione.',
    },
    metrics: {
      cl: 'Coefficiente di portanza',
      clHint: 'Dalla circolazione, via Kutta–Joukowski.',
      lift: 'Portanza per metro di apertura',
      liftShort: 'Portanza per metro',
      liftHint: 'La risposta dimensionale in cui è fissato l’obiettivo.',
      moment: 'Momento di beccheggio',
      momentHint: 'Rispetto al quarto di corda, positivo a cabrare.',
      centre: 'Centro di pressione',
      centreHint: 'Non applicabile quando la forza normale è troppo piccola per collocarlo.',
      centreAbsent: 'qui non è definito',
      peak: 'Picco di depressione',
      peakHint:
        'Quanto forte tira questa forma. Uno strato limite reale potrebbe non sopravvivere a un picco profondo.',
      peakStation: 'Posizione del picco',
      circulation: 'Circolazione',
      incidence: 'Incidenza, come letta',
      incidenceHint:
        'Ricavata dalla corda del contorno stesso, ed è per questo che può differire leggermente dal valore richiesto.',
      aerodynamicCentre: 'Centro aerodinamico',
      aerodynamicCentreAbsent: 'richiede una scansione',
      aerodynamicCentreHint:
        'È una proprietà di più incidenze, quindi una sola soluzione non può produrlo.',
    },
    checks: {
      liftTwoWays: 'Portanza per due vie',
      liftTwoWaysDescribe: 'Circolazione contro pressione integrata.',
      dalembert: 'Residuo di d’Alembert',
      dalembertDescribe:
        'La forza lungo la corda, che deve annullarsi. Una barra d’errore, non una resistenza.',
      convergence: 'Convergenza dei pannelli',
      convergenceDescribe:
        'Variazione del coefficiente di portanza quando si raddoppia il numero di pannelli.',
    },
    fields: {
      cp: 'Coefficiente di pressione, C_p',
      cpHint:
        'Il blu è depressione, il rosso compressione, e C_p = 1 segna il punto di ristagno. Con la condizione di Kutta imposta la depressione sul dorso non si annulla più — quella è la portanza. Le curve bianche sottili sono isolinee di C_p, non linee di corrente: attiva Linee di corrente per vedere il flusso stesso, integrato dal campo di velocità.',
      speed: 'Velocità',
      speedHint: 'Modulo della velocità. Chiaro significa veloce.',
    },
    overlays: {
      profile: 'Profilo',
      chord: 'Corda e c/4',
      chordTitle: 'La corda, e il quarto di corda rispetto a cui si prende il momento',
      stream: 'Corrente indisturbata',
      streamTitle: 'Direzione e velocità del flusso indisturbato',
      centre: 'Centro di pressione',
      centreWhy:
        'La forza normale è troppo piccola per collocare un centro di pressione: qui va davvero all’infinito.',
      resultant: 'Risultante',
      resultantWhy: 'Disegnata nel centro di pressione, che questa prova non ha.',
      resultantTitle: 'La forza aerodinamica, applicata nel centro di pressione',
      peak: 'Picco di depressione',
      ac: 'Centro aerodinamico',
      acWhy:
        'Il centro aerodinamico è una proprietà di più incidenze. Esegui una scansione sotto Avanzate.',
    },
    plots: {
      upper: 'dorso',
      lower: 'ventre',
      cpAxis: 'C_p',
      stationAxis: 'x / c',
      liftTrace: 'coefficiente di portanza',
      momentTrace: 'momento di beccheggio',
      alphaAxis: 'angolo d’attacco, gradi',
      coefficientAxis: 'coefficiente',
      liftSlope: 'Pendenza della curva di portanza',
      slopeMultiple: 'come multiplo di 2π',
      zeroLift: 'Incidenza di portanza nulla',
      aerodynamicCentre: 'Centro aerodinamico',
      fit: 'R² della regressione',
    },
    air: {
      atmosphere: 'Atmosfera',
      atmosphereTitle:
        'La quota fissa insieme temperatura, pressione, densità, viscosità e velocità del suono, perché sono una decisione sola e non cinque.',
      isa: 'Quota ISA',
      manual: 'Inserisci le proprietà dell’aria',
      altitude: 'Quota',
      density: 'Densità',
      viscosity: 'Viscosità',
      soundSpeed: 'Velocità del suono',
      chord: 'Corda',
      temperature: 'Temperatura',
      pressure: 'Pressione',
      dynamicPressure: 'Pressione dinamica',
      reynolds: 'Numero di Reynolds',
      mach: 'Numero di Mach',
    },
    columns: {
      profile: 'Profilo',
      alpha: 'α °',
      panels: 'pannelli',
      consistency: 'coerenza',
    },
  },

  /* ------------------------------------------------------------------ il circuito magnetico */

  solenoid: {
    /* Gli obiettivi come li enuncia chi legge questo laboratorio. */
    goal: {
      flux: 'Flusso: almeno 4,5 mWb per metro',
      drive: 'Amperspire: al massimo 3600',
      leakage: 'Flusso che manca il nucleo: sotto l’1 %',
    },
    /* I tre risultati principali (§7.5) e i suggerimenti dopo un tentativo fallito (§7.7). */
    headline: {
      flux: 'Flusso nel nucleo',
      drive: 'Amperspire',
      driveHint:
        'L’azione magnetomotrice fornita dall’avvolgimento, rispetto al budget di questo laboratorio.',
      leakage: 'Flusso che manca il nucleo',
      leakageHint: 'La quota di flusso che si richiude nell’aria invece che nel ferro.',
    },
    hint: {
      lowFlux:
        'Il flusso è insufficiente e hai ancora margine di amperspire. Guarda quanta parte del percorso è nell’aria.',
      spent:
        'Il budget di amperspire è esaurito. Aggiungere azione magnetomotrice non è più la mossa economica: guarda la geometria.',
      overDrive: 'Il flusso c’è, ma costa più amperspire di quante il budget ne consenta.',
      leakage:
        'Troppa parte del flusso si richiude nell’aria accanto al nucleo invece che attraversarlo.',
      outside: 'Questa configurazione è fuori dai limiti dichiarati dal modello.',
    },
    title: 'Campo magnetico in una sezione 2D — Spoon Physics',
    description:
      'Un laboratorio avanzato: porta il flusso richiesto attraverso un nucleo di ferro con un budget di amperspire, e guarda quanto se ne disperde nell’aria. Pensato per chi conosce già flusso e circuiti magnetici.',
    eyebrow: 'Laboratorio avanzato · flusso, dispersione e percorso nel ferro',
    heading: 'Campo magnetico in una sezione 2D',
    schematicTitle: 'Sezione del solenoide: nucleo di ferro fra due avvolgimenti',
    legendCore: 'nucleo di ferro',
    legendWinding: 'avvolgimento',
    legendAir: 'aria',
    resetGeometry: 'Reimposta geometria',
    fitMagnet: 'Inquadra il magnete',
    advancedNote: 'numerica',
    noStudy:
      'Qui non c’è un gruppo Studio, perché nessuna grandezza riportata da questo esercizio richiede più di una soluzione. La forza al traferro la richiederebbe — e non è riportata per una ragione che con gli studi non c’entra: questa sezione è simmetrica, quindi la sua forza netta è esattamente zero.',
    noPeak:
      'Nessuna densità di flusso di picco: gli spigoli del nucleo sono singolarità della soluzione esatta, quindi un massimo puntuale cresce a ogni raffinamento invece di convergere. Tutto ciò che è qui sopra è un integrale — un flusso, una media di sezione, un’energia — in cui una singolarità non pesa. Nemmeno una forza al traferro: un nucleo a barra simmetrico ne sente esattamente zero.',
    midPlane: 'Lungo il piano mediano del nucleo',
    maintenanceAlternative: 'cambiare la sezione',
    noSolver: 'Questo server non ha alcun solutore che riporti grandezze magnetiche.',
    noSolverHere:
      'Questo server non ha alcun solutore che riporti grandezze magnetiche, quindi questo esercizio non può essere eseguito qui.',
    ready: 'Premi Calcola per risolvere la sezione così com’è.',
    described:
      'Nucleo da {core} mm in un alesaggio da {bore} mm, {winding} mm di avvolgimento, lungo {length} mm. μᵣ = {permeability}, e {turns} amperspire per lato. Risolto in una finestra da {window} mm, troppo grande per essere disegnata qui.',
    shapeLabel: 'nucleo {core}×{length}, avvolgimento {winding} mm a {gap} mm',
    design: {
      coreHalfWidth: 'Semilarghezza del nucleo',
      coreHalfWidthTitle:
        'Metà dello spessore della barra di ferro centrale. Fissa l’area attraverso cui il flusso deve passare, quindi muove la densità di flusso più del flusso.',
      gap: 'Intercapedine d’aria',
      gapTitle:
        'Distanza fra il nucleo e l’avvolgimento — lo spazio che prendono isolanti e supporti. È ciò con cui si paga la dispersione: un’intercapedine stretta tiene il campo del rame dentro il ferro.',
      winding: 'Spessore dell’avvolgimento',
      windingTitle: 'Quanto il rame si estende verso l’esterno. Più avvolgimento, più amperspire.',
      halfHeight: 'Semialtezza',
      halfHeightTitle:
        'Metà della lunghezza del nucleo e della bobina, lungo l’asse. Compra amperspire e accorcia il percorso di ritorno rispetto al magnete, ed è di solito la leva più efficace di questa pagina.',
      permeability: 'Permeabilità del nucleo μᵣ',
      permeabilityTitle:
        'Quanto più facilmente il nucleo porta flusso rispetto all’aria. 1 significa nessun nucleo; il ferro sta fra 10³ e 10⁴. Oltre circa 1000 smette di aiutare, perché il flusso deve comunque tornare attraverso l’aria.',
      currentDensity: 'Densità di corrente',
      currentDensityTitle:
        'Corrente per unità di area di rame. Intorno a 5 A/mm² è un avvolgimento raffreddato in modo convenzionale. Il modello è lineare, quindi questo scala esattamente ogni campo.',
    },
    params: {
      cells: 'Celle attraverso il magnete',
      cellsHint:
        'Attraverso le regioni, non la finestra — così allargare la finestra non infittisce meno il ferro.',
      convergence: 'Verifica la convergenza',
      convergenceHint:
        'Risolvi anche al doppio della risoluzione, e riporta di quanto si è spostata la densità di flusso.',
      growth: 'Crescita nel campo lontano',
      growthHint:
        'Quanto in fretta crescono le celle nell’aria. 1,0 è una griglia uniforme, e costosa.',
      iterations: 'Tetto di iterazioni',
      iterationsHint:
        'Un contrasto di permeabilità di quattro decadi ha bisogno di spazio. Alzalo se un calcolo si ferma prima.',
      resolution: 'Risoluzione del campo',
      resolutionHint: 'Influenza l’immagine e nessun numero riportato.',
      output: 'Tipo di risultato',
      outputHint:
        'La mesh mostra le celle adattate alle interfacce; la griglia è un loro ricampionamento.',
      outputGrid: 'griglia regolare',
      outputMesh: 'le celle del solutore',
    },
    metrics: {
      flux: 'Flusso nel nucleo',
      fluxHint:
        'Per metro di profondità, attraverso il piano mediano del nucleo. Negativo perché lo attraversa verso il basso — il segno è il verso dell’avvolgimento, e la missione è fissata sul modulo.',
      fluxAbsHint: 'Il modulo, su cui è fissata la missione. Il valore con segno è in tabella.',
      meanDensity: 'Densità di flusso media',
      meanDensityHint: 'Il flusso nel nucleo diviso la larghezza del nucleo, al piano mediano.',
      busiest: 'Sezione più impegnata',
      busiestHint:
        'La stessa grandezza a ogni altezza lungo il nucleo, massimizzata. È questa che satura, ed è una media di sezione e non un picco, di proposito.',
      leakage: 'Dispersione',
      leakageHint:
        'La quota del flusso che attraversa il piano mediano mancando il ferro, misurata rispetto all’intero fascio.',
      ampereTurns: 'Amperspire',
      ampereTurnsHint:
        'Attraverso un lato dell’avvolgimento. Esatte — una proprietà della geometria, che non richiede alcun calcolo.',
      energy: 'Energia immagazzinata',
      energyHint:
        'Dentro la finestra modellata, per metro di profondità. Limitata dalla finestra e non dallo spazio.',
      permeance: 'Permeanza',
      permeanceHint:
        'La cifra di merito del circuito magnetico. Moltiplicala per il quadrato delle spire e per la profondità reale per ottenere un’induttanza.',
      bundle: 'Fascio di flusso totale',
      bundleHint:
        'Tutto ciò che attraversa il piano mediano in un verso, nucleo e aria insieme. La dispersione è misurata rispetto a questo.',
      netCurrent: 'Corrente netta',
      netCurrentHint:
        'Zero per una bobina. Qualsiasi altra cosa è un filo, il cui campo lontano la finestra modellata non può contenere.',
      noCore: 'nessun nucleo in questa geometria',
    },
    checks: {
      energy: 'Energia per due vie',
      energyDescribe:
        'Energia dal campo contro energia dalle sorgenti. Uguali per un mezzo lineare.',
      flux: 'Flusso nel nucleo per due vie',
      fluxDescribe:
        'La caduta di A_z attraverso il nucleo contro l’integrale di B lungo la stessa linea.',
      ampere: 'Legge di Ampère',
      ampereDescribe:
        'H·dl lungo un contorno nell’aria contro la corrente che quel contorno racchiude.',
      mesh: 'Convergenza della mesh',
      meshDescribe: 'Variazione della densità di flusso media quando si raddoppia la risoluzione.',
      linear: 'Soluzione lineare',
      linearDescribe:
        'Fin dove è arrivata la soluzione a gradiente coniugato, rispetto a quanto le era stato chiesto.',
    },
    fields: {
      b: 'Densità di flusso, |B|',
      bHint:
        'Densità di flusso, in tesla — ciò che misura una sonda di Hall o un gaussmetro. Il chiaro è dove il flusso è concentrato. Passa ad A per vedere le linee di campo lungo cui corre, oppure attiva Linee di corrente: questo solutore pubblica B come vettore, quindi sono integrate e non disegnate.',
      a: 'Potenziale vettore, A_z (linee di campo)',
      aHint:
        'Potenziale vettore A_z, la grandezza effettivamente risolta. Le sue isolinee sono le linee di campo magnetico: linee fitte significano B intenso, e il flusso fra due qualsiasi di esse è lo stesso lungo tutta la loro estensione. Ogni flusso riportato da questa pagina è una differenza di questo campo fra due punti.',
      h: 'Intensità di campo, H',
      hHint:
        'Intensità di campo, H = |B| / (μ₀ μᵣ), qui derivata e non risolta. Confrontala con |B| dentro il nucleo: lì B è grande e H è piccolo, ed è questo che significa un’alta permeabilità.',
      mu: 'Mappa dei materiali, μᵣ',
      muHint:
        'Non un risultato ma un controllo: dove il solutore ha messo il ferro. Ogni confine fra materiali è una faccia di cella e non una scalinata, ed è questo che rende il nucleo largo esattamente quanto è stato disegnato.',
    },
    overlays: {
      regions: 'Nucleo e avvolgimenti',
      axis: 'Assi',
      plane: 'Superficie di flusso',
      planeWhy: 'Questa geometria non ha nucleo, quindi non c’è alcuna superficie su cui misurare.',
      planeTitle:
        'Il piano mediano del nucleo: la superficie attraverso cui si misura il flusso nel nucleo',
      bundle: 'Fascio di flusso',
      bundleWhy: 'Questa prova non riporta alcun fascio, quindi la dispersione non è definita.',
      bundleTitle:
        'Dove B_y cambia segno — gli estremi del fascio rispetto a cui si misura la dispersione',
      contour: 'Contorno di Ampère',
      contourTitle: 'Il percorso chiuso lungo cui si integra H·dl, e l’avvolgimento che racchiude',
    },
    derived: {
      ampereTurns: 'Amperspire per lato',
      coreWidth: 'Larghezza del nucleo',
      copper: 'Sezione di rame',
      window: 'Finestra modellata',
      windowValue: '{size} mm di lato, {ratio}× il magnete',
      permeability: 'Permeabilità del nucleo',
    },
    plots: {
      xAxis: 'x, mm',
      fluxAxis: 'B_y, T',
      potentialAxis: 'A_z, Wb/m',
      core: 'nucleo',
      bundle: 'fascio',
      leakageShare: 'La dispersione è uno meno il loro rapporto — {value} % in questa prova.',
      noBundle:
        'In questa prova nessun flusso attraversa questo piano in alcun verso, quindi non c’è un fascio di cui il flusso nel nucleo sia una quota, e nessuna dispersione viene riportata.',
      note: 'La coppia interna di riferimenti è il nucleo, quella esterna è dove B_y cambia segno. La caduta di A_z fra i riferimenti interni è il flusso nel nucleo; fra quelli esterni, l’intero fascio. {share} I riferimenti esterni stanno dove B_y passa per zero, ed è questo che rende quella superficie — e quindi la dispersione — insensibile a dove esattamente la si mette. Mostrato fino a ±{limit} mm; il calcolo arriva a ±{window} mm, dove A_z raggiunge lo zero imposto dalla condizione al contorno.',
      noCoreNote:
        'Niente in questa geometria è magnetico, quindi non c’è flusso nel nucleo da segnare né dispersione da misurare. Le curve sono comunque il campo lungo la stessa linea.',
    },
    columns: {
      section: 'Sezione',
      leakage: 'dispersione',
      cells: 'celle/magnete',
      energy: 'controllo energia',
    },
  },

  /* ------------------------------------------------------------------------------ il ponte */

  truss: {
    /* Gli obiettivi come li legge uno studente. §2.4: prima il significato, poi il simbolo. */
    goal: {
      capacity: 'Nessuna asta oltre il 100 % della propria capacità',
      steel: 'Acciaio: al massimo 2400 kg',
      sag: 'Abbassamento: al massimo 30 mm',
    },
    /* I tre risultati principali (§7.5) e i suggerimenti dopo un tentativo fallito (§7.7). */
    headline: {
      worst: 'Asta più impegnata',
      worstHint: 'L’asta più sollecitata, come quota di ciò che quell’asta può portare.',
      steel: 'Acciaio usato',
      steelHint: 'Massa totale del traliccio, peso proprio compreso.',
      sag: 'Abbassamento massimo',
      sagHint: 'Detto anche freccia: lo spostamento verticale massimo di un nodo.',
    },
    hint: {
      compression:
        'La prima asta a cedere è lunga e compressa. Accorciarla può valere più che rendere tutto il ponte più pesante.',
      tension:
        'Questa asta supera la capacità a trazione. Aumenta la sezione o ridistribuisci il percorso del carico.',
      mass: 'Il ponte regge, ma usa {excess} kg di acciaio oltre il budget. Cerca aste poco impegnate.',
      sag: 'Non cede, ma si abbassa troppo. Aumentare l’altezza del traliccio può ridurre le forze nei correnti.',
      outside:
        'O la struttura può muoversi senza allungare le aste, oppure è uscita dal campo dei piccoli spostamenti.',
    },
    title: 'Costruisci un ponte che regga — Spoon Physics',
    description:
      'Una sfida di fisica: disegna un ponte di 24 metri, porta il traffico entro un budget di acciaio e scopri quale asta cede per prima. Provaci a indovinare prima di calcolare.',
    eyebrow: 'Geometria, compressione e uso dell’acciaio',
    heading: 'Costruisci un ponte che regga',
    buildTools: 'Strumenti di costruzione',
    stageAria: 'La travatura e ciò che porta. Trascina per spostare, più e meno per ingrandire.',
    builderAria: 'Costruttore di ponti. Aggiungi nodi e aste, posiziona vincoli e carichi.',
    designLead:
      'Premi <strong>Costruisci</strong> sopra il sito per disporre la travatura: aggiungi nodi, uniscili con aste, e metti i vincoli dove il terreno può reggere una reazione.',
    startFrom: 'Parti da',
    startingLattice: 'Travatura di partenza',
    undo: 'Annulla',
    resetLattice: 'Reimposta travatura',
    advancedNote: 'presentazione',
    advancedLead:
      'Qui non c’è dimensione di mesh, né tolleranza, né numero di iterazioni, quindi non c’è nemmeno uno studio di convergenza. Una travatura a nodi cerniera <em>è</em> la propria discretizzazione: un elemento per asta, risolto una volta sola. L’unica impostazione rimasta è quanto larghe si disegnano le aste.',
    noBending:
      'Nessun momento flettente e nessuna tensione nei nodi: qui ogni nodo è una cerniera priva di attrito, quindi un’asta porta forza lungo sé stessa e nient’altro. Un fazzoletto di nodo reale porta un po’ di momento, che irrigidisce la travatura e mette flessione nei correnti — un modello diverso, e non questo.',
    memberByMember: 'Asta per asta',
    fitBridge: 'Inquadra il ponte',
    build: 'Costruisci',
    buildTitle: 'Disponi la travatura: nodi, aste, vincoli e carichi',
    maintenanceAlternative: 'costruire una travatura',
    noSolver: 'Questo server non ha alcun solutore che risolva una travatura reticolare.',
    noSolverHere:
      'Questo server non ha alcun solutore che risolva una travatura reticolare, quindi questo esercizio non può essere eseguito qui.',
    ready: 'Premi Calcola per risolvere la travatura così com’è.',
    presets: {
      'warren-8': 'Warren, 8 campi, 3 m di altezza',
      'warren-10': 'Warren, 10 campi, 3 m di altezza',
      'warren-6-deep': 'Warren, 6 campi, 4,5 m di altezza',
      'pratt-8': 'Pratt, 8 campi, 3 m di altezza',
      deck: 'Il solo impalcato (crolla)',
      empty: 'Niente — parti dal terreno nudo',
    },
    loads: {
      deck: 'Traffico sull’impalcato',
      deckTitle:
        'Un carico per unità di lunghezza lungo la carreggiata, portato da ogni asta con entrambi gli estremi a livello dell’impalcato e ripartito per metà su ciascun estremo. È il carico della missione; gli obiettivi sono fissati su di esso.',
      point: 'Un carico concentrato',
      pointTitle:
        'Quanto pesa ciascun carico che posizioni con lo strumento Carico. Posto su un nodo, diventa una forza verticale su un contorno che nomina quel solo nodo.',
      wind: 'Carico laterale sulla travatura',
      windTitle:
        'Un totale orizzontale, ripartito in parti uguali fra tutti i nodi sopra l’impalcato. Deve raggiungere le spalle attraverso la travatura, che è un viaggio diverso da quello verticale.',
    },
    params: {
      area: 'Sezione delle aste',
      areaHint:
        'Ogni asta, in m². Il carico critico va col suo quadrato, quindi è la leva più forte della pagina — e la più costosa.',
      selfWeight: 'Porta il proprio peso',
      selfWeightHint:
        'Il peso di ogni asta, metà per estremo. Trascurarlo favorisce proprio i progetti che aggiungono materiale.',
      safety: 'Coefficiente di sicurezza',
      safetyHint:
        'La capacità è divisa per questo prima di calcolare lo sfruttamento. 1,0 riporta il rapporto di rottura nudo.',
      yield: 'Tensione di snervamento',
      yieldHint:
        '250 MPa è il comune acciaio da carpenteria. Fissa la capacità a trazione; a compressione decide di solito l’instabilità.',
      modulus: 'Modulo elastico',
      modulusHint:
        '210 GPa per l’acciaio. Fissa la freccia e il carico critico, e nemmeno una forza d’asta in una travatura isostatica.',
      density: 'Densità',
      densityHint:
        '7850 kg/m³ per l’acciaio. Decide la massa, che è ciò su cui è fissato il budget.',
      barWidth: 'Larghezza di disegno delle aste',
      barWidthHint:
        'Quanto larghe si disegnano le aste, in metri. Zero la ricava dal sito. Un’asta reale da 2600 mm² è larga 58 mm, che su una luce di 24 m è invisibile.',
    },
    metrics: {
      worst: 'Asta più sollecitata',
      worstHint:
        'Forza su capacità per l’asta più impegnata: snervamento a trazione, il minore fra snervamento e instabilità euleriana a compressione, entrambi divisi per il coefficiente di sicurezza. Uno è il limite.',
      spanRatio: 'Freccia sulla luce',
      spanRatioHint:
        'Il massimo spostamento di un nodo diviso la distanza fra i vincoli — la forma in cui è scritto un limite di esercizio.',
      deflection: 'Freccia massima',
      deflectionShort: 'Freccia',
      deflectionHint:
        'Di quanto si sposta il nodo che si sposta di più. Dove si sposta è disegnato sul campo dal livello Deformata.',
      deflectionAbsent: 'non si sposta',
      mass: 'Acciaio impiegato',
      massHint:
        'Densità per area per lunghezza, sommata su ogni asta. Il budget su cui è fissata la missione.',
      carried: 'Portato per chilogrammo',
      carriedShort: 'Portato per kg',
      carriedHint:
        'Il carico imposto diviso la massa di acciaio. Il peso proprio non è al numeratore: un ponte non è pagato per portare sé stesso.',
      buckling: 'Margine di instabilità',
      bucklingHint:
        'Il carico critico euleriano sulla forza effettivamente portata, per l’asta compressa più sollecitata. Sotto uno se n’è andata. Assente quando nulla è compresso.',
      bucklingAbsent: 'nulla è compresso',
      compression: 'Compressione massima',
      compressionHint:
        'Come numero positivo. Leggila accanto al margine di instabilità, non accanto alla trazione.',
      tension: 'Trazione massima',
      tensionHint:
        'Il massimo tiro in un’asta. La trazione è la direzione economica: non si instabilizza.',
      stress: 'Tensione assiale di picco',
      stressHint:
        'Il massimo modulo di tensione ovunque, a trazione o a compressione. Confrontalo con la tensione di snervamento.',
      reaction: 'Reazione massima',
      reactionHint:
        'Per quanto va dimensionata la spalla più impegnata. Il ponte vale quanto il terreno sotto di esso.',
    },
    checks: {
      joints: 'Il metodo dei nodi',
      jointsDescribe:
        'In ogni nodo libero, le forze delle aste e il carico applicato devono sommarsi a zero. Calcolato dalle sole forze d’asta e dalla geometria — non tocca mai la matrice di rigidezza.',
      force: 'Equilibrio alla traslazione',
      forceDescribe:
        'Tutto ciò che è applicato più tutto ciò con cui i vincoli hanno reagito fa zero.',
      moment: 'Equilibrio alla rotazione',
      momentDescribe:
        'Lo stesso rispetto all’origine — che coglie una reazione della giusta intensità nel posto sbagliato, dove l’equilibrio alla traslazione non può.',
      energy: 'Energia per due vie',
      energyDescribe:
        'Energia di deformazione sommata sulle aste contro il lavoro compiuto dal carico sui nodi. Uguali per una struttura lineare, per due vie che non condividono alcun conto.',
      linear: 'La soluzione lineare',
      linearDescribe: 'Fin dove è arrivata davvero la soluzione diretta di K u = f.',
    },
    fields: {
      utilisation: 'Sfruttamento, η',
      utilisationHint:
        'Forza su capacità, asta per asta. Tutto ciò che raggiunge 1 è esaurito — a compressione di solito per instabilità euleriana e non per snervamento, ed è per questo che una diagonale lunga si accende molto prima di una corta che porta la stessa forza.',
      force: 'Forza assiale, N',
      forceHint:
        'Positivo è trazione, negativo compressione. Segui il segno lungo i correnti: in una travatura appoggiata quello inferiore è tirato e quello superiore compresso, e le diagonali si alternano mentre portano il taglio verso i vincoli.',
      stress: 'Tensione assiale, MPa',
      stressHint:
        'Le stesse forze divise per la sezione, in megapascal, così da poterle confrontare direttamente con la tensione di snervamento. Nota quanto di rado è il numero che decide qualcosa: le aste compresse si perdono per instabilità a una frazione dello snervamento.',
    },
    tools: {
      move: 'Sposta',
      moveHint: 'Trascina un nodo. Tutto ciò che vi è attaccato lo segue.',
      joint: 'Nodo',
      jointHint: 'Clicca ovunque per aggiungere un nodo.',
      bar: 'Asta',
      barHint: 'Clicca un nodo, poi un altro, per unirli con un’asta.',
      support: 'Vincolo',
      supportHint:
        'Clicca un nodo per farlo ciclare: cerniera, carrello, libero. La cerniera tiene in entrambe le direzioni; il carrello lo tiene solo su.',
      load: 'Carico',
      loadHint: 'Clicca un nodo per posarvi il carico, o per toglierlo di nuovo.',
      erase: 'Cancella',
      eraseHint: 'Clicca un nodo o un’asta per rimuoverlo.',
      pressBuild: 'Premi Costruisci per disporre la travatura.',
      outsideBuild:
        'La travatura è mostrata sopra il campo in modalità Costruisci, dove il puntatore appartiene al costruttore e non alla vista.',
    },
    overlays: {
      lattice: 'La travatura',
      deformed: 'Deformata',
      deformedScaled: 'Deformata ×{factor}',
      deformedTitle: 'Dove è andato ogni nodo, amplificato finché lo spostamento maggiore si vede',
      worst: 'Asta più sollecitata',
      worstTitle: 'L’asta da cui dipende la missione',
      loads: 'Carichi e vincoli',
    },
    site: {
      keepClear: 'zona libera',
      ground: 'terreno',
    },
    readiness: {
      nothingBuilt: 'Non è ancora costruito niente. Aggiungi qualche asta.',
      nothingHolds: 'Niente lo regge. Metti un vincolo su un nodo che le aste raggiungono.',
      noDeck:
        'Il carico da traffico corre lungo l’impalcato, e nessuna asta ha entrambi gli estremi su di esso. Costruisci la carreggiata, oppure porta a zero il carico sull’impalcato.',
      strayLoad:
        'Un carico sta sul nodo {index}, che nessuna asta raggiunge, quindi non ha dove andare.',
      noLoad: 'Niente lo carica. Aggiungi un carico sull’impalcato, oppure posane uno su un nodo.',
    },
    lattice: {
      counts: '{joints} nodi, {bars} aste.',
      supports: '{pinned} su cerniera, {rollers} su carrello.',
      dropped: '{count} carico/hi concentrato/i posizionato/i.',
      stray: '{count} nodo/i non raggiunto/i da alcuna asta — resta/no fuori dal calcolo.',
    },
    derived: {
      totalLength: 'Lunghezza totale delle aste',
      longest: 'Asta più lunga',
      steel: 'Acciaio, prima del calcolo',
      imposed: 'Carico verticale imposto',
      euler: 'Carico euleriano dell’asta più lunga',
    },
    boundaries: {
      deck: 'La carreggiata: ogni nodo a livello dell’impalcato, e le aste fra di essi.',
      support: 'Il terreno sotto il nodo {index}.',
      load: 'Nodo {index}, dove è stato posto un carico.',
      aboveDeck: 'Tutto ciò che il vento può raggiungere: ogni nodo sopra la carreggiata.',
    },
    members: {
      bar: 'asta',
      force: 'forza kN',
      length: 'lunghezza m',
      utilisation: 'sfruttamento',
      limitedBy: 'limitata da',
      yield: 'snervamento',
      buckling: 'instabilità',
      ladderTrace: 'η',
      ladderX: 'aste, dalla più sollecitata',
      ladderY: 'sfruttamento η',
      capacity: 'capacità',
      note: 'Le otto aste più impegnate. L’asta {index} è quella da cui dipende la missione, ed è segnata sul campo dal livello Asta più sollecitata. Un’asta limitata dall’instabilità è quella il cui carico euleriano sta sotto il suo carico di schiacciamento — accorciarla aiuta col quadrato della lunghezza, dove ispessirla aiuta col quadrato dell’area.',
    },
    shapeLabel: '{bars} aste, {depth} m di altezza',
    loadedRun: 'Caricato il tentativo {label}. Premi Calcola per ricalcolarlo.',
    columns: {
      lattice: 'Travatura',
      mass: 'massa kg',
      area: 'A m²',
      deck: 'impalcato kN/m',
      joint: 'controllo nodi',
    },
  },
  heatsink: {
    /* Gli obiettivi come li legge uno studente. §2.4: prima il significato, poi il simbolo. */
    goal: {
      temperature: 'Temperatura: al massimo 95 °C',
      aluminium: 'Alluminio: al massimo 170 g',
    },
    /* I tre risultati principali (§7.5) e i suggerimenti dopo un tentativo fallito (§7.7). */
    headline: {
      temperature: 'Temperatura massima',
      temperatureHint:
        'Il punto più caldo del metallo — il numero su cui si legge la specifica di un componente.',
      aluminium: 'Alluminio usato',
      aluminiumHint: 'Massa dell’intera estrusione sulla lunghezza dichiarata.',
      channel: 'Spazio fra le alette',
      channelNote: 'Non è un obiettivo. Canali stretti rendono più difficile la salita dell’aria.',
      channelHint:
        'Larghezza libera di un canale, ed è su questa che viene valutata la correlazione di convezione.',
    },
    hint: {
      choked:
        'Hai aggiunto superficie, ma lo spazio per l’aria è sceso a {channel} mm. Prova a togliere qualche aletta.',
      room: 'Hai ancora {margin} g disponibili. Prova ad aumentare una sola dimensione delle alette.',
      hot: 'La temperatura è troppo alta e non resta massa. Deve cambiare qualcosa di diverso da altro metallo.',
      heavy:
        'La temperatura va bene, ma usi {excess} g oltre il budget. Cerca alette che aggiungono massa più rapidamente di quanto riducano la temperatura.',
      outside:
        'La geometria è fuori dall’intervallo su cui è tarata la correlazione di convezione.',
    },
    title: 'Quante alette servono davvero? — Spoon Physics',
    description:
      'Una sfida di fisica: tieni fresco un componente da 30 W con un budget di massa, e trova il numero di alette oltre il quale aggiungerne peggiora le cose. Prova a prevedere dove sta l’ottimo prima di calcolarlo.',
    eyebrow: 'Superficie, passaggio dell’aria e massa',
    heading: 'Quante alette servono davvero?',
    planeLabel: 'Taglio',
    planeAria: 'Piano di taglio attraverso il solido',
    planePosition: 'Dove',
    planePositionTitle: 'Dove si trova il piano lungo la sua normale.',
    plane: {
      z: 'Di traverso — la sezione trasversale',
      y: 'Attraverso la base — dove sta la diffusione',
      x: "Lungo un'aletta",
    },
    planeNote: {
      z: 'Una sezione trasversale a {position} mm lungo la lunghezza. È la figura che disegna il solutore sulla sezione, e lontano dal componente non è la stessa.',
      y: 'Un taglio nel metallo a {position} mm sopra la base. Il gradiente lungo la lunghezza è la resistenza di diffusione, vista direttamente.',
      x: "Un taglio a {position} mm sulla base, guardando lungo l'estruso.",
    },
    modelHeading: 'Sezione o solido',
    modelLead:
      'La sezione trasversale è esatta per un estruso e assume che il componente lo scaldi in modo uniforme su tutta la lunghezza. Risolvi invece il corpo e il componente può essere più corto del dissipatore — il che costa una resistenza di diffusione, e guadagna due estremità tagliate.',
    modelPick: 'Cosa si risolve',
    model: {
      section: 'La sezione trasversale',
      solid: 'Il corpo intero',
      attemptSection:
        'Letto sulla sezione trasversale, che assume il componente scaldi la base in modo uniforme su tutta la lunghezza.',
      attemptSolid:
        "Letto sul corpo intero. La sezione trasversale avrebbe messo la resistenza a {extruded} K/W contro {solid} — stesso dissipatore, un'ipotesi in meno.",
      attemptSolidAlone:
        'Letto sul corpo intero, senza una run sulla sezione con cui confrontarlo.',
      sectionNote:
        "Si assume che il componente scaldi la base uniformemente su tutta la lunghezza. Esatto per la conduzione, ed è l'ipotesi che un componente reale rompe.",
      solidNote:
        'Il componente copre il {covered}% della lunghezza. Il resto della base deve raggiungere le sue alette di lato, e le due estremità tagliate sono superficie che la sezione non aveva.',
    },
    schematicTitle: "Sezione del dissipatore: base alettata con sotto l'impronta del componente",
    legendMetal: 'alluminio',
    legendAir: 'aria',
    legendFootprint: 'impronta del componente',
    resetGeometry: 'Ripristina geometria',
    advancedNote: 'numerica, e due interruttori di modello',
    switchesNote:
      "Gli ultimi due sono diversi: cambiano il modello, non l'errore. Spegnere l'irraggiamento, o fissare il coefficiente di convezione, serve a vedere cosa ti avrebbe detto il modello più semplice — e ogni run che li usa lo dichiara.",
    twoPaths:
      "La quota radiativa e il fattore di vista verso la stanza sono riportati insieme di proposito. Il primo dice quanto vale qui l'irraggiamento; il secondo dice perché. Infittisci le alette e guardali scendere entrambi: le alette aggiunte per aiutare la convezione hanno nascosto il metallo alla stanza.",
    sweepHeading: 'Dove le alette smettono di aiutare',
    sweepLead:
      "Lo stesso dissipatore a ogni numero di alette, tenendo fermo tutto il resto. La resistenza scende finché la superficie aggiunta vince, si appiattisce, e risale quando i canali sono troppo stretti per l'aria e le alette hanno cominciato a farsi ombra a vicenda.",
    runSweep: 'Percorri il numero di alette',
    sweepIdle:
      'Ancora nessuna scansione. Una sola soluzione non può mostrare un punto di inversione.',
    sweepNote:
      "Migliore a {best} alette — {value} K/W, contro {worst} K/W all'estremo affollato. Entrambe le strade del calore si indeboliscono quando il canale si stringe, e la curva gira dove la loro perdita supera l'area guadagnata.",
    sweepEdge:
      "Il minimo cade al bordo dell'intervallo percorso, quindi il punto di inversione è fuori. Cambia altezza o spessore delle alette e riprova.",
    shapeNote: 'Canale {channel} mm · circa {mass} g di alluminio.',
    shapeOverlap:
      '{count} alette di questo spessore non ci stanno sui 60 mm di base — si sovrapporrebbero. Assottigliale o riducine il numero.',
    ready: 'Pronto. Premi Calcola.',
    noSolver: 'Su questo server non è disponibile nessun solutore per dissipatori.',
    noSolverHere:
      'Questo server non ha un solutore per dissipatori, quindi qui non si può eseguire nulla.',
    maintenanceAlternative: 'la specifica, che riporta per intero il modello e ogni verifica',
    design: {
      finCount: 'Alette',
      finCountTitle:
        "Quante alette sulla base. L'unico controllo che ha un valore migliore invece di una direzione.",
      finHeight: 'Altezza aletta',
      finHeightTitle:
        'Alette più alte aggiungono superficie, e perdono efficienza quando il metallo fatica a tenere la punta calda quanto la radice.',
      finThickness: 'Spessore aletta',
      finThicknessTitle:
        "Alette più spesse conducono meglio e pesano di più, e mangiano il canale in cui deve passare l'aria.",
      baseThickness: 'Spessore base',
      baseThicknessTitle:
        'Distribuisce lateralmente il calore del componente prima che raggiunga le alette. Costa poco in resistenza e molto in massa.',
      power: 'Potenza del componente',
      powerTitle: "Quello che il componente dissipa, distribuito uniformemente lungo l'estrusione.",
      ambient: 'Ambiente',
      ambientTitle: "Temperatura dell'aria, e della stanza verso cui il dissipatore irraggia.",
      footprint: 'Impronta del componente',
      footprintTitle:
        'Larghezza di contatto sotto la base. Un componente più piccolo concentra il flusso.',
      finish: 'Finitura superficiale',
      finishHint:
        "Fissa l'emissività. Sedici volte dal grezzo all'anodizzato nero, senza un grammo di metallo — ma vale molto meno su un dissipatore fitto, dove le alette hanno nascosto la superficie alla stanza.",
      cooling: 'Raffreddamento',
      coolingHint:
        "Aria ferma, o una ventola lungo l'estrusione. Il numero di alette migliore non è lo stesso.",
      velocity: "Velocità dell'aria",
      velocityTitle: 'Velocità frontale lungo i canali.',
      depth: 'Lunghezza estrusa',
      depthTitle:
        'Quanto è lungo il pezzo di estruso. È sempre stata parte della risposta — ogni watt e ogni grammo è per unità di profondità moltiplicato per questa — e dove viaggia dipende da cosa si risolve.',
      footprintDepth: 'Lunghezza del componente',
      footprintDepthTitle:
        'Quanta di quella lunghezza il componente tocca davvero. Il solutore sulla sezione non ha dove metterla; quello sul solido è costruito attorno a questa.',
      flush: 'Montato a contatto',
      flushHint:
        'Con la faccia inferiore bloccata dal montaggio, non perde nulla da lì. Senza spunta, la base raffredda anche di sotto.',
    },
    finish: {
      mill: 'Grezzo di laminazione (ε ≈ 0,05)',
      clear_anodised: 'Anodizzato neutro (ε ≈ 0,6)',
      black_anodised: 'Anodizzato nero (ε ≈ 0,8)',
    },
    cooling: {
      natural: 'Convezione naturale',
      forced: 'Forzata — una ventola',
    },
    derived: {
      channel: 'Canale fra le alette',
      area: 'Superficie esposta',
      mass: 'Alluminio',
      flux: 'Flusso sotto il componente',
    },
    params: {
      cellSize: 'Cella di griglia',
      radiation: 'Irraggiamento attivo',
      hOverride: 'Fissa il coefficiente',
    },
    metrics: {
      tMax: 'Temperatura massima',
      tRise: "Salita sull'ambiente",
      resistance: 'Resistenza termica',
      mass: 'Massa',
      score: 'Resistenza × massa',
      efficiency: "Efficienza d'aletta",
      radiative: 'Quota radiativa',
      viewFactor: 'Fattore di vista verso la stanza',
      h: 'Coefficiente di convezione',
      flux: 'Flusso conduttivo massimo',
      extruded: 'Resistenza, modello estruso',
      spreading: 'Resistenza di diffusione',
      endGain: 'Quanto restituiscono le due estremità',
      endLoss: 'Calore uscito dalle estremità',
      needsSolid: 'serve il corpo intero',
    },
    checks: {
      energy: 'Bilancio energetico',
      energyTitle:
        "Quello che il componente ha immesso, contro convezione più irraggiamento in uscita su tutto il bordo esposto. Anche l'irraggiamento disperso in una cavità mal formata uscirebbe da questo numero.",
    },
    fields: {
      temperature: 'Temperatura',
      temperatureHint:
        "Solo il metallo. L'aria non è mai stata risolta, ed è mascherata invece che disegnata a un valore convenzionale.",
      flux: 'Flusso conduttivo',
      fluxHint:
        "k|grad T| dentro il metallo — dove si infittisce è dove il metallo sta lavorando, ed è lì che conviene ispessire un'aletta.",
    },
    fitProfile: 'Inquadra il profilo',
    columns: {
      profile: 'profilo',
      mass: 'massa kg',
      radiative: 'quota rad.',
      energy: 'energia',
      depthCorrection: 'correzione 3-D',
    },
    shapeLabel: '{fins} alette · alte {height} mm · spesse {thickness} mm · base {base} mm',
    plots: {
      finCount: 'alette',
      resistance: 'R_θ (K/W)',
      radiative: 'quota radiativa',
      best: 'migliore',
    },
  },
  sensor: {
    title: 'Sensore capacitivo di traferro — Spoon Physics',
    description:
      'Un sensore capacitivo di spostamento come esercizio di progetto: tara un elettrodo anulare su un traferro di 90 µm, scambia sensibilità con corsa lineare, e guarda quanto movimento riporta un decimo di grado di inclinazione. Confrontato con una misura pubblicata nel 2015.',
    missionHeading: 'Tara il sensore di traferro.',
    missionConstraint: '|dC/dz| > 0,30 nF/mm · lineare su ±10 µm · frangia < 0,25',
    whyTarget: 'Perché questo obiettivo?',
    run: 'Calibra',
    reset: 'Ripristina il sensore',
    ready:
      'Pronto. Premi Calibra: una pressione spazza il traferro e adatta la curva, pochi secondi.',
    readingHint: 'Letti sulla curva adattata, a ogni tentativo.',
    more: 'Elettrodo, servizio e numerica',
    electrodeHeading: 'L’elettrodo',
    dutyHeading: 'Che cosa gli si chiede',
    dutyLead:
      'Non la forma — il servizio. Stabiliscono su che cosa la taratura è misurata, e l’inclinazione è in gradi perché è l’unità che il fit pubblicato ha usato.',
    designNote:
      'Il traferro è la leva più forte e tira in due direzioni: chiuderlo rende la curva più ripida e la piega di più.',
    calibrationCurve: 'La curva di taratura',
    calibration: 'Capacità contro traferro',
    tiltHeading: 'E contro inclinazione',
    fitSection: 'Inquadra l’elettrodo',
    maintenanceAlternative: 'la curva di taratura e le verifiche dei tentativi conservati',
    noSolver: 'Nessun solutore per il sensore su questo server.',
    noSolverHere:
      'Su questo server non è installato alcun solutore per il sensore capacitivo, quindi la pagina può mostrare la spiegazione ma non può calcolare. Tutto ciò che sta sotto il banco resta leggibile.',
    stageAria:
      'Campo calcolato su una sezione meridiana. L’asse orizzontale è un raggio. Trascina per spostare, più e meno per ingrandire.',
    sectionNote:
      'Una semisezione meridiana di un solido di rivoluzione. L’asse orizzontale è il raggio r misurato dall’asse del sensore; l’anello intero è questa immagine ruotata di 360°.',
    noResolution:
      'Nessuna cifra di rumore e nessuna risoluzione: questo modello è elettrostatico, e ciò che limita la risoluzione di un sensore vero è l’elettronica di lettura alla sua frequenza portante. Qui c’è la taratura che quell’elettronica riceverebbe.',
    tiltNote:
      'Questa curva è dedotta, non risolta. Un’inclinazione non ha sezione meridiana, quindi ogni azimut è trattato come localmente assialsimmetrico con il proprio traferro e l’anello è integrato sulla curva qui sopra — il metodo usato dalla tesi dopo che un tentativo tridimensionale completo non riuscì a risolvere la variazione a questo traferro. Non costa calcolo aggiuntivo, ed è buona solo quanto la curva sopra è larga.',
    shapeLabel: '{inner}–{outer} mm a {gap} µm, svaso {chamfer} mm',

    goal: {
      sensitivity: 'Sensibilità: almeno 0,30 nF/mm',
      halfstroke: 'Dritta su: almeno ±10 µm',
      fringe: 'Eccesso di frangia: al massimo 0,25',
      published: 'Misurata nel 2015: 0,0319 nF',
      tilt: 'Misurato nel 2015: 0,09 nF/grado²',
    },

    headline: {
      sensitivity: 'Sensibilità',
      sensitivityHint:
        'Di quanto si muove la capacità per millimetro di traferro, al traferro nominale. Il numero con cui un controllore inverte una lettura — ed è negativo, perché chiudere il traferro alza la capacità.',
      halfstroke: 'Dritta su',
      halfstrokeHint:
        'Fin dove, da entrambe le parti del nominale, una taratura lineare resta entro l’1 % della curva vera. La minore delle due direzioni: una corsa è lineare solo quanto la sua metà peggiore.',
      tiltError: 'L’inclinazione legge',
      tiltErrorHint:
        'Lo spostamento fantasma che riporta un decimo di grado di inclinazione: la capacità che aggiunge, riletta attraverso la sensibilità come se fosse stata un movimento.',
      tiltErrorNote: 'non un obiettivo — una sorpresa',
    },

    design: {
      gap: 'Traferro nominale',
      gapTitle:
        'Quanto l’elettrodo sta lontano dallo specchio. La leva più forte della pagina, e tira in due direzioni.',
      outerRadius: 'Raggio esterno',
      outerRadiusTitle: 'L’esterno dell’anello. Più area è più capacità e più massa.',
      innerRadius: 'Raggio interno',
      innerRadiusTitle:
        'L’interno dell’anello. L’attuatore sta nel foro, quindi nell’unità vera non è libero di stringersi.',
      chamferWidth: 'Larghezza svaso',
      chamferWidthTitle:
        'Lo svaso, tagliato negli spigoli dalla parte opposta al traferro. Cambia dove arriva il campo di frangia senza toccare l’area affacciata.',
      chamferHeight: 'Profondità svaso',
      chamferHeightTitle: 'Quanto in basso lungo la faccia esterna scende lo svaso.',
      thickness: 'Spessore elettrodo',
      thicknessTitle:
        'Quanto è spesso il metallo. Non porta campo, quindi sposta la risposta solo attraverso lo svaso a cui fa spazio.',
      stroke: 'Corsa di lavoro',
      strokeTitle:
        'Quanto viaggia lo specchio da entrambe le parti del nominale. La semicorsa lineare si cerca lì dentro, e viene ridotta se chiuderebbe il traferro.',
      tilt: 'Inclinazione quotata a',
      tiltTitle:
        'Inclinazione relativa delle due piastre, in gradi. Un decimo di grado è 1,7 mrad, che è l’ordine che l’unità vera vede.',
      voltage: 'Eccitazione',
      voltageTitle:
        'La capacità non ne dipende affatto. Scala solo l’energia immagazzinata, e scala come il quadrato.',
    },

    derived: {
      width: 'Larghezza anello',
      area: 'Area affacciata',
      plate: 'Piastra piana ε₀A/d',
      aspect: 'Larghezza su traferro',
      tiltReach: 'Il bordo si sposta di',
      published: 'Misurato nel 2015',
    },

    params: {
      samples: 'Traferri nella spazzata',
      cellSize: 'Cella nel traferro',
      truncation: 'Il campo lontano arriva a',
      linearTolerance: 'Lineare entro',
      convergenceCheck: 'Esegui anche lo studio di griglia',
    },

    metrics: {
      c0: 'Capacità al traferro nominale',
      sensitivity: 'Sensibilità dC/dz',
      halfstroke: 'Semicorsa lineare',
      tiltDeg: 'Coefficiente di inclinazione',
      tiltRad: 'Coefficiente di inclinazione, in radianti',
      tiltError: 'L’inclinazione letta come spostamento',
      fringe: 'Eccesso di frangia',
      plate: 'Valore a piastra piana',
      charge: 'Capacità, via carica',
      energy: 'Energia immagazzinata',
      eMax: 'Campo di picco',
      eMaxNote:
        'Non converge, ed è fisica e non griglia: il bordo dell’elettrodo è uno spigolo retto, e uno spigolo retto ha campo illimitato. Una griglia grossolana riporta il campo di traferro V/d; ogni raffinamento sale verso lo spigolo. Leggilo come quanto è vivo il bordo.',
    },

    checks: {
      consistency: 'Le due vie a C coincidono',
      consistencyTitle:
        'Energia immagazzinata contro carica integrata. Lo stesso numero per una soluzione discreta convergente, quindi misura la soluzione lineare e non la griglia.',
      benchmark: 'Contro la misura del 2015',
      benchmarkTitle:
        'Il controllo esterno: la spazzata risolta contro un fit pubblicato, su tutto l’intervallo. Deve peggiorare man mano che il progetto si allontana dal sensore misurato — uno svaso diverso è un sensore diverso.',
      tiltBenchmark: 'Inclinazione contro il suo fit pubblicato',
      tiltBenchmarkTitle:
        'La seconda curva pubblicata, che la prima implica attraverso il metodo ibrido. Indipendente dal confronto qui sopra.',
      fit: 'La curva si adatta ai propri punti',
      fitTitle:
        'Quanto la quadratica reciproca adattata dista dai punti risolti. Grande significa che questa geometria non è nella famiglia della misura, e ogni derivata della pagina descriverebbe il fit.',
    },

    fields: {
      potential: 'Potenziale',
      potentialHint:
        'Volt. Uno sull’elettrodo, zero sulla doratura dello specchio e sul bordo esterno della finestra. L’addensarsi al bordo è il campo di frangia di cui parla l’esercizio.',
      field: 'Intensità di campo',
      fieldHint:
        'Volt al metro. Leggi il picco allo svaso con sospetto: uno spigolo vivo ha campo illimitato nel continuo, quindi cresce con la risoluzione invece di convergere.',
    },

    overlays: {
      axes: 'Assi',
      electrode: 'Elettrodo',
      electrodeTitle: 'Il contorno così come è stato inviato, svaso compreso.',
      gap: 'Il traferro',
      gapTitle:
        'Da dove viene la risposta, e troppo sottile per vedersi alla scala della finestra che il campo lontano richiede.',
      gapMark: '{gap} µm',
      shell: 'specchio',
    },

    invalid: {
      radii: 'Il raggio esterno deve stare almeno 0,2 mm fuori da quello interno.',
      chamfers: 'Due svasi così larghi si incontrerebbero in mezzo all’anello.',
      tooDeep: 'Lo svaso è più profondo di quanto l’elettrodo sia spesso.',
    },

    hint: {
      insensitive:
        'Sotto 0,30 nF/mm. La sensibilità viene da un traferro stretto e da un anello largo — e chiudere il traferro è ciò che costa corsa, quindi prova prima l’anello.',
      short:
        '{short} µm sotto i ±10 µm dritti. Aprire il traferro raddrizza la curva, e costerà sensibilità: i due obiettivi sono la stessa leva tirata al contrario.',
      fringe:
        'Più di un quarto di questa capacità è frangia, quindi la lettura dipende da tutto ciò che sta attorno all’elettrodo invece che dal traferro. Un anello più stretto a questo traferro è quasi tutto bordo.',
    },

    columns: {
      sensor: 'Sensore',
      halfstroke: 'w_lin m',
      tiltError: 'δz_γ m',
      fringe: 'frangia',
      benchmark: 'vs 2015',
      consistency: 'W vs Q',
    },

    plots: {
      gap: 'traferro (µm)',
      capacitance: 'C (nF)',
      tilt: 'inclinazione (gradi)',
      solved: 'risolta',
      published: 'misurata 2015',
      plate: 'piastra piana',
      inferred: 'dedotta',
      nominal: 'nominale',
      quoted: 'quotata a',
    },

    calibrationIdle: 'Calcolata a ogni tentativo.',
    calibrationNote:
      'Risolta contro la misura del 2015: al massimo {percent} % di scarto lungo la spazzata. La curva più bassa è quella che darebbe una piastra piana della stessa area — il divario fra quella e le altre è il campo di frangia.',
  },
};
