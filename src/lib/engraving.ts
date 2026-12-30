import {section} from './knot.ts';

type Point = ReturnType<ReturnType<typeof section>>;

// Compute visible strokes once at build time. A dense depth map clips lines
// behind the tube, preserving the over/under crossings of the knot.
export function engraving() {
  const resolution = 1200, scale = resolution/8;
  const depth = new Float32Array(resolution**2).fill(-10);
  const index = (x:number,y:number) => Math.round(x*scale+600)+resolution*Math.round(y*scale+600);
  for(let i=0; i<4200; i++){
    const ring = section(i/4200);
    for(let j=0; j<640; j++){
      const {x,y,z} = ring(j/640);
      const k = index(x,y);
      if(z>depth[k]) depth[k]=z;
    }
  }
  const paths = Array<string>(7).fill('');
  function stroke(points:Point[], cross:boolean) {
    let last = '', prev = -1;
    for(const p of points){
      const {x,y,z,nx,ny,nz}=p;
      if(nz < -0.03 || depth[index(x,y)] > z+0.065) {last='';prev=-1; continue}
      const tone = (1 + nx*.39 + ny*.72 - nz*.55)/2;
      const weight = Math.max(0,Math.min(6,Math.round(tone*6)+(nz<.19?2:0)-(cross?2:0)));
      if(cross && tone<.36 && nz>.2) {last='';prev=-1;continue}
      const point = Math.round(430+101*x)+','+Math.round(414+101*y);
      if(last && last!==point) {
        paths[weight] += (prev===weight?' ':'M'+last+' ')+point;
        prev=weight;
      }
      last=point;
    }
  }
  const rings = Array.from({length:901},(_,i)=>section(i/900));
  for(let j=0;j<72;j++) stroke(rings.map((p,i)=>p(j/72+2*i/900)),false);
  for(let i=0;i<900;i+=3) stroke(Array.from({length:97},(_,j)=>rings[i](j/96)),true);
  const marks = [[43,43],[757,43],[43,757],[757,757]].map(([x,y])=>'<path d="M'+(x-10)+' '+y+'h20m-10 -10v20"/>').join('');
  return `<svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" aria-hidden="true">
    <g stroke-width="2" opacity=".65">${marks}</g>
    <g opacity=".32" stroke-width="1.4">
      <circle cx="400" cy="400" r="319"/><circle cx="400" cy="400" r="237" stroke-dasharray="4 7"/>
      <path d="M400 31V769 M31 400H769 M100 611L700 189" stroke-dasharray="10 7"/>
      <path d="M397 81h6 M397 719h6 M81 397v6 M719 397v6" stroke-width="6"/>
    </g>
    <g font-family="Georgia,serif" font-size="25" fill="currentColor" font-style="italic" stroke="none">
      <text x="415" y="49">y</text><text x="746" y="386">x</text><text x="703" y="182">z</text>
    </g>
    <g stroke-linecap="round" stroke-linejoin="round">
    ${paths.map((d,i)=>'<path stroke-width="'+[.72,1.02,1.32,1.7,2.04,2.52,3.15][i]+'" d="'+d+'"/>').join('')}
    </g>
  </svg>`;
}
