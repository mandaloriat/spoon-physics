# Pitch–plunge flutter

## A five-minute experiment

Open [the section at 45 m/s](https://lab.andolfatto.eu/experiments/flutter/?lang=en&wind=45) on the running lab.
Leave the structural damping at zero. Ask students to predict what happens if they
double the release angle. Try both angles and compare the growth rate with the time
at which the plot stops. The linear model scales the response with the disturbance.
Its poles stay fixed.

Keep the wind at 45 m/s and increase torsional stiffness from 100% to 120%.
The growth rate changes sign. The threshold moves from 43.41 to 48.49 m/s.
Use **At onset** to see a persistent oscillation after the transient. At onset the
selected wind tracks the threshold when a spring or damper changes. On any integer
setting the wind stays fixed. The URL records the experiment, including the language.
CSV files use SI seconds, millimetres, degrees, degrees per second and decimal points.
Compare axes when putting traces side by side, since each plot fits its data.

## Model and signs

A typical section has two structural degrees of freedom. Plunge h is positive down
and positive pitch α raises the leading edge. Distances a = −0.2 (elastic axis) and
e = −0.1 (centre of mass) run aft from midchord in semichords. The parameters follow
the [Aeroelasticity.jl stability example](https://flow.byu.edu/Aeroelasticity.jl/dev/examples/section-stability/).
Our scale is illustrative. Semichord b = 0.5 m and reference torsional frequency
Ω = 40 rad/s give a 1 m chord and an uncoupled plunge frequency of 16 rad/s.

Use τ = Ωt, η = h/b, v = U/(bΩ), q = α′, with primes denoting d/dτ. Set μ =
m/(πρb²) = 20, r² = I/(mb²) = 0.24 about the elastic axis and σ = 0.4. The
stiffness multiplier k acts on the torsional spring alone. The same damping ratio ζ
applies to each uncoupled coordinate using its current natural frequency.
The [Jones approximation to Wagner's function](https://flow.byu.edu/Aeroelasticity.jl/dev/models/aerodynamics/wagner/)
gives two wake states. Lift is scaled by πρb³Ω² and moment by πρb⁴Ω².

```text
w = η′ + v α + (1/2 − a) q
zᵢ′ = εᵢ v (Cᵢ w − zᵢ)       C = (0.165, 0.335), ε = (0.0455, 0.3)
Lᶜ = 2v (w/2 + z₁ + z₂)

M = μ [[1, e−a], [e−a, r²]] + [[1, −a], [−a, 1/8 + a²]]
M [η″, q′]ᵀ = [−μ(σ²η + 2ζση′) − vq − Lᶜ,
               −μr²(kα + 2ζ√k q) + (1/2 + a)Lᶜ − (1/2 − a)vq]ᵀ
```

The second matrix on the left contains the [noncirculatory acceleration terms](https://flow.byu.edu/Aeroelasticity.jl/dev/models/aerodynamics/quasisteady/).
The state is (η, α, η′, q, z₁, z₂). The release sets only α, in radians. A fresh
wake corresponds to zero initial lag states. All six derivatives are multiplied
by Ω to get the continuous matrix A in physical seconds.

## Reading the result

- At k = 1 and ζ = 0 the first crossing is v ≈ 2.17036, consistent with the
  roughly 2.2 reported for Wagner in the example. With the chosen scale this
  gives 43.4072 m/s and 4.102 Hz. This is a numerical benchmark.
- The generator searches the full spectrum over 5 to 50 m/s in steps of 1 m/s
  and bisects the first sampled change of sign of the largest real part. The
  scan could miss an unstable pocket between samples. Each crossing here has
  nonzero frequency. Both real roots stay negative at all sampled speeds.
- The table orders oscillatory pairs by decreasing real part at each speed.
  The rows can exchange identities. Growth is Re λ, frequency is |Im λ|/(2π),
  and modal damping is −Re λ/|λ|. The sweep shows the larger oscillatory growth
  rate. The extra sample at onset uses the refined airspeed.
- The browser advances x by exp(A Δt) with Δt = 1/120 s. Animation speed only
  affects playback. Samples end at six seconds or just before the first sample
  beyond 8° pitch or 75 mm plunge. Those are display cutoffs. The linear,
  incompressible section omits stall, finite-span effects, free play, nonlinear
  saturation and failure. It cannot establish a flight envelope or the final
  amplitude of a real wing.

## Reproduce the data

Serving the lab uses the checked-in table and the existing runtime pin. Only regeneration
requires [Fenix Spoon #112](https://github.com/mandaloriat/fenix-spoon/pull/112).
Use a separate checkout with NumPy installed in the active Python environment.
Run from the root of Spoon Physics.

```sh
git clone https://github.com/mandaloriat/fenix-spoon.git ../fenix-flutter
git -C ../fenix-flutter checkout --detach a4bfa3aedbb1eff2dea36f6c47e7d9f6388dd429
PYTHONPATH=../fenix-flutter/server OPENBLAS_NUM_THREADS=1 python scripts/make-flutter.py
pytest -q tests/test_flutter.py
```

The generator compares one second of each neutral response with direct RK4.
The tests need Node.js and the usual test dependencies. They decode the actual
table through the browser module, compare 423 maps with eigendecomposition, check
all nine critical points by complex harmonic balance and verify all 721 samples
of the nominal neutral response. Compare numerically across LAPACK versions.

The binary is little-endian float64. Its header stores version, Δt, b, Ω, case
count and integer speed count. Each case stores k and ζ, then the integer samples
and the neutral sample. Each sample stores speed, two (growth, angular frequency)
pairs and the 6 × 6 transition matrix in row-major order.
