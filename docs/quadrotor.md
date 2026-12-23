# A quadrotor in a vertical plane

[Open the lab](https://lab.andolfatto.eu/experiments/quadrotor/?lang=en) and try
to move to the right while keeping the height change within ±20 cm. The score
is the largest absolute height change over six seconds, including any overshoot.
**Maximum drop** counts only motion below the initial height. No ground or landing
model is implied. Five controls and three strategies run locally, without a job.

## Three experiments for a class

1. **Sideways flight.** Start with a 1 kg vehicle in hover. Ask how much total
   thrust is needed at 25°. Stop the motion at **Mid-tilt** and compare the
   vertical component with weight. The required thrust at a steady 25° is
   10.82 N. Requesting the original 9.81 N gives a drop of 3.39 m over 6 s.
   Levelling the vehicle removes the thrust deficit but leaves downward velocity.
   Try tilt compensation, then altitude hold.
2. **Disturbance.** Add a 200 g load, command 20° for 2 s and apply an extra
   downward force of 2 N for half a second. Why does correcting for bank angle
   alone leave a large height error? Compare the maximum absolute changes
   (about 2.53 m with compensation and 0.108 m with height feedback).
3. **Full load.** At 1.8 kg and 40°, balancing weight would require 23.05 N.
   The four motors together can deliver only 20 N. Predict which command between
   25° and 30° allows vertical balance. Check the motor traces. Even at an
   attainable steady angle, roll acceleration can briefly use up the reserve.

The drone is enlarged in a tracking view. The moving grid has a 1 m spacing.
The dashed line is the initial height. The arrow lengths represent forces on
a common scale. The optional downward force appears in the load graph.
Select a point in any plot or use the keyboard on the time slider to inspect
the same instant everywhere. The comparison table reruns all strategies for
the same inputs. The CSV contains the selected strategy at 100 Hz, including
the endpoints and an indicator of a clipped demand at each sample.

## Equations and conventions

The starting point is the [planar quadrotor in MIT's Underactuated Robotics](https://underactuated.mit.edu/acrobot.html).
Here positive bank φ is clockwise as seen on screen. Positive x points right
and h points up. Two rotors on each side act together. The example parameters,
linear drag, disturbance and controls are teaching choices.

Let L and R be actual left and right pair thrusts in N, T = L + R. The empty
vehicle has mass 1 kg. A point payload at its centre changes mass m without
changing the chosen inertia J = 0.021 kg m². Effective arm ℓ = 0.16 m,
g = 9.81 m/s², and drag coefficient c = 0.25 N s/m on each axis.

```text
m x″ = T sin φ − c x′
m h″ = T cos φ − mg − c h′ − D
J φ″ = ℓ (L − R)
```

All initial coordinates and velocities are zero. L and R each start at mg/2.
At t = 0.5 s the bank reference changes from zero to the requested angle for
the chosen duration, then returns to zero. D is the optional downward force
from 1.0 s up to 1.5 s. It is an imposed load, independent of attitude.
There is no horizontal braking command after the bank manoeuvre.

| Strategy | Collective request before clipping |
|---|---|
| Fixed thrust | mg |
| Tilt compensation | mg / cos φ |
| Altitude hold | m (g − 9 h − 5.4 h′) / cos φ |

All three use the same roll loop. Angles in the equations are radians.
The requested pair difference is J [64 (φref − φ) − 14.4 φ′] / ℓ, clipped to
±10 N. With difference d reserved for roll, collective must lie between |d|
and 20 − |d| N. Clip it to that range, then request (Tcmd ± d)/2 from the two
pairs. Each pair follows its request with first-order lag τ = 45 ms. This
models a limit on force and a lag on thrust, without resolving rotor speed.

In steady bank with no external force and zero vertical speed, the available
vertical thrust is at most 20 cos φ N. The corresponding limiting angle is
acos(mg/20). It is a static condition, independent of a transient motor limit
or the six-second challenge. The model omits pitch, yaw, ground effect, wake
interactions, battery state and estimator errors. Its parameters and gains are
illustrative and unsuitable for sizing or tuning a real vehicle.

## Numerical checks

The browser integrates eight coupled states by RK4 at 2.5 ms, recomputing
feedback and motor limits at every stage. External commands are held over each
step. Command and disturbance edges always coincide with sample boundaries.
The site uses no uploaded model or server-side code execution.

Run `pytest -q tests/test_quadrotor.py` with Node installed. Tests cover the
analytical vertical response to a rectangular load with drag, exact hover,
force projection, sign of differential thrust, motor saturation, step
refinement and disturbance rejection. Run `npx playwright test quadrotor longitudinal`
against a running lab to exercise the shared plots and playback controls.

For an additional independent calculation, run the following from the lab root
with NumPy installed and a separate Fenix Spoon checkout. The reference uses
collective thrust and roll moment as states and integrates at most 1 ms at a
time. It checks all eight states at 601 times for each preset and strategy.

```sh
git clone https://github.com/mandaloriat/fenix-spoon.git ../fenix-quadrotor
git -C ../fenix-quadrotor checkout --detach 4c23f009261a02bc670e55b6bb233e772f9cc6ad
PYTHONPATH=../fenix-quadrotor/server python scripts/check-quadrotor.py
```
