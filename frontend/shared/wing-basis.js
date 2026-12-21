/**
 * A fixed NACA 2412 at 40 m/s. Only incidence varies, so the Hess–Smith system
 * has a constant matrix and a right hand side linear in (cos α, sin α).
 * Recombine velocity and circulation-derived lift, never pressure or speed.
 * See scripts/make-wing-preview.py and docs/proposals/instant-incidence.md.
 */

export function previewAngle() {
  const value = new URLSearchParams(location.search).get('alpha');
  if (!value || !/^-?\d(\.\d)?$/.test(value)) return null;
  const angle = Number(value);
  return angle >= -4 && angle <= 8 ? angle : null;
}

export async function loadBasis() {
  const response = await fetch('/assets/wing.bin');
  if (!response.ok) throw new Error('Missing wind tunnel data');
  return readBasis(await response.arrayBuffer());
}

export function readBasis(bytes) {
  const view = new DataView(bytes);
  const [ny, nx, left, bottom, right, top, a, b, low, high] = Array.from({ length: 10 }, (_, i) =>
    view.getFloat64(8 * i, true),
  );
  if (bytes.byteLength !== 80 + nx * ny * 8 || nx < 2 || ny < 2 || !(a < b)) {
    throw new Error('Invalid wind tunnel data');
  }
  const vectors = Array.from({ length: nx * ny }, (_, i) =>
    [0, 2, 4, 6].map((offset) => view.getInt16(80 + i * 8 + offset, true) / 100),
  );
  const mask = vectors.map((v) => v.every((component) => component === 0));
  const sin = (angle) => Math.sin((angle * Math.PI) / 180);
  return (angle) => {
    const u = sin(b - angle) / sin(b - a);
    const v = sin(angle - a) / sin(b - a);
    const velocity = vectors.map(([x0, y0, x1, y1]) => [u * x0 + v * x1, u * y0 + v * y1]);
    return {
      lift: u * low + v * high,
      data: {
        shape: [ny, nx],
        bounds: [left, bottom, right, top],
        mask,
        vector_fields: { velocity },
      },
    };
  };
}
