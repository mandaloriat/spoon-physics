/**
 * Every word the lab says in English.
 *
 * This file is the wording's home: the pages carry `data-i18n` hooks and the modules call
 * `t('some.key')`, so a sentence is changed here once rather than in the markup, the script and
 * the test that reads it. `strings/it.js` mirrors it key for key — a key present here and
 * missing there falls back to this text and says so in the console (see `shared/i18n.js`).
 *
 * The keys are grouped the way the lab is: shared chrome first, then the shared renderers, then
 * one block per exercise. A value may carry `{placeholders}` and, where the key is read through
 * `data-i18n-html`, inline markup — nothing here is ever built from anything a visitor typed.
 *
 * **Not here, on purpose.** Two kinds of user-visible text come from the server and are shown
 * as it wrote them: the validity warnings inside `report.json`, and the title and description of
 * each capability from `GET /api/v1/solvers`. Translating those means teaching the solvers a
 * language, not the page — ADR-020 says why that was left for later, and where it would go.
 */

export default {
  // The two names are endonyms and live in `shared/i18n.js` beside the codes they belong to:
  // a language is called what its own speakers call it, in both directions.
  lang: {
    label: 'Language',
  },

  brand: {
    // The tagline ADR-016 fixed and ADR-022 replaced is gone altogether: the redesign's
    // header carries the wordmark alone, and the homepage hero is the claim now. ADR-025.
    name: 'Spoon Physics',
  },

  nav: {
    label: 'Lab sections',
    code: 'Code',
    details: 'Model details',
  },

  footer: {
    advanced: 'Advanced lab',
    builtWith: 'Built with ',
    and: ' and ',
    notAffiliated: 'Not affiliated with the FEniCS Project.',
    source: 'Source',
    licence: ' · MIT',
    // One sentence in place of the boxed disclaimer every page used to carry. The wording
    // keeps the phrase the CI documentation check reads.
    caveat: 'Models for exploring ideas, not professional engineering tools.',
  },

  stats: {
    seconds: 'duration',
    cells: 'cells',
    dofs: 'degrees of freedom',
    iterations: 'iterations',
    elements: 'elements',
    grid: 'grid',
  },

  /* ------------------------------------------------------------------ what a server can do */

  solver: {
    mock: {
      label: 'Fast preview',
      summary:
        'A Cartesian grid solved in NumPy. Answers in an instant — ideal while you reshape the geometry.',
      caveat: 'It is an approximation: a regular grid, with no mesh fitted to the body.',
    },
    fenicsx: {
      label: 'FEniCSx computation',
      summary:
        'An unstructured Gmsh mesh solved with finite elements. Slower, and more faithful near the boundary.',
      caveat: 'Requires a worker with dolfinx installed.',
    },
    panel: {
      label: 'Panel method',
      summary:
        'Source and vortex sheets on the body itself, closed by the Kutta condition. The boundary is exact rather than meshed, and the far field is satisfied analytically.',
      caveat: 'Milliseconds of arithmetic — not a preview of something better.',
    },
    missing: 'Not available on this server: {modes}.',
  },

  /* ---------------------------------------------------------------- the shared page shell */

  experiment: {
    sliceFailed: 'The server could not cut that plane (HTTP {status}).',
    sliceMismatch: 'Two cuts of the same plane came back on different grids, so neither is drawn.',
    pageTitle: '{title} — Spoon Physics',
    notSet: 'not set',
    submitting: 'Submitting…',
    solving: 'Solving…',
    cancelled: 'Cancelled.',
    done: 'Done.',
    iteration: 'iteration {index}',
    iterationOf: 'iteration {index} of {total}',
    residual: ' — residual {value}',
    download: 'Download: ',
    maintenanceStatus: 'Simulations are paused for maintenance.',
    unreachable: 'Cannot reach the server — {detail}',
    kept: '{count} of {capacity} kept, in this browser only.',
    evicted: '{count} oldest dropped to make room.',
    loaded: 'Loaded the inputs of attempt {label}. Press Compute to run it again.',
  },

  /* ------------------------------------------------------------------ the shared renderers */

  exercise: {
    notRunYet: 'not computed yet',
    notReported: 'this attempt does not report it',
    reading: 'this attempt: {value}',
    atMost: 'at most',
    atLeast: 'at least',
    within: ', within {amount}',
    verificationGap:
      'The two independent routes to the answer differ by {value} %, above the {limit} % this challenge asks for. Refine the discretisation and try again.',
    notApplicable: 'not applicable',
    needs: 'needs {key}',
    everySolve: 'Computed on every attempt.',
    everyRun: 'Checked on every attempt.',
    notRun: 'not run',
    inside: 'Inside the stated domain of validity. ',
    insideTail:
      'Every limit this model declares was checked against this attempt and none was crossed.',
    explainLocked: 'Unlocks after your first computation — your prediction comes first.',

    /* The verdict, in one line. The reasons are one panel down. */
    outcome: {
      metLead: 'Challenge met.',
      metTail:
        'Keep this attempt, then look for a different way through: {next}. Two similar results can come from very different designs.',
      metTailPlain:
        'Keep this attempt, then look for a different way through. Two similar results can come from very different designs.',
      missedLead: 'Not yet.',
      missedTail: 'Look at which limit was crossed, and change one thing at a time.',
      outsideMetLead: 'The numbers hit the target, but this attempt does not count.',
      outsideMetTail: 'The model is outside its own domain of validity.',
      outsideLead: 'This attempt does not count.',
      outsideTail: 'The configuration is outside the model’s domain of validity.',
      unverifiedLead: 'This attempt cannot be judged yet.',
      unverifiedTail: 'The numerical check did not pass.',
      failedLead: 'The computation did not finish.',
      failedTail: 'Read the message above and try again.',
    },

    /* Two indicators, because they answer two different questions. */
    credibility: {
      numeric: 'Computation settled',
      physical: 'Model applies here',
      yes: 'yes',
      improve: 'needs work',
      unchecked: 'not checked',
      caution: 'with care',
      no: 'no',
      /* The rail lights' good states. The failing states reuse the words above, so the two
         renderings of the same indicator can never disagree. */
      settled: 'settled',
      inRange: 'in range',
      numericWhat:
        'Whether the answer barely moves when the computation is refined, or checked a second way.',
      physicalWhat:
        'Whether this configuration stays inside the physical assumptions the model declares.',
      seeChecks: 'See the checks →',
    },

    /* The line under each headline result. */
    tile: {
      within: 'Inside the tolerance.',
      short: '{delta} short.',
      over: '{delta} over the target.',
      spare: '{margin} to spare.',
      above: '{delta} over the limit.',
      below: '{delta} below the minimum.',
      barAria: '{value} against a limit of {limit}',
      /* The goal as the label row states it: "of 800 N/m", "under 0.080". */
      goalOf: 'of {value} {unit}',
      goalUnder: 'under {value} {unit}',
      goalAtLeast: 'at least {value} {unit}',
    },
  },

  path: {
    label: 'The path through this challenge',
    predict: 'Predict',
    attempt: 'Try',
    improve: 'Improve',
    compare: 'Compare',
    done: 'done',
  },

  prediction: {
    heading: 'Before you compute',
    unknown: 'Not sure yet',
    dismiss: 'Not now',
    note: 'Your prediction changes nothing in the computation. It is there so you have something to compare the result against.',
    youSaid: 'You predicted:',
  },

  teacher: {
    summary: 'For teachers',
    objective: 'Objective',
    prediction: 'A prediction worth asking for',
    misconception: 'Common misconception',
    discussion: 'Closing discussion',
    prerequisites: 'Prerequisites',
    duration: 'Time',
  },

  runs: {
    none: 'No attempts kept yet. Compute a configuration, keep it, then change one choice and try again.',
    one: 'Keep a second attempt to see what actually changed.',
    select: 'Select this attempt for comparison',
    load: 'Load',
    delete: 'Delete',
    rename: 'Name this attempt',
    namePlaceholder: 'e.g. “more camber”',
    yes: 'yes',
    no: 'no',
    selectTwo: 'Select two or more attempts to compare them.',
    field: 'Field',
    run: 'Attempt {index}',
    differOne: '{differ} field differs; {same} are identical and hidden.',
    differMany: '{differ} fields differ; {same} are identical and hidden.',
    blocks: {
      exercise: 'Challenge',
      solver: 'Computation',
      model: 'Model',
      geometry: 'Geometry',
      physical: 'Your choices',
      numerics: 'Computation settings',
      dimensionless: 'Dimensionless',
      metrics: 'Results',
      sweep: 'Sweep',
      verification: 'Numerical checks',
      validity: 'Model limits',
      cost: 'Computation',
    },
  },
  curve: {
    empty: 'Nothing to plot yet.',
    aria: '{y} against {x}',
  },

  workspace: {
    density: 'Density',
    unavailable: 'Unavailable.',
    clear: 'clear',
    at: 'at ({x}, {y})',
    scaleAria: 'Colour scale for {field}, {min} to {max}',
    fixed: 'fixed',
    noRun: 'Run the solve first.',
    pan: { label: 'Pan', title: 'Drag to move the view' },
    probe: {
      label: 'Probe',
      title: 'Click to pin the value and coordinates at a point',
      why: 'Probing needs a computed field. Run the solve first.',
    },
    edit: { label: 'Edit shape', title: 'Show and drag the geometry’s control points' },
    /* Zoom in, out and reset folded into Fit plus the wheel and keyboard — ADR-025. */
    fit: { label: 'Fit', why: 'Nothing to frame until the geometry is known.' },
    vectors: {
      label: 'Vectors',
      title: 'Arrow glyphs of the velocity field',
      whyBuild: 'This build of the viewer draws no vector glyphs.',
      whyField: 'This result publishes no vector field, so there is nothing to draw.',
    },
    streamlines: {
      label: 'Streamlines',
      title: 'Curves integrated from the velocity field',
      whyField:
        'This result publishes no velocity field. A streamline is an integral of one, so there is nothing to integrate.',
      whyMesh:
        'Integration here samples the regular grid. Choose the grid result kind, or use vector glyphs on the mesh.',
    },
    lockScale: {
      label: 'Lock scale',
      title: 'Hold the colour range fixed while comparing runs',
      why: 'The viewer computes its colour range from the data and exposes no way to set one, so a locked scale would disagree with the picture.',
    },
    export: {
      label: 'Export image',
      title: 'Download the current view as a PNG',
      why: 'Available once a field has been drawn.',
    },
  },

  /* ------------------------------------------------------------------------- the home page */

  divergence: {
    title: 'Torsional divergence · Spoon Physics',
    link: 'Torsional divergence and gust response',
    question: 'When does the wing lose torsional stability?',
    intro:
      'Move the elastic axis from 38% to 17% of the chord. What happens to tip twist? Then apply a gust and compare the pressure at the tip with the stress at the root.',
    station: 'Section',
    limit: 'Divergence speed',
    tip: 'Tip twist',
    bending: 'Root bending',
    profile: 'Section',
    speed: 'Speed',
    alpha: 'Incidence',
    axis: 'Elastic axis',
    gj: 'Root GJ',
    span: 'Semi-span',
    chord: 'Root chord',
    taper: 'Tip / root chord',
    stiffness_ratio: 'Tip / root GJ',
    elements: 'Beam elements',
    geometry: 'Planform, stiffness and mesh',
    run: 'Solve wing',
    cancel: 'Cancel',
    reset: 'Reset',
    rigid: 'Rigid wing',
    elastic: 'Flexible wing',
    load: 'Normal load · N/m',
    cp: 'Surface pressure · Cₚ',
    model: 'Equations, checks and limits',
    method:
      'At 1.225 kg/m³, q = ½ρV². A Hess–Smith panel solve gives the pressure and its slope at zero incidence. Each strip sees the rigid incidence plus the local twist. The pressure moments load a finite element beam clamped at the root. The first loss of torsional stiffness gives the critical pressure.',
    limits:
      'Independent strips, small rotations, straight elastic axis, linear chord and GJ. The map shows a 2D ideal flow with linearised pressure. At zero speed Cₚ is a normalised limit. No induced wake, stall, compressibility or flutter prediction. Suction plots upwards.',
    trial:
      'For the uniform wing, double the number of elements. How does the pressure error change? Then quadruple GJ and predict the change in divergence speed.',
    notes: 'Equations and reproducible checks',
    disclaimer: 'These models are educational, not professional engineering tools.',
    prompt: 'The dashed line is the elastic axis. Solve to compare the two wings.',
    cancelFail: 'Could not cancel this job.',
    absent: 'None',
    unstable:
      'At or above divergence. The linear model has no stable equilibrium here. Reduce speed to recover the flexible wing.',
    large:
      'Local incidence exceeds 8°. The linear extrapolation is shown for comparison only. Reduce speed to explore small rotations.',
    positive:
      'A small nose-up rotation increases the nose-up torque. As speed increases, this feedback reduces the effective stiffness.',
    negative:
      'The aerodynamic torque opposes a small increase in incidence. This model has no positive divergence pressure.',
    check: 'q = {q} Pa. Rigid root bending moment {b} kN·m.',
    error: 'Critical pressure differs from the continuous beam solution by {e}%.',
    mesh: '{n} beam elements · 160 aerodynamic panels',
    scale: 'Twist ×{k} · deflection ×{b}',
    rigidOnly: 'Rigid loads only',
    measure: 'At {s} m from the root, effective incidence is {a}° and normal load is {f} N/m.',
    offline: 'The wing solver is unavailable. Try again later.',
    case: 'Study',
    static: 'Steady flight',
    pulse: 'Vertical gust',
    gust: 'Peak gust',
    duration: 'Gust duration',
    mass: 'Root mass per length',
    ei: 'Root EI',
    wall: 'Box wall',
    time: 'Time in seconds',
    peak: 'Peak moment',
    history: 'Root bending moment over two seconds',
    flow: 'Section flow',
    cpField: 'Pressure coefficient Cₚ',
    velocity: 'Speed · m/s',
    delta: 'Pressure Δp · Pa',
    internal: 'Along the span',
    sigma: 'Bending σ · MPa',
    tau: 'Torsion τ · MPa',
    moment: 'Bending moment · N·m',
    torque: 'Torque · N·m',
    shear: 'Shear force · N',
    flex: 'Deflection · m',
    gustMethod:
      'The gust follows a single 1 − cos pulse across the span. Six bending and six torsional modes respond about the static equilibrium. The quasi-steady flow map uses effective incidence. The normal load also includes apparent mass forces. The rigid curve is the pre-gust reference.',
    failed: 'Could not read the wing fields. Run the calculation again.',
    freq: 'Root bending moment · 0–2 s at ¼ speed. First dry modes · bending {b} Hz, torsion {t} Hz.',
    noDynamics:
      'The reduced model has a non-decaying mode. Only static results are shown. Try a lower speed.',
    excessive:
      'Deflection exceeds 10% of the span. The small-deflection approximation is unreliable here.',
    sample: 'Cₚ {cp} · Δp {dp} Pa · {v} m/s',
    hint: 'Point or tap in the flow to read local pressure and speed.',
    cut: 'At {x} m from the root · {v}',
    extreme: 'Largest magnitude · {v} at {x} m',
    box: 'Nominal stresses in a thin closed box (30% × 8% of local chord, wall {t} mm). Negative σ means compression on top. τ is due to torque alone. Wall thickness only affects stress recovery. EI and GJ are independent inputs.',
    motion: 'Gust {g} m/s · tip {h} mm · root {m} kN·m',
    play: 'Play',
    pause: 'Pause',
  },
  drone: {
    pass: 'Within 20 cm. Peak deviation {value} cm.',
    miss: 'Over 20 cm. Peak deviation {value} cm.',
    title: 'Quadrotor flight · Spoon Physics',
    link: 'Quadrotor flight mechanics',
    question: 'How far does a drone drop when it tilts?',
    lede: 'Start in a hover. Bank 25° to the right, then level out. Can you stay within 20 cm of the starting height?',
    figure:
      'Front view of the quadrotor. Cyan arrows follow the thrust of the rotor pairs. Weight is orange.',
    lift: 'Vertical thrust {value} N',
    weight: 'Weight {value} N',
    inspect: 'Mid-tilt',
    geometry:
      'The view tracks the drone. Each grid square spans 1 m. The drone is enlarged. Cyan thrust arrows tilt with the rotors. The orange weight arrow stays vertical.',
    tilt: 'Target bank angle',
    duration: 'Command duration',
    payload: 'Payload',
    gust: 'Downward force',
    none: 'None',
    strategy: 'Thrust control',
    fixed: 'Fixed thrust',
    cosine: 'Tilt compensation',
    hold: 'Altitude hold',
    loss: 'Maximum drop',
    required: 'Thrust for level flight',
    beyond:
      'The rotors can supply only 20 N. With this load the drone loses height beyond {angle}° even at full thrust.',
    clipped: 'The steady limit is {angle}°. The motor demand hits a limit during the manoeuvre.',
    available: 'At this load, 20 N can support a steady bank up to {angle}° in undisturbed flight.',
    enable: 'Try altitude hold',
    disable: 'Repeat at fixed thrust',
    base: 'Sideways flight',
    disturbance: 'Disturbance',
    heavy: 'Full load',
    csv: 'Download CSV',
    baseGuide:
      'The drone banks after half a second. Compare vertical thrust with weight. Has the descent stopped when the drone levels out?',
    gustGuide:
      'From 1 to 1.5 s an extra force pushes down. Compare tilt compensation with altitude hold.',
    heavyGuide:
      'Reduce payload or tilt. When can the rotors support the weight again? Watch the two rotor pairs.',
    seek: 'Select a point on any plot to pause.',
    track: 'Height change (m) · {name} (dashed)',
    force: 'Vertical thrust and total downward load, dashed (N)',
    roll: 'Bank angle and dashed command (°)',
    motors: 'Pair thrust (N) · left in blue, right in orange',
    compare: 'One manoeuvre, three strategies',
    error: 'Peak |Δh|',
    travel: 'Travel in 6 s',
    limit: 'Motor limit',
    yes: 'Yes',
    no: 'No',
    interpret:
      'The 20 cm challenge counts the largest deviation in either direction. The last column flags any motor command outside the available range, even briefly during roll.',
    margin:
      'Weight is {weight} N. At steady bank φ without disturbances, the thrust needed equals weight divided by cos φ, here {thrust} N. Four 5 N rotors allow vertical balance up to {angle}°.',
    controls:
      'Fixed thrust requests the weight. Tilt compensation corrects for the measured bank angle. Altitude hold also corrects height and vertical speed. All three prioritise roll when motors reach their limits. The optional downward force lasts half a second from 1 s.',
    limits:
      'Teaching model in a vertical plane. Empty mass 1 kg, centred payload, linear drag and a 45 ms motor time constant. Height is relative to the starting point. Ground contact, yaw, pitch and battery drain are excluded. Parameters are illustrative.',
    source: 'Reference equations · MIT, Underactuated Robotics',
  },

  flight: {
    title: 'Longitudinal flight · Spoon Physics',
    link: 'Longitudinal flight dynamics',
    question: 'What happens when you let go?',
    lede: 'Pull back briefly at 50 m/s. A few seconds later the nose looks steady. Why are altitude and speed still changing?',
    loading: 'Loading flight model…',
    failed: 'Flight model unavailable. Reload the page to try again.',
    figure:
      'Side view. The orange line shows pitch attitude and the cyan arrow shows the direction of flight.',
    play: 'Play',
    pause: 'Pause',
    release: 'At release',
    time: 'Time in seconds',
    rate: 'Playback rate',
    geometry:
      'The orange line follows the nose (θ). The cyan arrow follows the flight path (γ). Their difference is the change in angle of attack Δα.',
    command: 'Input',
    pull: 'Pull',
    push: 'Push',
    doublet: 'Pull then push',
    amplitude: 'Amplitude',
    duration: 'Time per pulse',
    damper: 'Pitch damper',
    off: 'Off',
    peak: 'Peak |q|',
    compare:
      'Without damping feedback, {value} °/s. For the same command the peak falls by {percent}%.',
    try: 'How much slower will the nose rotate with the damper on?',
    enable: 'Try with damper',
    disable: 'Repeat without damper',
    window: 'Observation window',
    shortView: 'Short period · 5 s',
    longView: 'Phugoid · 80 s',
    csv: 'Download CSV · 80 s',
    excursion: 'Peak |Δh|',
    doubletGuide:
      'Switch from a doublet to a single pull. Which manoeuvre changes altitude less? Which turns the nose faster?',
    shortGuide:
      'Watch pitch rate and angle of attack during the first few seconds. Switch to the phugoid to follow the same flight for 80 seconds.',
    longGuide:
      'Compare the altitude peaks with the speed minima. How long is it between successive climbs?',
    overlay:
      'The dashed line in the first two plots is the flight without the damper. Select a point to pause.',
    single: 'Select a point on a plot to pause.',
    q: 'Pitch rate q (°/s)',
    alpha: 'Angle of attack change Δα (°)',
    height: 'Altitude change Δh (m)',
    speed: 'Airspeed V (m/s)',
    input: 'Pilot input (dashed) and actual deflection (°)',
    split: 'Pitch θ (°) · short period in blue, phugoid in orange',
    modal: 'Two timescales in one flight',
    mode: 'Mode',
    short: 'Short period',
    long: 'Phugoid',
    period: 'Period',
    half: 'Half-life',
    meaning:
      'The period is the time for one cycle. Half-life is the time for the amplitude of each mode to halve after release. ζ is the damping ratio. The two components in the last plot add up to θ.',
    model: 'Model, conventions and reference',
    conventions:
      'Level flight at 50 m/s with unchanged power. Pilot input returns to zero at release. It represents equivalent tail deflection, positive trailing edge down. The doublet applies opposite inputs for equal times.',
    feedback:
      'The damper adds Kq to pilot input. K is in seconds and q is in degrees per second. This ideal feedback has no delay or saturation. It does not hold altitude.',
    limits:
      'Four-state small-disturbance model. Angles and height are changes from trim. The drawing is schematic. Results apply only near this equilibrium and are unsuitable for flight procedures.',
    source: 'Reference data and poles · Harry Smith, Aircraft Flight Mechanics',
  },

  flutter: {
    title: 'Flutter · Spoon Physics',
    link: 'Flutter of a flexible wing',
    question: 'When does the wing start to flutter?',
    lede: 'At 45 m/s, compare the original spring with one that is 20% stiffer. In which case do the oscillations die out?',
    loading: 'Loading the section model…',
    failed: 'Could not load the model. Reload the page to try again.',
    section: 'Wind from the left',
    figure:
      'Wing section moving vertically and rotating about the blue pivot. The orange diamond marks the centre of mass.',
    scale: 'Motion ×2',
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    time: 'Time in seconds',
    rate: 'Playback rate',
    limit:
      'Trace ends at the small-motion cutoff of 8° pitch or 75 mm plunge. The linear model cannot predict the final amplitude.',
    wind: 'Airspeed',
    below: 'Below',
    at: 'At onset',
    above: 'Above',
    stiffness: 'Torsional stiffness',
    damping: 'Structural damping',
    initial: 'Initial pitch',
    onset: 'Flutter speed',
    frequency: 'Mode frequency',
    growth: 'Growth rate',
    read: 'Follow the motion',
    pitch: 'Pitch (°) · time (s)',
    plunge: 'Plunge (mm) · time (s)',
    phase: 'Pitch rate (°/s) · pitch (°)',
    sweep: 'Growth (1/s) · airspeed (m/s)',
    modes: 'Frequency and damping of both modes',
    pair: 'Mode',
    freq: 'Frequency',
    ratio: 'Damping',
    modal:
      'The two oscillatory pairs are sorted by growth at this speed. Frequency is in Hz and growth in 1/s. The dashed line marks the first crossing of zero growth. The two real wake poles remain stable.',
    model: 'Model, assumptions and reference',
    explain:
      'The blue pivot moves down with positive h. Positive pitch raises the nose. The orange diamond is the centre of mass. Air loads couple the two motions. The wake responds with a delay, so the air can feed energy into the vibration.',
    conditions:
      'Chord 1 m, pivot at 40% of chord, mass centre at 45%. Uncoupled reference frequencies are 16 and 40 rad/s. Stiffness is relative to the reference torsional spring. The structural damping ratio applies to both uncoupled coordinates. Release from rest with zero wake states.',
    bounds:
      'Linear section in incompressible flow with the two-lag Jones approximation to Wagner’s function. Six seconds at 120 samples/s. The speed is specific to this teaching model. It excludes stall, structural limits and nonlinear saturation.',
    source: 'Compare with the Aeroelasticity.jl typical section',
    stable: 'Damped',
    neutral: 'Neutral',
    unstable: 'Flutter',
    stableNote:
      'The oscillations die out. In the phase plot the motion spirals towards the origin. Change the initial pitch and check whether the flutter speed moves.',
    neutralNote:
      'After the transient a periodic component persists. Its amplitude depends on the initial disturbance. This linear system has no attracting limit cycle.',
    unstableNote:
      'The least damped oscillation grows. Keep the same speed and increase torsional stiffness. Does the growth rate change sign?',
  },

  embed: {
    publish: 'Embed the heat sink',
    title: 'Interactive heat sink · Spoon Physics',
    intro:
      'Add an interactive figure to your article. Readers can change the fin count and open the lab with their chosen value.',
    options: 'Figure settings',
    initial: 'Initial fin count',
    language: 'Figure language',
    theme: 'Theme',
    auto: 'Automatic',
    light: 'Light',
    dark: 'Dark',
    curve: 'Show temperature graph',
    preview: 'Preview',
    limits:
      'The figure uses 20 precomputed simulations. Only the fin count varies. The base is 60 mm wide and the fins are 25 mm tall and 1.5 mm thick. Power is 30 W in still air at 25 °C. Other lab settings stay out of the figure.',
    html: 'HTML for your article',
    copy: 'Copy HTML',
    copied: 'Code copied.',
    manual: 'Copy the selected text.',
    direct: 'Open figure',
    paste:
      'Paste the code into an HTML block that accepts iframes. If your site blocks them, link to the figure instead. Trying the preview leaves the initial value unchanged.',
    loading: 'Loading the heat map…',
    unavailable: 'Heat map unavailable. Open the lab to continue.',
    open: 'Open lab',
    conditions: '2D model · 30 W · still air at 25 °C',
    peak: 'Peak temperature',
    scale: 'Local scale',
    axes: 'Peak temperature (°C) by fin count',
    curveLabel: 'Peak temperature by fin count. The lowest value is {temp} at {count} fins.',
  },

  desk: {
    classMode: 'Class mode',
    predictFirst: 'Make a prediction before revealing each result.',
    topics: 'Experiments',
    classHint: 'Ask for predictions. Each new trial hides the result again.',
    print: 'Print worksheet',
    share: 'Copy class link',
    copied: 'Link copied',
    reveal: 'Reveal result',
    note: 'Record measurement',
    noted: 'Measurement recorded',
    book: 'Lab notebook',
    download: 'Download CSV',
    remove: 'Remove',
    next: 'Change the input and record another measurement to see the plot.',
    local: 'Readings stay in this browser tab. Download the CSV to keep them.',
    guide: 'Teacher notes',
    plan: '15 minutes in pairs. Allow 2 minutes for individual predictions, 8 for trials and 5 for discussion. Swap the roles of operator and recorder halfway through.',
    sheet: 'Lab worksheet',
    group: 'Group ____________________________    Date __________________',
    before: '1. Write your prediction and explain why',
    during: '2. Measure',
    measure: 'Change only the first column. Add a trial of your own.',
    after: '3. Interpret',
    exit: 'Would you revise your prediction? Cite two measurements.',
    observation: 'Observations',
    unavailable: 'The preview could not load. The full experiments are linked below.',
    airfoil: {
      name: 'Wing',
      question: 'At zero degrees, is lift zero?',
      instruction: 'Move the slider to 0°. Then find the angle at which lift changes sign.',
      caption: 'NACA 2412 · air at 40 m/s · 1 m chord',
      input: 'Angle of attack',
      output: 'Lift per metre of wing',
      open: 'Open wind tunnel',
      guess: 'Sketch the profile and mark the direction of the force you expect at 0°.',
      discuss:
        'Which angles bracket zero lift? Check the pressure map. What changes above and below the wing?',
      key: 'At 0° the lift is about 253 N/m. The sign changes between −2.2° and −2.1° because the profile is cambered. This ideal model omits stall.',
    },
    truss: {
      name: 'Bridge',
      question: 'Does a taller bridge deflect less?',
      instruction:
        'Double the truss height. How far does the lowest point drop from its original position?',
      caption: '24 m · 4 kN/m plus self-weight · displacement ×15',
      input: 'Truss height',
      output: 'Peak elastic deflection',
      open: 'Edit the bridge',
      guess:
        'If the truss grows from 2 to 4 m, will the deflection halve? Estimate it in millimetres.',
      discuss:
        'Compare going from 2 to 3 m with going from 4 to 5 m. Does an extra metre always have the same effect?',
      key: 'From 2 to 4 m the elastic deflection drops from 23.51 to 8.18 mm. At least one bar exceeds the design limit in every case. Compare stiffness in the linear model, then examine buckling in the full experiment.',
      warning: 'Linear model. At least one bar exceeds its design limit.',
      map: 'Truss with blue tension members and orange compression members. Dashes mark the original shape.',
      tension: 'Tension',
      compression: 'Compression',
    },
    heatsink: {
      name: 'Heat sink',
      question: 'Do more fins always cool better?',
      instruction:
        'Find the lowest temperature. The base stays 60 mm wide. Watch how much room is left for air.',
      caption: '30 W · still air at 25 °C · local scale',
      input: 'Fin count',
      output: 'Peak temperature',
      open: 'Design the heat sink',
      guess:
        'Which sink will run coolest with 6, 10 or 16 fins? Sketch how you expect air to circulate.',
      discuss:
        'Locate the minimum using neighbouring trials. What do you lose as you add area? How might a fan change this?',
      key: 'The minimum here occurs at 10 fins, about 104.3 °C. At 16 fins it reaches 153.6 °C. Narrower channels restrict natural convection. This optimum depends on the setup.',
      map: 'Temperature across the aluminium section. The colour scale adjusts for each trial.',
    },
    sensor: {
      name: 'Sensor',
      question: 'Does doubling the gap halve the capacitance?',
      instruction:
        'Move the mirror away from the electrode. Compare the capacitance at 90 and 180 micrometres.',
      caption: 'Ring electrode at 1 V · schematic section',
      input: 'Mirror gap',
      output: 'Capacitance',
      open: 'Calibrate the sensor',
      guess: 'What would happen for two ideal parallel plates? Write the ratio you expect.',
      discuss:
        'Multiply capacitance by gap for each trial. Is the product constant? What happens at the electrode edges?',
      key: 'At 90 µm the result is 32.54 pF and at 180 µm it is 18.19 pF. Capacitance stays above half. The fringing field contributes to the charge.',
      map: 'Schematic cross-section of a ring electrode above a conducting mirror. The arrow shows the gap.',
      mirror: 'Mirror',
      electrode: 'Electrode',
    },
  },

  home: {
    title: 'Spoon Physics — interactive physics challenges',
    description:
      'Try a wind tunnel, build a bridge, cool a chip or calibrate a sensor. Four open-source physics challenges with computed fields and results you can compare.',
    howItWorks: 'How it works',
    experiments: 'Full experiments',
    field: 'Flow field',
    speed: 'Speed',
    pressure: 'Pressure',
    speedMap: 'Flow around a NACA 2412. Blue to yellow shows increasing speed, from 20 to 70 m/s.',
    pressureMap:
      'Flow around a NACA 2412. Blue to red shows increasing pressure coefficient, from −1.5 to 1.',
    airfoil: {
      domain: '01 / Aerodynamics',
      time: '5–8 min',
      question: 'How much tilt does a wing need?',
      mission: 'Hold up about 80 kg for every metre of wing.',
    },
    truss: {
      domain: '02 / Structures',
      time: '8–12 min',
      question: 'Which bar gives way first?',
      mission: '10 tonnes on the deck, 2.4 tonnes of steel at most.',
    },
    heatsink: {
      domain: '03 / Heat',
      time: '6–10 min',
      question: 'Do more fins always cool better?',
      mission: '30 W under 95 °C, on 170 g of aluminium.',
    },
    sensor: {
      domain: '04 / Metrology',
      time: '8–12 min',
      question: 'Can a capacitor tell you where a mirror is?',
      mission: 'Measure a gap over twenty microns with a linear response.',
    },
    /* The advanced lab stays separate from the four challenges. */
    solenoid: {
      name: 'Magnetic field in a 2D section',
    },

    disclaimerLabel: 'Note.',
    disclaimer:
      'These models are for exploring ideas and comparing designs. They are not professional engineering tools.',

    methodSummary: 'Method, code and data',
    methodBody:
      'The wing combines two panel solutions. The bridge, heat sink and sensor use a separate calculation for each slider position. The full experiments let you change other variables and check the results.',
    methodAirfoil: '<strong>Wing</strong> — a panel method on the surface of the section itself.',
    methodTruss: '<strong>Bridge</strong> — one bar element per bar, solved once.',
    methodHeatsink:
      '<strong>Heat sink</strong> — conduction through the metal, with convection and radiation at the surfaces.',
    methodSensor:
      '<strong>Gap sensor</strong> — electrostatics on a section through a body of revolution, solved at a series of gaps.',
    methodSolenoid: '<strong>Magnetostatics</strong> — the field in a two-dimensional section.',
    capabilityChecking: 'Checking what is installed on this server…',
    capabilityBoth: 'This server has both the fast computation and the finite-element one.',
    capabilityPreviewOnly:
      'This server only has the fast computation: no FEniCSx is installed. The challenges all still work, and the wing does not need it.',
    capabilityPaused: 'New computations are paused for maintenance.',
    capabilityUnreachable:
      'The server is unreachable at the moment; the challenges may not be available.',
    madeSummary: 'How it is made',
    madeBody:
      'The lab is an application built on <a href="https://github.com/mandaloriat/fenix-spoon">Fenix Spoon</a>, an open-source toolkit that puts a finite-element solver behind a web page. What you find here is the teaching experience built on top — the problems, the explanations, the design and the public deployment.',
    madeLicence:
      'The code for this lab is on <a href="https://github.com/mandaloriat/spoon-physics">GitHub</a> under the MIT licence. The finite-element computations are carried out by <a href="https://fenicsproject.org/">FEniCSx</a>, and the rest by <a href="https://numpy.org/">NumPy</a>.',
  },
  guide: {
    /* The heading of the whole block, for screen readers; the chapters carry the visible ones. */
    heading: 'Before you start',
    chapterOf: 'Chapter {n} of {total}',
    goToChapter: 'Chapter {n}: {title}',
    next: 'Next',
    back: 'Back',
    backWhy: 'This is the first chapter.',
    /* Deliberately the same wording on the skip control and on the last chapter's button: they
       do the same thing, and giving one of them a different name would suggest otherwise. */
    skip: 'Go to the simulator →',
    finish: 'Go to the simulator →',
    reopen: 'Read the explanation again',
    /* Why a preset cannot run at this instant. Never a missing button — ADR-017's rule. */
    presetBusy: 'A solve is already running. It will be ready in a moment.',
    presetNoSolver: 'This server has no solver for this exercise.',
    presetPaused: 'New simulations are suspended for maintenance.',
  },

  bench: {
    mission: 'The challenge',
    widgetsMissing:
      'The browser widgets have not been built. Run <code>./scripts/fetch-widgets.sh</code> and reload the page.',
    workspace: 'Test bench',
    visualisationTools: 'Visualisation tools',
    stageAria: 'Computed field. Drag to pan, plus and minus to zoom.',
    field: 'Field',
    fieldShown: 'Field shown',
    configure: 'Change the design',
    design: 'Your choices',
    reading: 'Reading',
    more: 'Shape, air and numerics',
    conditions: 'Conditions of the test',
    numericsHeading: 'Numerics',
    whatFollows: 'Derived values',
    advanced: 'More controls',
    advancedError:
      'These change the error, not the answer. How much they change it is what the checks panel measures.',
    solverLabel: 'Computation',
    checkingServer: 'Checking what this server can do…',
    run: 'Compute',
    cancel: 'Cancel',
    keep: 'Keep attempt',
    compare: 'Compare attempts',
    answer: 'How it went',
    everyQuantity: 'All results',
    trust: 'Is the result credible?',
    checks: 'Numerical checks and model limits',
    cost: 'Computation details',
    keptRuns: 'Your attempts',
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
    exportData: 'Export CSV / JSON',
    deleteAll: 'Delete all',
    compareChip: '+ compare',
    why: 'Why it happens',
    lesson: 'Model details',
    modelLimits: 'The model & its limits',
    checksRun: 'Checks on this run',
    lessonLead:
      'Formulae, boundary conditions, checks and export. None of it is needed to play: it is here for when you want to know how the answer was computed.',
    maintenance:
      'The lab is not accepting new simulations right now. You can still read the challenge, {alternative} and look at any attempts you have kept.',
  },
  airfoil: {
    /* The targets as a student reads them. §2.4: meaning first, the symbol in the tooltip. */
    goal: {
      lift: 'Lift: 800 N per metre, within 2 %',
      twist: 'Tendency to twist: under the limit',
    },
    /* The three headline results (§7.5) and the nudges after a failed attempt (§7.7). */
    headline: {
      lift: 'Lift',
      liftHint: 'Lift per metre of span, from the pressure integrated over the whole surface.',
      twist: 'Twist',
      twistHint: 'Pitching moment about the quarter chord, against the limit this challenge sets.',
    },
    hint: {
      lowLift: 'Lift is low. Change the angle first, and leave the profile where it is.',
      highLift: 'Lift is past the target. Reduce the angle and watch how the pressure changes.',
      moment: 'The lift is right, but the section twists too hard. Try a less cambered shape.',
      outside: 'The computation carried on, but at this angle a real flow might separate.',
    },
    /* Labels inside the guided path's diagrams. Here rather than in `figures.js` so the i18n
       checker can see them: a hardcoded English string inside an SVG is invisible to every test
       that only loads a page, and shipped once already.

       Kept short on purpose. These name the parts; which digit is which is the chapter's job,
       one paragraph away. The first draft spelled it out on the drawing too — "2 % camber —
       the first digit" — and the Italian, a third longer, ran straight out of the viewBox on a
       phone. A label that has to fit two languages inside a fixed box says one thing. */
    figures: {
      flowAria: 'A wing section with the air flowing around it',
      sliceAria: 'A slice taken through a wing, leaving a section',
      nacaAria: 'The parts a NACA four-digit number names',
      faster: 'faster · lower pressure',
      slower: 'slower · higher pressure',
      oneSlice: 'one slice',
      perMetre: 'and everything is per metre of span',
      chord: 'the chord',
      firstDigit: '2 % camber',
      secondDigit: '40 % back',
      lastTwo: '12 % thick',
      nose: 'nose',
      tail: 'tail',
    },
    title: 'Find the wing’s attitude — Spoon Physics',
    description:
      'A physics challenge: pick a wing section, set the angle, and carry the lift it has to without twisting too hard. Predict first, then compute and compare your attempts.',
    /* The mission strip: the whole brief in one line, and the way into the rest of it. */
    missionHeading: 'Make it lift 800 N per metre.',
    missionConstraint: 'within 2 % · |C_m,c/4| < 0.08',
    whyTarget: 'Why this target?',
    crumb: '/ 01 The wing',
    editorAria: 'Airfoil profile: draggable control points',
    profile: 'Profile',
    shapeHeading: 'Shape',
    shapeTool: 'Shape',
    editShape: 'Edit shape',
    doneEditing: 'Done editing',
    resetProfile: 'Reset profile',
    fitProfile: 'Fit profile',
    custom: 'Custom',
    customDragged: 'Custom (dragged)',
    studyHeading: 'Study',
    studyLead:
      'A single incidence, or a sweep. A sweep is the only way to get an aerodynamic centre, and it costs one solve rather than one per angle.',
    noDrag:
      'No drag and no lift-to-drag ratio: this model is inviscid, so both are zero and a ratio of zeroes is not a metric. The chordwise force that does come out of the pressure integration is in the verification panel, where it belongs — it is an error bar.',
    surfacePressure: 'Surface pressure',
    pressureCurve: 'Surface pressure curve',
    acrossSweep: 'Across the sweep',
    sweepNote:
      'The aerodynamic centre is the regression slope of the pitching moment against lift, subtracted from the quarter chord. Thin-airfoil theory says 0.25; thickness moves it slightly aft. The fit’s R² is shown because a straight line through a curve is not a point.',
    maintenanceAlternative: 'reshape the profile',
    noSolver: 'This server has no solver that can impose a Kutta condition.',
    noSolverHere:
      'This server has no solver that imposes a Kutta condition, so this exercise cannot be run here.',
    previewReady: 'Angle from the preview. Press Compute to check the lift and pitching moment.',
    previewCheck: 'Lift difference from the preview {delta} N/m.',
    ready: 'Pick a profile, make a prediction, then press Compute.',
    edited: 'Edited by hand, so the profile menu no longer describes this shape.',
    described: '{label} — camber {camber} %, at {position} % of chord, thickness {thickness} %.',
    readback:
      'The solver read: chord {chord} m, thickness {thickness} %, camber {camber} %, {panels} panels from {vertices} outline vertices.',
    notes: {
      'NACA 0009': 'symmetric, thin',
      'NACA 0012': 'symmetric — the reference section',
      'NACA 1408': 'barely cambered, thin',
      'NACA 1412': 'barely cambered',
      'NACA 2312': 'camber well forward',
      'NACA 2412': 'the classic light-aircraft section',
      'NACA 2415': 'the same mean line, thicker',
      'NACA 2512': 'camber well aft',
      'NACA 4412': 'strongly cambered',
      'NACA 4415': 'strongly cambered, thick',
    },
    shape: {
      camber: 'Camber',
      camberTitle: 'Maximum camber, as a fraction of chord. At 0 the profile is symmetric.',
      position: 'Camber position',
      positionTitle:
        'Where the maximum camber sits along the chord — the third four-digit parameter.',
      thickness: 'Thickness',
      thicknessTitle: 'Maximum thickness, as a fraction of chord.',
      chordUnit: '{value} % chord',
    },
    params: {
      alpha: 'Angle of attack',
      alphaTitle:
        'Direction of the free stream relative to the chord line. The stream tilts; the profile does not.',
      speed: 'Free-stream speed',
      speedTitle: 'Undisturbed speed far upstream, in m/s.',
      kutta: 'Kutta condition',
      kuttaTitle:
        'A model choice. Turn it off and the circulation, and therefore the lift, is zero at every incidence — which is what this page computed before it had one.',
      kuttaEnforced: 'enforced (lifting model)',
      kuttaNone: 'none (no circulation)',
      panels: 'Panels',
      panelsHint: 'Its only legitimate effect is on the verification residuals.',
      trailingEdge: 'Trailing edge',
      trailingEdgeHint: 'An open base makes the Kutta condition depend on how it is closed.',
      trailingEdgeClosed: 'closed',
      trailingEdgeAsDrawn: 'as drawn',
      resolution: 'Field resolution',
      resolutionHint: 'Affects the picture and no reported number.',
      convergence: 'Check convergence',
      convergenceHint: 'Also solve at twice the panels, and report how far the lift moved.',
      sweepFrom: 'Sweep from',
      sweepFromHint: 'Leave empty for a single incidence.',
      sweepTo: 'Sweep to',
      sweepToHint: 'End of the sweep.',
      sweepStep: 'Sweep step',
      sweepStepHint: 'Every extra angle costs one back-substitution, not one solve.',
    },
    metrics: {
      cl: 'Lift coefficient',
      clHint: 'From the circulation, via Kutta–Joukowski.',
      lift: 'Lift per metre of span',
      liftShort: 'Lift per metre',
      liftHint: 'The dimensional answer the target is set in.',
      moment: 'Pitching moment',
      momentHint: 'About the quarter chord, nose-up positive.',
      centre: 'Centre of pressure',
      centreHint: 'Not applicable when the normal force is too small to place it.',
      centreAbsent: 'not defined here',
      peak: 'Suction peak',
      peakHint: 'How hard this shape pulls. A real boundary layer may not survive a deep one.',
      peakStation: 'Peak position',
      circulation: 'Circulation',
      incidence: 'Incidence, as read',
      incidenceHint:
        'Derived from the outline’s own chord line, which is why it can differ slightly from the value requested.',
      aerodynamicCentre: 'Aerodynamic centre',
      aerodynamicCentreAbsent: 'needs a sweep',
      aerodynamicCentreHint: 'A property of several incidences, so one solve cannot produce it.',
    },
    checks: {
      liftTwoWays: 'Lift two ways',
      liftTwoWaysDescribe: 'Circulation against integrated pressure.',
      dalembert: 'd’Alembert residual',
      dalembertDescribe: 'The chordwise force, which must vanish. An error bar, not a drag.',
      convergence: 'Panel convergence',
      convergenceDescribe: 'Change in the lift coefficient when the panel count is doubled.',
    },
    fields: {
      cp: 'Pressure coefficient, C_p',
      cpHint:
        'Blue is suction, red compression, and C_p = 1 marks the stagnation point. With the Kutta condition imposed the suction over the upper surface no longer cancels — that is the lift. The thin white curves are contours of C_p, not streamlines: switch Streamlines on to see the flow itself, integrated from the velocity field.',
      speed: 'Speed',
      speedHint: 'Velocity magnitude. Bright is fast.',
    },
    overlays: {
      profile: 'Profile',
      chord: 'Chord & c/4',
      chordTitle: 'The chord line, and the quarter chord the moment is taken about',
      stream: 'Free stream',
      streamTitle: 'Direction and speed of the undisturbed flow',
      centre: 'Centre of pressure',
      centreWhy:
        'The normal force is too small to place a centre of pressure: it genuinely runs off to infinity here.',
      resultant: 'Resultant',
      resultantWhy: 'Drawn at the centre of pressure, which this run does not have.',
      resultantTitle: 'The aerodynamic force, acting at the centre of pressure',
      peak: 'Suction peak',
      ac: 'Aerodynamic centre',
      acWhy:
        'The aerodynamic centre is a property of several incidences. Run a sweep under Advanced.',
    },
    plots: {
      upper: 'upper surface',
      lower: 'lower surface',
      cpAxis: 'C_p',
      stationAxis: 'x / c',
      liftTrace: 'lift coefficient',
      momentTrace: 'pitching moment',
      alphaAxis: 'angle of attack, degrees',
      coefficientAxis: 'coefficient',
      liftSlope: 'Lift-curve slope',
      slopeMultiple: 'as a multiple of 2π',
      zeroLift: 'Zero-lift incidence',
      aerodynamicCentre: 'Aerodynamic centre',
      fit: 'Fit R²',
    },
    air: {
      atmosphere: 'Atmosphere',
      atmosphereTitle:
        'Altitude sets temperature, pressure, density, viscosity and the speed of sound together, because they are one decision and not five.',
      isa: 'ISA altitude',
      manual: 'Enter the air properties',
      altitude: 'Altitude',
      density: 'Density',
      viscosity: 'Viscosity',
      soundSpeed: 'Speed of sound',
      chord: 'Chord',
      temperature: 'Temperature',
      pressure: 'Pressure',
      dynamicPressure: 'Dynamic pressure',
      reynolds: 'Reynolds number',
      mach: 'Mach number',
    },
    columns: {
      profile: 'Profile',
      alpha: 'α °',
      panels: 'panels',
      consistency: 'consistency',
    },
  },

  /* -------------------------------------------------------------------- the magnetic circuit */

  solenoid: {
    /* The targets as a reader of this lab states them. */
    goal: {
      flux: 'Flux: at least 4.5 mWb per metre',
      drive: 'Drive: 3600 ampere-turns at most',
      leakage: 'Flux missing the core: under 1 %',
    },
    /* The three headline results (§7.5) and the nudges after a failed attempt (§7.7). */
    headline: {
      flux: 'Flux through the core',
      drive: 'Ampere-turns',
      driveHint: 'The drive the winding provides, against the budget this lab sets.',
      leakage: 'Flux missing the core',
      leakageHint: 'The share of the flux that closes through the air instead of the iron.',
    },
    hint: {
      lowFlux:
        'The flux is short and there is drive to spare. Look at the path the field has to take through air.',
      spent:
        'The ampere-turn budget is spent. More drive is no longer the cheap move — look at the geometry.',
      overDrive: 'The flux is there, but it costs more drive than the budget allows.',
      leakage:
        'Too much of the flux is closing through the air beside the core rather than through it.',
      outside: 'This configuration is outside the limits the model declares.',
    },
    title: 'Magnetic field in a 2D section — Spoon Physics',
    description:
      'An advanced lab: carry a required flux through an iron core on an ampere-turn budget, and watch how much of it leaks into the air. Written for readers who already know flux and magnetic circuits.',
    eyebrow: 'Advanced lab · flux, leakage and the iron path',
    heading: 'Magnetic field in a 2D section',
    schematicTitle: 'Solenoid cross-section: iron core between two windings',
    legendCore: 'iron core',
    legendWinding: 'winding',
    legendAir: 'air',
    resetGeometry: 'Reset geometry',
    fitMagnet: 'Fit magnet',
    advancedNote: 'numerics',
    noStudy:
      'There is no study group here, because no metric this exercise reports needs more than one solve. The gap force would — and it is not reported, for a reason that has nothing to do with studies: this cross-section is symmetric, so its net force is exactly zero.',
    noPeak:
      'No peak flux density: the core’s corners are singularities of the exact solution, so a pointwise maximum climbs with every refinement instead of converging. Everything above is an integral — a flux, a section average, an energy — which a singularity carries no weight in. No gap force either: a symmetric bar core feels exactly zero.',
    midPlane: 'Along the core’s mid-plane',
    maintenanceAlternative: 'change the cross-section',
    noSolver: 'This server has no solver that reports magnetic metrics.',
    noSolverHere:
      'This server has no solver that reports magnetic metrics, so this exercise cannot be run here.',
    ready: 'Press Compute to solve the cross-section as it stands.',
    described:
      'Core {core} mm across in a {bore} mm bore, {winding} mm of winding, {length} mm long. μᵣ = {permeability}, and {turns} ampere-turns per side. Solved in a {window} mm window, which is too large to draw here.',
    shapeLabel: '{core}×{length} core, {winding} mm winding at {gap} mm',
    design: {
      coreHalfWidth: 'Core half-width',
      coreHalfWidthTitle:
        'Half the thickness of the iron bar down the middle. It sets the area the flux has to fit through, so it moves the flux density more than the flux.',
      gap: 'Air gap',
      gapTitle:
        'Clearance between the core and the winding — the space insulation and formers take. It is what leakage is bought with: a tight gap keeps the copper’s field in the iron.',
      winding: 'Winding thickness',
      windingTitle: 'How far the copper extends outward. Thicker winding, more ampere-turns.',
      halfHeight: 'Half-height',
      halfHeightTitle:
        'Half the length of the core and the coil, along the axis. It buys ampere-turns and shortens the return path relative to the magnet, which is usually the most effective thing on this page.',
      permeability: 'Core permeability μᵣ',
      permeabilityTitle:
        'How much more easily the core carries flux than air. 1 means no core; iron is 10³–10⁴. Past about 1000 it stops helping, because the flux still has to return through air.',
      currentDensity: 'Current density',
      currentDensityTitle:
        'Current per unit area of copper. Around 5 A/mm² is a conventionally cooled winding. The model is linear, so this scales every field exactly.',
    },
    params: {
      cells: 'Cells across the magnet',
      cellsHint:
        'Across the regions, not the window — so widening the window does not coarsen the iron.',
      convergence: 'Check convergence',
      convergenceHint:
        'Also solve at twice the resolution, and report how far the flux density moved.',
      growth: 'Far-field growth',
      growthHint: 'How fast cells grow out in the air. 1.0 is a uniform grid, and a costly one.',
      iterations: 'Iteration ceiling',
      iterationsHint:
        'A four-decade permeability contrast needs the room. Raise it if a solve stops short.',
      resolution: 'Field resolution',
      resolutionHint: 'Affects the picture and no reported number.',
      output: 'Result kind',
      outputHint: 'The mesh shows the interface-fitted cells; the grid is a resampling of them.',
      outputGrid: 'regular grid',
      outputMesh: 'the solver’s own cells',
    },
    metrics: {
      flux: 'Core flux',
      fluxHint:
        'Per metre of depth, across the core’s mid-plane. Negative because it crosses downward — the sign is the winding sense, and the mission is set on the magnitude.',
      fluxAbsHint:
        'The magnitude, which is what the mission is set on. The signed value is in the table.',
      meanDensity: 'Mean flux density',
      meanDensityHint: 'The core flux divided by the core’s width, at the mid-plane.',
      busiest: 'Busiest section',
      busiestHint:
        'The same quantity at every height along the core, maximised. This is what saturates, and it is a section average rather than a peak on purpose.',
      leakage: 'Leakage',
      leakageHint:
        'The share of the flux crossing the mid-plane that misses the iron, measured against the whole bundle.',
      ampereTurns: 'Ampere-turns',
      ampereTurnsHint:
        'Through one side of the winding. Exact — a property of the geometry, needing no solve.',
      energy: 'Stored energy',
      energyHint:
        'Inside the modelled window, per metre of depth. Bounded by the window rather than by space.',
      permeance: 'Permeance',
      permeanceHint:
        'The magnetic circuit’s own figure of merit. Multiply by turns squared and by the real depth for an inductance.',
      bundle: 'Whole flux bundle',
      bundleHint:
        'Everything crossing the mid-plane in one direction, core and air together. The leakage is measured against this.',
      netCurrent: 'Net current',
      netCurrentHint:
        'Zero for a coil. Anything else is a wire, whose far field the modelled window cannot hold.',
      noCore: 'no core in this geometry',
    },
    checks: {
      energy: 'Energy two ways',
      energyDescribe:
        'Energy from the field against energy from the sources. Equal for a linear medium.',
      flux: 'Core flux two ways',
      fluxDescribe:
        'The drop in A_z across the core against the integral of B along the same line.',
      ampere: 'Ampère’s law',
      ampereDescribe: 'H·dl round a contour in the air against the current it encloses.',
      mesh: 'Mesh convergence',
      meshDescribe: 'Change in the mean flux density when the resolution is doubled.',
      linear: 'Linear solve',
      linearDescribe: 'How far the conjugate-gradient solve got, against what it was asked for.',
    },
    fields: {
      b: 'Flux density, |B|',
      bHint:
        'Flux density, in tesla — what a Hall probe or a Gauss meter measures. Bright is where the flux is concentrated. Switch to A to see the field lines it runs along, or turn on Streamlines: this solver publishes B as a vector, so they are integrated rather than drawn.',
      a: 'Vector potential, A_z (field lines)',
      aHint:
        'Vector potential A_z, the quantity actually solved for. Its contour lines are the magnetic field lines: closely spaced lines mean strong B, and the flux between any two of them is the same everywhere along their length. Every flux this page reports is a difference of this field between two points.',
      h: 'Field strength, H',
      hHint:
        'Field strength, H = |B| / (μ₀ μᵣ), derived here rather than solved. Compare it with |B| inside the core: B is large there and H is small, which is what a high permeability means.',
      mu: 'Material map, μᵣ',
      muHint:
        'Not a result but a check: where the solver placed the iron. Every material boundary is a cell face rather than a staircase, which is what makes the core exactly as wide as drawn.',
    },
    overlays: {
      regions: 'Core & windings',
      axis: 'Axis',
      plane: 'Flux surface',
      planeWhy: 'This geometry has no core, so there is no surface to measure across.',
      planeTitle: 'The core’s mid-plane: the surface the core flux is measured across',
      bundle: 'Flux bundle',
      bundleWhy: 'This run reports no bundle, so the leakage is not defined.',
      bundleTitle:
        'Where B_y changes sign — the ends of the bundle the leakage is measured against',
      contour: 'Ampère contour',
      contourTitle: 'The closed path H·dl is integrated around, and the winding it encloses',
    },
    derived: {
      ampereTurns: 'Ampere-turns per side',
      coreWidth: 'Core width',
      copper: 'Copper section',
      window: 'Modelled window',
      windowValue: '{size} mm square, {ratio}× the magnet',
      permeability: 'Core permeability',
    },
    plots: {
      xAxis: 'x, mm',
      fluxAxis: 'B_y, T',
      potentialAxis: 'A_z, Wb/m',
      core: 'core',
      bundle: 'bundle',
      leakageShare: 'Leakage is one minus their ratio — {value} % on this run.',
      noBundle:
        'No flux crosses this plane in either direction on this run, so there is no bundle for the core flux to be a share of, and no leakage is reported.',
      note: 'The inner pair of marks is the core, the outer pair is where B_y changes sign. The drop in A_z across the inner pair is the core flux; across the outer pair, the whole bundle. {share} The outer marks sit where B_y crosses zero, which is what makes that surface — and therefore the leakage — insensitive to exactly where it is placed. Shown out to ±{limit} mm; the solve runs to ±{window} mm, where A_z reaches the zero the boundary condition imposes.',
      noCoreNote:
        'Nothing in this geometry is magnetic, so there is no core flux to mark and no leakage to measure. The curves are still the field along the same line.',
    },
    columns: {
      section: 'Cross-section',
      leakage: 'leakage',
      cells: 'cells/magnet',
      energy: 'energy check',
    },
  },

  /* ---------------------------------------------------------------------------- the bridge */

  truss: {
    /* The targets as a student reads them. §2.4: meaning first, the symbol in the tooltip. */
    goal: {
      capacity: 'No bar over 100 % of its capacity',
      steel: 'Steel: 2400 kg at most',
      sag: 'Sag: 30 mm at most',
    },
    /* The three headline results (§7.5) and the nudges after a failed attempt (§7.7). */
    headline: {
      worst: 'Bar closest to failure',
      worstHint: 'The most worked bar, as a share of what that bar can carry.',
      steel: 'Steel used',
      steelHint: 'Total mass of the lattice, self-weight included.',
      sag: 'Largest sag',
      sagHint: 'Also called deflection: the largest downward movement of any joint.',
    },
    hint: {
      compression:
        'The first bar to go is long and in compression. Shortening it can beat making the whole bridge heavier.',
      tension:
        'This bar is past its capacity in tension. Thicken the section, or send the load another way.',
      mass: 'The bridge holds, but it uses {excess} kg of steel over budget. Look for bars doing very little.',
      sag: 'It does not fail, but it sags too far. A taller lattice can lower the forces in the chords.',
      outside:
        'Either the lattice can move without stretching a bar, or it has left the small-displacement range.',
    },
    title: 'Build a bridge that holds — Spoon Physics',
    description:
      'A physics challenge: draw a 24-metre bridge, carry the traffic on a steel budget, and find out which bar gives way first. Predict it before you compute.',
    eyebrow: 'Geometry, compression and how much steel it takes',
    heading: 'Build a bridge that holds',
    buildTools: 'Build tools',
    stageAria: 'The lattice and what it carries. Drag to pan, plus and minus to zoom.',
    builderAria: 'Bridge builder. Add joints and bars, place supports and loads.',
    designLead:
      'Press <strong>Build</strong> above the site to lay out the lattice: add joints, join them with bars, and put supports where the ground can take a reaction.',
    startFrom: 'Start from',
    startingLattice: 'Starting lattice',
    undo: 'Undo',
    resetLattice: 'Reset lattice',
    advancedNote: 'presentation',
    advancedLead:
      'There is no mesh size here, no tolerance and no iteration count, so there is no convergence study either. A pin-jointed lattice <em>is</em> its own discretisation: one element per bar, solved once. The only setting left is how wide the bars are drawn.',
    noBending:
      'No bending moment and no joint stress: every joint here is a frictionless pin, so a bar carries force along itself and nothing else. A real gusset carries some moment, which stiffens the truss and puts bending into the chords — a different model, and not this one.',
    memberByMember: 'Member by member',
    fitBridge: 'Fit the bridge',
    build: 'Build',
    buildTitle: 'Lay out the lattice: joints, bars, supports and loads',
    maintenanceAlternative: 'build a lattice',
    noSolver: 'This server has no solver that answers a truss.',
    noSolverHere:
      'This server has no solver that answers a truss, so this exercise cannot be run here.',
    ready: 'Press Compute to solve the lattice as it stands.',
    presets: {
      'warren-8': 'Warren, 8 panels, 3 m deep',
      'warren-10': 'Warren, 10 panels, 3 m deep',
      'warren-6-deep': 'Warren, 6 panels, 4.5 m deep',
      'pratt-8': 'Pratt, 8 panels, 3 m deep',
      deck: 'The deck alone (it folds)',
      empty: 'Nothing — start from bare ground',
    },
    loads: {
      deck: 'Traffic on the deck',
      deckTitle:
        'A load per unit length along the carriageway, carried by every bar with both ends at deck level and lumped half to each end. This is the mission’s load; the targets are set against it.',
      point: 'A dropped load',
      pointTitle:
        'How heavy each load you place with the Load tool is. Placed at a joint, it becomes a vertical force on a boundary naming that joint alone.',
      wind: 'Side load on the trusswork',
      windTitle:
        'A horizontal total, shared equally between every joint above the deck. It has to reach the abutments through the lattice, which is a different journey from the vertical one.',
    },
    params: {
      area: 'Bar section',
      areaHint:
        'Every bar, in m². The buckling load goes with its square, so this is the strongest lever on the page — and the most expensive.',
      selfWeight: 'Carry its own weight',
      selfWeightHint:
        'Each bar’s weight, half at each end. Leaving it out flatters exactly the designs that add material.',
      safety: 'Safety factor',
      safetyHint:
        'Capacity is divided by this before a utilisation is taken. 1.0 reports the bare failure ratio.',
      yield: 'Yield strength',
      yieldHint:
        '250 MPa is ordinary structural steel. It sets the tension capacity; compression is usually decided by buckling instead.',
      modulus: 'Elastic modulus',
      modulusHint:
        '210 GPa for steel. It sets the deflection and the buckling load, and not a single member force in a determinate truss.',
      density: 'Density',
      densityHint: '7850 kg/m³ for steel. It decides the mass, which is what the budget is set on.',
      barWidth: 'Drawn bar width',
      barWidthHint:
        'How wide the bars are drawn, in metres. Zero derives one from the site. A real 2600 mm² bar is 58 mm across, which on a 24 m span is invisible.',
    },
    metrics: {
      worst: 'Worst member',
      worstHint:
        'Force over capacity for the busiest bar: yield in tension, the lesser of yield and Euler buckling in compression, both divided by the safety factor. One is the edge.',
      spanRatio: 'Deflection over span',
      spanRatioHint:
        'The largest joint movement divided by the distance between the supports — the form a serviceability limit is written in.',
      deflection: 'Largest deflection',
      deflectionShort: 'Deflection',
      deflectionHint:
        'The furthest any joint moves. Where it moves is drawn on the field by the Deflected shape layer.',
      deflectionAbsent: 'it does not move',
      mass: 'Steel used',
      massHint:
        'Density times area times length, summed over every bar. The budget the mission is set against.',
      carried: 'Carried per kilogram',
      carriedShort: 'Carried per kg',
      carriedHint:
        'The imposed load divided by the mass of steel. Self-weight is not in the numerator: a bridge is not paid to carry itself.',
      buckling: 'Buckling margin',
      bucklingHint:
        'Euler’s critical load over the force carried, for the worst member in compression. Below one it has gone. Absent when nothing is in compression.',
      bucklingAbsent: 'nothing is in compression',
      compression: 'Largest compression',
      compressionHint:
        'As a positive number. Read it beside the buckling margin rather than beside the tension.',
      tension: 'Largest tension',
      tensionHint:
        'The largest pull in any bar. Tension is the cheap direction: it does not buckle.',
      stress: 'Peak axial stress',
      stressHint:
        'The largest stress magnitude anywhere, tension or compression. Compare it with the yield strength.',
      reaction: 'Largest reaction',
      reactionHint:
        'What the busiest abutment has to be built for. The bridge is only as good as the ground under it.',
    },
    checks: {
      joints: 'The method of joints',
      jointsDescribe:
        'At every free joint, the bar forces and the applied load must sum to zero. Computed from the member forces and the geometry alone — it never touches the stiffness matrix.',
      force: 'Force balance',
      forceDescribe: 'Everything applied plus everything the supports pushed back with is zero.',
      moment: 'Moment balance',
      momentDescribe:
        'The same about the origin — which catches a reaction of the right size in the wrong place, where the force balance cannot.',
      energy: 'Energy two ways',
      energyDescribe:
        'Strain energy summed over the bars against the work done by the load at the joints. Equal for a linear structure, by two routes that share no arithmetic.',
      linear: 'The linear solve',
      linearDescribe: 'How far the direct solve of K u = f actually got.',
    },
    fields: {
      utilisation: 'Utilisation, η',
      utilisationHint:
        'Force over capacity, bar by bar. Anything reaching 1 has run out — in compression that is usually Euler buckling rather than yield, which is why a long diagonal lights up long before a short one carrying the same force.',
      force: 'Axial force, N',
      forceHint:
        'Positive is tension, negative is compression. Follow the sign along the chords: in a simply supported truss the bottom is pulled and the top is pushed, and the diagonals alternate as they carry the shear out to the supports.',
      stress: 'Axial stress, MPa',
      stressHint:
        'The same forces divided by the section, in megapascals, so they can be compared with the yield strength directly. Note how rarely it is the number that decides anything: compression members are lost to buckling at a fraction of yield.',
    },
    tools: {
      move: 'Move',
      moveHint: 'Drag a joint. Everything attached follows it.',
      joint: 'Joint',
      jointHint: 'Click anywhere to add a joint.',
      bar: 'Bar',
      barHint: 'Click one joint, then another, to join them with a bar.',
      support: 'Support',
      supportHint:
        'Click a joint to cycle it: pin, roller, free. A pin holds both ways; a roller only holds it up.',
      load: 'Load',
      loadHint: 'Click a joint to drop the load on it, or to take it off again.',
      erase: 'Erase',
      eraseHint: 'Click a joint or a bar to remove it.',
      pressBuild: 'Press Build to lay out the lattice.',
      outsideBuild:
        'The lattice is shown over the field in Build mode, where the pointer belongs to the builder rather than to the view.',
    },
    overlays: {
      lattice: 'The lattice',
      deformed: 'Deflected shape',
      deformedScaled: 'Deflected shape ×{factor}',
      deformedTitle: 'Where every joint went, magnified until the largest movement can be seen',
      worst: 'Worst member',
      worstTitle: 'The bar the mission is decided by',
      loads: 'Loads & supports',
    },
    site: {
      keepClear: 'keep clear',
      ground: 'ground',
    },
    readiness: {
      nothingBuilt: 'Nothing is built yet. Add some bars.',
      nothingHolds: 'Nothing holds it up. Put a support on a joint the bars reach.',
      noDeck:
        'The traffic load runs along the deck, and no bar has both ends on it. Build the carriageway, or set the deck load to zero.',
      strayLoad: 'A load sits on joint {index}, which no bar reaches, so it has nowhere to go.',
      noLoad: 'Nothing is loading it. Add a deck load, or drop a load on a joint.',
    },
    lattice: {
      counts: '{joints} joints, {bars} bars.',
      supports: '{pinned} pinned, {rollers} on rollers.',
      dropped: '{count} joint load(s) placed.',
      stray: '{count} joint(s) reached by no bar — they are left out of the solve.',
    },
    derived: {
      totalLength: 'Total bar length',
      longest: 'Longest bar',
      steel: 'Steel, before the solve',
      imposed: 'Vertical load imposed',
      euler: 'Euler load of the longest bar',
    },
    boundaries: {
      deck: 'The carriageway: every joint at deck level, and the bars between them.',
      support: 'The ground under joint {index}.',
      load: 'Joint {index}, where a load has been placed.',
      aboveDeck: 'Everything the wind can reach: every joint above the carriageway.',
    },
    members: {
      bar: 'bar',
      force: 'force kN',
      length: 'length m',
      utilisation: 'utilisation',
      limitedBy: 'limited by',
      yield: 'yield',
      buckling: 'buckling',
      ladderTrace: 'η',
      ladderX: 'members, worst first',
      ladderY: 'utilisation η',
      capacity: 'capacity',
      note: 'The eight busiest bars. Bar {index} is the one the mission is decided by, and it is marked on the field by the Worst member layer. A bar limited by buckling is one whose Euler load is below its squash load — shortening it helps by the square of the length, where thickening it helps by the square of the area.',
    },
    shapeLabel: '{bars} bars, {depth} m deep',
    loadedRun: 'Loaded attempt {label}. Press Compute to run it again.',
    columns: {
      lattice: 'Lattice',
      mass: 'mass kg',
      area: 'A m²',
      deck: 'deck kN/m',
      joint: 'joint check',
    },
  },
  heatsink: {
    /* The targets as a student reads them. §2.4: meaning first, the symbol in the tooltip. */
    goal: {
      temperature: 'Temperature: 95 °C at most',
      aluminium: 'Aluminium: 170 g at most',
    },
    /* The three headline results (§7.5) and the nudges after a failed attempt (§7.7). */
    headline: {
      temperature: 'Peak temperature',
      temperatureHint:
        'The hottest point in the metal — the number a device rating is read against.',
      aluminium: 'Aluminium used',
      aluminiumHint: 'Mass of the whole extrusion over its stated length.',
      channel: 'Gap between fins',
      channelNote: 'Not a target. Narrow channels make it harder for the air to rise.',
      channelHint:
        'Clear width of one channel, which is what the convection correlation is evaluated on.',
    },
    hint: {
      choked:
        'You added surface, but the gap for the air is down to {channel} mm. Try taking a few fins away.',
      room: 'You still have {margin} g to spend. Try changing one fin dimension only.',
      hot: 'It runs too hot and there is no mass left. Something other than more metal has to change.',
      heavy:
        'The temperature is fine, but you are {excess} g over budget. Look for fins adding mass faster than they remove heat.',
      outside: 'The geometry is outside the range the convection correlation was fitted over.',
    },
    title: 'How many fins do you actually need? — Spoon Physics',
    description:
      'A physics challenge: keep a 30 W device cool on a mass budget, and find the fin count where adding more starts making it worse. Predict where the optimum sits before you compute it.',
    eyebrow: 'Surface, the gap the air moves through, and mass',
    heading: 'How many fins do you actually need?',
    planeLabel: 'Cut',
    planeAria: 'Cutting plane through the solid',
    planePosition: 'Where',
    planePositionTitle: 'Where along the normal the plane sits.',
    plane: {
      z: 'Across it — the cross-section',
      y: 'Through the base — where the spreading is',
      x: 'Along a fin',
    },
    planeNote: {
      z: 'A cross-section at {position} mm along the length. This is the picture the section solver draws, and away from the device it is not the same one.',
      y: 'A cut through the metal at {position} mm above the base. The gradient along the length is the spreading resistance, seen directly.',
      x: 'A cut at {position} mm across the base, looking along the extrusion.',
    },
    modelHeading: 'Section or solid',
    modelLead:
      'The cross-section is exact for an extrusion and assumes the device heats it evenly along its whole length. Solve the body instead and the device can be shorter than the sink — which costs a spreading resistance, and gains two cut ends.',
    modelPick: 'What is solved',
    model: {
      section: 'The cross-section',
      solid: 'The whole body',
      attemptSection:
        'Read on the cross-section, which takes the device to warm the base evenly along the whole length.',
      attemptSolid:
        'Read on the whole body. The cross-section would have put the resistance at {extruded} K/W against {solid} — the same sink, one assumption fewer.',
      attemptSolidAlone: 'Read on the whole body, with no cross-section run to set it against.',
      sectionNote:
        'The device is taken to heat the base evenly along the whole length. Exact for the conduction, and the assumption a real device breaks.',
      solidNote:
        'The device covers {covered}% of the length. The rest of the base has to reach its fins sideways, and the two cut ends are surface the section never had.',
    },
    schematicTitle: 'Heat sink cross-section: a finned base with the device footprint underneath',
    legendMetal: 'aluminium',
    legendAir: 'air',
    legendFootprint: 'device footprint',
    resetGeometry: 'Reset geometry',
    advancedNote: 'numerics, and two model switches',
    switchesNote:
      'The last two are different: they change the model rather than the error. Turning radiation off, or pinning the convection coefficient, is how you see what the simpler model would have told you — and every run that uses one says so.',
    twoPaths:
      'The radiative fraction and the view factor to the room are reported together on purpose. The first is how much radiation is worth here; the second is why. Pack the fins and watch both fall — the fins added to help convection have hidden the metal from the room.',
    sweepHeading: 'Where the fins stop helping',
    sweepLead:
      'The same sink at every fin count, everything else held. Resistance falls while added surface wins, flattens, and climbs once the channels are too narrow for the air and the fins have started shading each other from the room.',
    runSweep: 'Sweep the fin count',
    sweepIdle: 'Nothing swept yet. One solve cannot show a turning point.',
    sweepNote:
      'Best at {best} fins — {value} K/W, against {worst} K/W at the crowded end. Both heat paths weaken as the channel narrows, and the curve turns where their loss overtakes the area gained.',
    sweepEdge:
      'The minimum sits at the edge of the range swept, so the turning point is outside it. Change the fin height or thickness and sweep again.',
    shapeNote: 'Channel {channel} mm · about {mass} g of aluminium.',
    shapeOverlap:
      '{count} fins of this thickness do not fit across the 60 mm base — they would overlap. Thin the fins or use fewer.',
    ready: 'Ready. Press Compute.',
    noSolver: 'No heat-sink solver is available on this server.',
    noSolverHere: 'This server has no heat-sink solver, so nothing can be run here.',
    maintenanceAlternative: 'the specification, which carries the model and every check in full',
    design: {
      finCount: 'Fins',
      finCountTitle:
        'How many fins across the base. The one control with a best value rather than a direction.',
      finHeight: 'Fin height',
      finHeightTitle:
        'Taller fins add surface, and lose efficiency as the metal struggles to keep the tip as warm as the root.',
      finThickness: 'Fin thickness',
      finThicknessTitle:
        'Thicker fins conduct better and are heavier, and they eat the channel the air has to pass through.',
      baseThickness: 'Base thickness',
      baseThicknessTitle:
        'Spreads the device heat sideways before it reaches the fins. Cheap in resistance, expensive in mass.',
      power: 'Device power',
      powerTitle: 'What the device dissipates, spread evenly along the extrusion.',
      ambient: 'Ambient',
      ambientTitle: 'Air temperature, and the temperature of the room the sink radiates to.',
      footprint: 'Device footprint',
      footprintTitle:
        'Contact width on the underside of the base. A smaller device concentrates the flux.',
      finish: 'Surface finish',
      finishHint:
        'Sets the emissivity. Sixteen-fold from mill to black anodised, for no metal at all — but worth much less on a tightly finned sink, where the fins have hidden the surface from the room.',
      cooling: 'Cooling',
      coolingHint:
        'Still air, or a fan along the extrusion. The best fin count is not the same one.',
      velocity: 'Air speed',
      velocityTitle: 'Face velocity along the channels.',
      depth: 'Extrusion length',
      depthTitle:
        'How long a piece of the extrusion this is. It has always been part of the answer — every watt and every gram is per unit depth multiplied by it — and where it travels depends on what is being solved.',
      footprintDepth: 'Device length',
      footprintDepthTitle:
        'How much of that length the device actually touches. The section solver has nowhere to put this number; the solid one is built around it.',
      flush: 'Mounted flush',
      flushHint:
        'With the underside blocked by the mounting, it loses nothing. Unticked, the base cools from below as well.',
    },
    finish: {
      mill: 'Mill finish (ε ≈ 0.05)',
      clear_anodised: 'Clear anodised (ε ≈ 0.6)',
      black_anodised: 'Black anodised (ε ≈ 0.8)',
    },
    cooling: {
      natural: 'Natural convection',
      forced: 'Forced — a fan',
    },
    derived: {
      channel: 'Channel between fins',
      area: 'Exposed surface',
      mass: 'Aluminium',
      flux: 'Flux under the device',
    },
    params: {
      cellSize: 'Mesh cell',
      radiation: 'Radiation on',
      hOverride: 'Pin the coefficient',
    },
    metrics: {
      tMax: 'Peak temperature',
      tRise: 'Rise above ambient',
      resistance: 'Thermal resistance',
      mass: 'Mass',
      score: 'Resistance × mass',
      efficiency: 'Fin efficiency',
      radiative: 'Radiative share',
      viewFactor: 'View factor to room',
      h: 'Convection coefficient',
      flux: 'Peak conductive flux',
      extruded: 'Resistance, extruded model',
      spreading: 'Spreading resistance',
      endGain: 'What the two ends give back',
      endLoss: 'Heat out through the ends',
      needsSolid: 'needs the whole body',
    },
    checks: {
      energy: 'Energy balance',
      energyTitle:
        'What the device put in, against convection plus radiation out over the whole exposed boundary. Radiation lost into a badly formed enclosure would leave through this number too.',
    },
    fields: {
      temperature: 'Temperature',
      temperatureHint:
        'The metal only. The air was never solved, and is masked out rather than drawn at some sentinel value.',
      flux: 'Conductive flux',
      fluxHint:
        'k|grad T| inside the metal — where it crowds is where the metal is working, which is where a fin is worth thickening.',
    },
    fitProfile: 'Fit profile',
    columns: {
      profile: 'profile',
      mass: 'mass kg',
      radiative: 'rad. share',
      energy: 'energy',
      depthCorrection: '3-D correction',
    },
    shapeLabel: '{fins} fins · {height} mm tall · {thickness} mm thick · {base} mm base',
    plots: {
      finCount: 'fins',
      resistance: 'R_θ (K/W)',
      radiative: 'radiative share',
      best: 'best',
    },
  },
  sensor: {
    title: 'Capacitive gap sensor — Spoon Physics',
    description:
      'A capacitive displacement sensor as a design exercise: calibrate an annular electrode over a 90 µm gap, trade sensitivity against linear stroke, and see what a tenth of a degree of tilt reports as motion. Checked against a measurement published in 2015.',
    missionHeading: 'Calibrate the gap sensor.',
    missionConstraint: '|dC/dz| > 0.30 nF/mm · linear over ±10 µm · fringe < 0.25',
    whyTarget: 'Why this target?',
    /* The button says what the press does, and one press is a sweep rather than a solve. */
    run: 'Calibrate',
    reset: 'Reset sensor',
    ready: 'Ready. Press Calibrate: one press sweeps the gap and fits the curve, a few seconds.',
    readingHint: 'Read off the fitted curve, on every attempt.',
    more: 'Electrode, duty and numerics',
    electrodeHeading: 'The electrode',
    dutyHeading: 'What it is asked to do',
    dutyLead:
      'Not the shape — the duty. These set what the calibration is measured over, and the tilt is in degrees because that is the unit the published fit used.',
    designNote:
      'The gap is the strongest lever and it pulls both ways: closing it steepens the curve and bends it.',
    calibrationCurve: 'The calibration curve',
    calibration: 'Capacitance against gap',
    tiltHeading: 'And against tilt',
    fitSection: 'Fit the electrode',
    maintenanceAlternative: 'the calibration curve and the checks from your kept attempts',
    noSolver: 'No sensor solver on this server.',
    noSolverHere:
      'This server has no capacitive-sensor solver installed, so the page can show its explanation but cannot compute. Everything below the bench still reads.',
    stageAria:
      'Computed field on a meridian section. The horizontal axis is a radius. Drag to pan, plus and minus to zoom.',
    sectionNote:
      'A meridian half-section of a body of revolution. The horizontal axis is the radius r measured from the sensor’s centreline; the whole annulus is this picture turned through 360°.',
    noResolution:
      'No noise figure and no resolution: this model is electrostatic, and what limits a real sensor’s resolution is the read-out electronics at its carrier frequency. What is here is the calibration those electronics would be given.',
    tiltNote:
      'This curve is inferred, not solved. A tilt has no meridian section, so each azimuth is treated as locally axisymmetric with its own gap and the ring is integrated over the curve above — the method the thesis used after a full 3-D attempt failed to resolve the change at this gap. It costs no extra computation, and it is only as good as the curve above is wide.',
    shapeLabel: '{inner}–{outer} mm at {gap} µm, {chamfer} mm chamfer',

    /* The targets as a student reads them. §2.4: meaning first, the symbol in the tooltip. */
    goal: {
      sensitivity: 'Sensitivity: 0.30 nF/mm at least',
      halfstroke: 'Straight over: ±10 µm at least',
      fringe: 'Fringe excess: 0.25 at most',
      published: 'Measured in 2015: 0.0319 nF',
      tilt: 'Measured in 2015: 0.09 nF/deg²',
    },

    headline: {
      sensitivity: 'Sensitivity',
      sensitivityHint:
        'How much the capacitance moves per millimetre of gap, at the nominal gap. The number a controller inverts a reading with — and it is negative, because closing the gap raises the capacitance.',
      halfstroke: 'Straight over',
      halfstrokeHint:
        'How far either side of nominal a straight-line calibration stays within 1 % of the true curve. The smaller of the two directions: a stroke is only as linear as its worse half.',
      tiltError: 'Tilt reads as',
      tiltErrorHint:
        'The phantom displacement a tenth of a degree of tilt reports: the capacitance it adds, read back through the sensitivity as though it had been a motion.',
      tiltErrorNote: 'not a target — a surprise',
    },

    design: {
      gap: 'Nominal gap',
      gapTitle:
        'How far the electrode sits from the mirror. The strongest lever on the page, and it pulls both ways.',
      outerRadius: 'Outer radius',
      outerRadiusTitle: 'The outside of the annulus. More area is more capacitance and more mass.',
      innerRadius: 'Inner radius',
      innerRadiusTitle:
        'The inside of the annulus. The actuator sits in the hole, so this is not free to shrink in the real unit.',
      chamferWidth: 'Chamfer width',
      chamferWidthTitle:
        'The countersink, cut into the corners away from the gap. It changes where the fringe field reaches without touching the facing area.',
      chamferHeight: 'Chamfer depth',
      chamferHeightTitle: 'How far down the outer face the countersink runs.',
      thickness: 'Electrode thickness',
      thicknessTitle:
        'How thick the metal is. It carries no field, so this moves the answer only through the chamfer it makes room for.',
      stroke: 'Working stroke',
      strokeTitle:
        'How far the mirror travels either side of nominal. The linear half-stroke is searched inside it, and it is clipped if it would close the gap.',
      tilt: 'Tilt quoted at',
      tiltTitle:
        'Relative tilt of the two plates, in degrees. A tenth of a degree is 1.7 mrad, which is the order the real unit sees.',
      voltage: 'Excitation',
      voltageTitle:
        'The capacitance does not depend on this at all. Only the stored energy scales, and it scales as the square.',
    },

    derived: {
      width: 'Annulus width',
      area: 'Facing area',
      plate: 'Parallel plate ε₀A/d',
      aspect: 'Width to gap',
      tiltReach: 'Rim moves by',
      published: 'Measured in 2015',
    },

    params: {
      samples: 'Gaps in the sweep',
      cellSize: 'Cell size in the gap',
      truncation: 'Far field reaches',
      linearTolerance: 'Linear within',
      convergenceCheck: 'Also run the mesh study',
    },

    metrics: {
      c0: 'Capacitance at nominal gap',
      sensitivity: 'Sensitivity dC/dz',
      halfstroke: 'Linear half-stroke',
      tiltDeg: 'Tilt coefficient',
      tiltRad: 'Tilt coefficient, in radians',
      tiltError: 'Tilt reads as displacement',
      fringe: 'Fringe excess',
      plate: 'Parallel-plate value',
      charge: 'Capacitance, charge route',
      energy: 'Stored energy',
      eMax: 'Peak field',
      eMaxNote:
        'Does not converge, and that is the physics rather than the mesh: the electrode’s rim is a right angle, and a right angle has an unbounded field. A coarse grid reports the gap field V/d; every refinement climbs towards the corner. Read it as how sharp the rim is.',
    },

    checks: {
      consistency: 'The two routes to C agree',
      consistencyTitle:
        'Stored energy against integrated charge. The same number for a converged discrete solution, so this measures the linear solve rather than the mesh.',
      benchmark: 'Against the 2015 measurement',
      benchmarkTitle:
        'The external check: the solved sweep against a published fit, over the whole range. Expected to worsen as the design moves away from the sensor that was measured — a different chamfer is a different sensor.',
      tiltBenchmark: 'Tilt against its published fit',
      tiltBenchmarkTitle:
        'The second published curve, which the first one implies through the hybrid method. Independent of the benchmark above.',
      fit: 'The curve fits its own points',
      fitTitle:
        'How far the fitted reciprocal quadratic sits from the solved points. Large means this geometry is not in the measurement’s family, and every derivative on the page would be describing the fit.',
    },

    fields: {
      potential: 'Potential',
      potentialHint:
        'Volts. One on the electrode, zero on the mirror’s coating and at the far edge of the window. The crowding at the rim is the fringe field the exercise is about.',
      field: 'Field strength',
      fieldHint:
        'Volts per metre. Read the peak at the chamfer with suspicion: a sharp corner has an unbounded field in the continuum, so it rises with resolution rather than converging.',
    },

    overlays: {
      axes: 'Axes',
      electrode: 'Electrode',
      electrodeTitle: 'The outline as it was sent, chamfer and all.',
      gap: 'The gap',
      gapTitle:
        'Where the answer comes from, and far too thin to see at the scale of the window the far field needs.',
      gapMark: '{gap} µm',
      shell: 'mirror',
    },

    invalid: {
      radii: 'The outer radius has to be at least 0.2 mm outside the inner one.',
      chamfers: 'Two chamfers that wide would meet in the middle of the annulus.',
      tooDeep: 'The chamfer is deeper than the electrode is thick.',
    },

    hint: {
      insensitive:
        'Under 0.30 nF/mm. Sensitivity comes from a close gap and a wide annulus — and closing the gap is what costs stroke, so try the annulus first.',
      short:
        '{short} µm short of a straight ±10 µm. Opening the gap straightens the curve, and it will cost sensitivity: the two targets are the same lever pulled opposite ways.',
      fringe:
        'More than a quarter of this capacitance is fringe, so the reading depends on everything around the electrode rather than on the gap. A narrower annulus at this gap is mostly rim.',
    },

    columns: {
      sensor: 'Sensor',
      halfstroke: 'w_lin m',
      tiltError: 'δz_γ m',
      fringe: 'fringe',
      benchmark: 'vs 2015',
      consistency: 'W vs Q',
    },

    plots: {
      gap: 'gap (µm)',
      capacitance: 'C (nF)',
      tilt: 'tilt (degrees)',
      solved: 'solved',
      published: 'measured 2015',
      plate: 'parallel plate',
      inferred: 'inferred',
      nominal: 'nominal',
      quoted: 'quoted at',
    },

    calibrationIdle: 'Computed on every attempt.',
    calibrationNote:
      'Solved against the 2015 measurement: {percent} % apart at worst across the sweep. The lowest curve is what a parallel plate of the same area would give — the gap between it and the others is the fringe field.',
  },
};
