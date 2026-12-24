# Static torsional divergence

Open `/experiments/divergence/` and press **Solve wing**. One job on the usual
API and worker computes a coupled semi-wing. Moving the orange section probes
the same solution, with no new job. The dashed chord outline is the rigid
reference. Twist in the drawing is scaled by the displayed factor. The plots,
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
is integrated at Gauss stations. There is no bending displacement in this model.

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
`pytest tests/test_divergence.py` and, with the lab running,
`npx playwright test e2e/divergence.spec.mjs`.

The model assumes small twists, independent sections and incompressible
potential flow. Prefer slender wings and low speeds. The 8° message flags
extrapolation, with no claim to predict stall. A computed threshold can lie
outside the regime of incompressible flow. No induced downwash, wake dynamics,
geometric nonlinearities, flight clearance or certification use.
