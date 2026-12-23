# A short pull and a long oscillation

Open [longitudinal flight](https://lab.andolfatto.eu/experiments/longitudinal/?lang=en)
on a running lab. The aircraft starts in level flight at 50 m/s. Before touching the
controls, predict whether the aircraft will be back at its original speed when the
pitch rate first returns to zero.

## Three experiments

1. **Time the two modes.** Apply the default 1° pull for 0.6 s. Use **At release**
   and scrub through the next two seconds. The short-period component of pitch
   decays quickly. Switch to **Phugoid**. The first two graphs now show the
   exchange between speed and altitude. Select successive altitude peaks and
   subtract the displayed times. Compare your estimate with 25.63 s.
2. **Change the input.** Repeat with a pull followed by an equal push. Compare
   the maximum absolute pitch rate and the subsequent altitude oscillation.
   The second input can reduce the slow response while increasing the peak rate.
   The two modes still have the same eigenvalues at a fixed gain.
3. **Close the loop.** Return to the single pull and select **Try with damper**.
   At K = 0.06 s, the sampled peak pitch rate falls from 7.46 to 5.33 °/s. The
   dashed reference on the first two graphs uses the identical pilot input at
   zero gain. In the third graph the dashed line is the pilot input itself.
   Look at the actual surface just after release. What keeps it deflected?

Both views use one 80 s simulation. A click on a plot seeks to a sample. The time
slider supports keyboard navigation in 0.02 s increments. The CSV always contains
4,001 samples, independent of view and playback rate. URL parameters are
`command=pull|push|doublet`, `amplitude=0.5|1|1.5` (degrees),
`duration=0.2|0.6|1.2` (seconds per leg), `gain=0|0.03|0.06|0.09` (seconds),
`view=short|long` and `lang=en|it`.

## Reference and conventions

The derivatives and the comparison poles come from Harry Smith's
[Piper Cherokee PA-28-180 example](https://aircraftflightmechanics.com/Dynamics/CherokeeExample.html)
in *Aircraft Flight Mechanics*. We follow the **worked longitudinal matrix**.
In particular its coefficient of q in the w equation is U₀ = 50 m/s. The
separately tabulated Zq is omitted there and here. The tabulated Mẇ multiplies
the entire w derivative, including the control term.

State variables are perturbations about level trim in stability axes. Positive u
points forward, w down, pitch θ and pitch rate q nose up. The pilot input r and
actual equivalent elevator δ are positive trailing edge down. The dynamics use
metres, seconds and radians. A pull is a negative input.

```text
u̇ = −0.06728 u + 0.02323 w − 9.80665 θ
ẇ = −0.396 u − 1.729 w + 50 q − 17.01 δ
q̇ = −0.2772 w − 2.207 q − 0.0197 ẇ − 44.71 δ
θ̇ = q
δ = r + K q
```

The sign of the feedback follows from the negative control moment derivative.
A positive rate commands a nose-down correction. The damper is an ideal teaching
example with instantaneous rate sensing and unlimited actuator response.
The reference example supplies the open-loop plant. These gains are illustrative.

The display uses V ≈ 50 + u, Δα ≈ w/50, γ ≈ θ − Δα and Δḣ = 50 θ − w.
The camera follows the aircraft. Its angular reference is the trim direction.
Altitude is integrated separately and has no influence on the four-state model.
Constant power, small disturbances and a single trim point exclude large
manoeuvres, stall, changes of configuration, propulsion dynamics and altitude
hold. This exercise cannot substantiate controller settings for a real aircraft.

## Calculation and independent checks

After eliminating ẇ from the moment equation, the generator forms the closed-loop
matrix for each K. Its zero-gain poles in inverse seconds are approximately
−2.4663 ± 3.4056i and −0.0279 ± 0.2452i. For a pole σ + iω the table reports
2π/|ω|, −ln(2)/σ and −σ/√(σ² + ω²). The half-life describes the free modal
envelope after release.

Fenix Spoon computes a matrix exponential for the four states augmented with
height and the held pilot command. The browser replaces only the command at
each pulse edge. State is continuous across that edge and CSV inputs are
right-continuous. Feedback operates continuously inside the transition.
A projector onto the fast conjugate pair extracts its contribution to θ.
Subtracting this from θ gives the slow component. The split uses both pairs
throughout each view, including during forcing.

The test suite retains Mẇ in a descriptor matrix, solves for the modes and
analytically superposes three delayed steps to form a doublet. It compares all
browser output channels, including the integral for height and the two pitch
components, at all sample times and gains. This checks implementation against
the linear model. It is not a flight-test validation.

## Regeneration

The site and tests read the small committed JSON. The runtime dependency is
unchanged. To regenerate from the repository root with NumPy and the front-end
development tools installed, use a separate checkout of the published engine.

```sh
git clone https://github.com/mandaloriat/fenix-spoon.git ../fenix-longitudinal
git -C ../fenix-longitudinal checkout --detach 4c23f009261a02bc670e55b6bb233e772f9cc6ad
PYTHONPATH=../fenix-longitudinal/server OPENBLAS_NUM_THREADS=1 python scripts/make-longitudinal.py
npx prettier --write frontend/experiments/longitudinal/flight.json
pytest -q tests/test_longitudinal.py
```

Compare trajectories within tolerance across LAPACK versions. Run
`npx playwright test longitudinal` against a running site for the interactive checks.
