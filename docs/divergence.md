# Torsional divergence and vertical gust response

Open `/experiments/divergence/` and press **Solve wing**. One job on the usual
API and worker computes a coupled semi-wing. Moving the orange section probes
the same solution, with no new job. The dashed chord outline is the rigid
reference. Drawing scales for twist and deflection are shown above the wing. The plots,
readouts and CSV use unscaled physical values.

## An experiment

1. Leave the NACA 0012 at 2°, 40 m/s and the elastic axis at 38% chord.
   At 4 m semi-span, 1 m chord and GJ = 12,000 N m² the tip twists about
   +1.93°. The root bending load grows from 1.89 to 3.40 kN m.
2. Move the probe to the root. Why do the two pressure curves coincide there?
   Now move the axis forward to 17% chord and solve. The tip twist changes
   sign (about −0.61°). There is no positive critical pressure for this load law.
3. Reset and change only speed to 70 m/s. The critical speed is about 60.6 m/s.
   Only rigid loads remain. Neither a missing equilibrium nor a large deflection
   gives a flutter frequency.
4. Reset and double the element count. For a uniform wing, compare the critical
   pressure error. Quadrupling GJ doubles the critical speed. Changing rigid
   incidence changes the forcing without changing the linearised stiffness.

## From panels to a distributed beam

`lab.divergence` reads a Domain2D obstacle as an airfoil in its chord frame.
The outline sets the shape, the chord parameter sets the size. Its rectangular
bounds are only a geometry envelope. The wing has a straight unswept elastic
axis. The chord and GJ each vary linearly from root to tip.

A single Hess–Smith factorisation with Kutta closure solves 160 panels at zero
and ±0.0001 radians. These give the pressure intercept and central derivative.
In chord axes (x aft, z up), each panel contributes
$(dC_x,dC_z)=-C_p (n_x,n_z) ds/c$. Nose-up moment is positive, so

$$dC_m=(z/c)dC_x-(x/c-x_e/c)dC_z.$$

The section law is affine in local incidence $α+θ(y)$. The strip moment per
unit span is $q c^2 C_m$, the normal load $q c C_z$, with
$q=ρV^2/2$ and $ρ=1.225$ kg/m³. At the two Gauss points of each P1 element,
H interpolates twist and its transpose returns weighted torques to free nodes.
The root is fixed and the tip torque is zero. For any virtual twist δu,

$$δu^T H^T f=(Hδu)^T f.$$

Fenix Spoon assembles the weak form $∫ GJ θ' v' dy$ with DOLFINx on the full
image. Slim installations use a separate P1 assembly in NumPy. The page labels
the actual backend. The coupled model solves

$$(K-q H^T D H)u=q H^T b$$

where D contains weighted moment derivatives and b the rigid moment per unit
pressure including quadrature weights. This closes the two-way linear feedback
directly. The pressure displayed at a station uses the same derivative and the
solved local twist. The CSV includes nodal loads, chord and twist. Root bending
is integrated at Gauss stations. Static bending follows the equilibrium pressure load and does not feed back into incidence for this unswept model.

## Verification and limits

The smallest positive singular pressure is found from the symmetric stiffness
pencil. No positive eigenvalue means no positive divergence pressure within
this model. For uniform GJ and chord and positive $C_{m,α}$, separation of
variables with a clamped root and free tip gives

$$q_D=(π/(2L))^2 GJ/(c^2 C_{m,α}).$$

The page compares against this continuous solution **using the panel-derived
slope**. This measures structural discretisation error only. The regression
suite checks the continuous tip twist, sign change, parameter scaling,
supercritical suppression and the response envelope. Run
`pytest tests/test_divergence.py tests/test_wing_fields.py` and, with the lab running,
`npx playwright test e2e/divergence.spec.mjs`.

The model assumes small twists, independent sections and incompressible
potential flow. Prefer slender wings and low speeds. The 8° message flags
extrapolation, with no claim to predict stall. A computed threshold can lie
outside the regime of incompressible flow. No induced downwash, wake dynamics,
geometric nonlinearities, flight clearance or certification use.

## From the flow to a section cut

Use **Steady flight** for an equilibrium or **Vertical gust** for an excursion
about it. The two span sliders select the same physical station. Move to the
root, switch between bending and torsion, then advance to the tip. Internal
moments and shear vanish at the free end even when local pressure and
deflection are large. With the default wing, select a +1 m/s gust lasting
0.4 s and press **Peak moment**. The largest sampled absolute root moment
occurs near 0.242 s, after the gust maximum at 0.2 s. Root bending rises from
3.40 to 5.85 kN m and tip displacement from 93 to 162 mm. The graph and CSV
use physical seconds. Playback is slowed by a factor of four.

The page requests `fields=true` on the existing job. API clients can omit it
to get the original static traces without the artifact. The job result and
critical speed always describe static equilibrium. The additional `wing.json`
contains a section flow basis and a `frames` object indexed by sample and then
span node. An equilibrium has one sample. At or above divergence only the rigid
reference flow remains and `frames` is null. The CSV exports one row per sample
and station, with SI quantities except angles in degrees and stresses in MPa.

The two unit incident directions give velocity vectors A and B on a masked
168 × 80 grid in the section frame. For effective angle β in radians the
display uses

$$\mathbf{u}=V(\mathbf A\cos β + \mathbf B\sin β),\qquad
C_p=1-|\mathbf A|^2-2β\,\mathbf A\cdot\mathbf B,\qquad Δp=q C_p.$$

Pressure is linearised to match the surface law. It can differ from applying
Bernoulli to the displayed velocity at finite angles. At zero speed the
normalised map is a limiting coefficient. The arrows follow instantaneous
streamlines. Colours saturate at fixed legend endpoints while the point
readout retains the sampled values. The surface graph uses panel control
points, independently of grid resolution. This 2D ideal-flow reconstruction
omits the 3D wake, viscous boundary layers and unsteady pressure from added mass.

## Transient model

The clamped Euler–Bernoulli beam uses cubic Hermite displacement and consistent
mass. At each node with chord ratio r relative to the root, EI scales as r³,
line mass as r and the polar mass per length is the line mass times (0.25c)².
The centre of mass lies on the elastic axis. The FE operators interpolate
these properties between nodes. Incremental motion uses six mass-normalised
modes of each family. Mass-proportional damping gives 2% at the first dry
frequency of each family. The static solution uses the full mesh.

The spanwise uniform input is $w(t)=w_{max}(1-\cos(2πt/D))/2$ during D,
then zero. A nonzero gust requires at least 10 m/s. With upward displacement
h and positive nose-up twist θ, the three-quarter chord law gives

$$β=α+θ+[w-\dot h+(0.75-x_e/c)c\dot θ]/V.$$

The section pressure derivatives act on this angle. With semi-chord b,
$a=2x_e/c-1$, $l=(1/2-a)b$ and $m_a=πρb^2$, the extra normal force and torque
per length are

$$F_a=m_a(V\dot θ-\ddot h-ab\ddot θ),\qquad
T_a=-m_a(lV\dot θ+ab\ddot h+b^2(1/8+a^2)\ddot θ).$$

See the [quasi-steady section equations](https://flow.byu.edu/Aeroelasticity.jl/dev/models/aerodynamics/quasisteady/)
with the displacement sign converted to upward. The gust enters through β
only. A state transition advances the coupled system with a harmonic input
and then free decay. The output samples cover two seconds at 120 Hz, with D
rounded to the nearest sample interval. The sampled peak can miss faster
extrema. The rigid curve remains the pre-gust reference. A non-decaying pole
suppresses the transient and raises a warning. This check is not a flutter
boundary calculation.

## Nominal stresses

At each cut, integrate the outboard normal force and torque after subtracting
structural inertia and damping. Shear is the resultant force, bending M its
first moment about the cut, and torsion T the resultant torque. For a closed
rectangular box of median width W = 0.30c, height H = 0.08c and wall t in metres,

$$I=t(WH^2/2+H^3/6),\qquad σ_{top}=-MH/(2I),\qquad τ=T/(2WHt).$$

The upper wall is compressed by positive bending. The signed shear stress is
due to [closed-section torsion](https://ocw.mit.edu/courses/2-082-ship-structural-analysis-design-13-122-spring-2003/ad91f0302bba1ce047679b774982f599_notes_14_twist_closed.pdf)
alone. The wall is a postprocessing input independent of EI, GJ and mass.
Doubling it halves both nominal stresses with unchanged wing response.
The thin-wall approximation requires a thickness small compared with the
local dimensions. This estimate cannot resolve local concentrations, webs
under transverse shear, buckling or material failure.
