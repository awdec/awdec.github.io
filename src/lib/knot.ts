// A trefoil's centreline and orthonormal normal/binormal frame.
// Both the engraving and the animated cloud sample this same tube.
const TAU = 2 * Math.PI;
const { sin, cos, hypot } = Math;
type Vec = [number, number, number];

function rotate(x: number, y: number, z: number): Vec {
  const a = 0.18, b = 0.28;
  const h = y * cos(a) - z * sin(a);
  return [x * cos(b) - h * sin(b), x * sin(b) + h * cos(b), y * sin(a) + z * cos(a)];
}

export function section(u: number) {
  const t = TAU * u;
  const radius=2.16+.81*cos(3*t), dr=-2.43*sin(3*t);
  const x=radius*sin(2*t), y=-radius*cos(2*t), z=.9*sin(3*t);
  const dx=dr*sin(2*t)+2*radius*cos(2*t), dy=-dr*cos(2*t)+2*radius*sin(2*t), dz=2.7*cos(3*t);
  const d = hypot(dx, dy), l = hypot(d, dz);
  const center = rotate(x,y,z);
  const n = rotate(-dy/d, dx/d, 0);
  const b = rotate(-dx*dz/(d*l), -dy*dz/(d*l), d/l);
  return (v: number) => {
    const c = cos(TAU*v), s = sin(TAU*v);
    const nx = c*n[0] + s*b[0], ny = c*n[1] + s*b[1], nz = c*n[2] + s*b[2];
    const r = 0.49;
    return {x:center[0]+r*nx, y:center[1]+r*ny, z:center[2]+r*nz, nx, ny, nz};
  };
}
