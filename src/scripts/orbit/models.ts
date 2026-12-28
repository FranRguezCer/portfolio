import {
  Box3, BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide,
  Float32BufferAttribute, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh,
  MeshPhongMaterial, Object3D, OrthographicCamera, PCFShadowMap, Scene, Vector3, WebGLRenderer,
  Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader, type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const tau = Math.PI * 2;
const up = new Vector3(0, 1, 0);
type Point = [number, number, number];
const stone = 0x374559, silver = 0xb9c9d6, white = 0xe6edf2, dark = 0x182637;
const box = new BoxGeometry();
const drum = new CylinderGeometry(1, 1, 1, 64);
const rod = new CylinderGeometry(1, 1, 1, 7);
const rock = new IcosahedronGeometry(1);

// Batch repeated architectural details (windows, railings, rocks) by geometry.
class Kit {
  private batches = new Map<BufferGeometry, { pose: Object3D; color: number }[]>();
  private seed = 41;
  random() {
    this.seed = this.seed * 16807 % 2147483647;
    return this.seed / 2147483647;
  }
  part(geometry: BufferGeometry, color: number, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1) {
    const pose = new Object3D();
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    if (!this.batches.has(geometry)) this.batches.set(geometry, []);
    this.batches.get(geometry)!.push({ pose, color });
    return pose;
  }
  block(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    return this.part(box, c, x, y, z, w, h, d);
  }
  beam(c: number, radius: number, a: Point, b: Point) {
    const delta = new Vector3(...b).sub(new Vector3(...a));
    const mid = new Vector3(...a).addScaledVector(delta, .5);
    this.part(rod, c, mid.x, mid.y, mid.z, radius, delta.length(), radius)
      .quaternion.setFromUnitVectors(up, delta.normalize());
  }
  build() {
    const group = new Group();
    const material = new MeshPhongMaterial({ side: DoubleSide, specular: 0x11151c, shininess: 28 });
    for (const [geometry, parts] of this.batches) {
      const mesh = new InstancedMesh(geometry, material, parts.length);
      parts.forEach(({ pose, color }, i) => {
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
        mesh.setColorAt(i, new Color(color));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

// Parametric panels allow a real slot through the dome, and curved palm leaves.
function surface(rows: number, cols: number, point: (s: number, t: number) => Point) {
  const geo = new BufferGeometry();
  const vertices: number[] = [], indices: number[] = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      vertices.push(...point(i / rows, j / cols));
      const k = i * (cols + 1) + j;
      if (i && j) indices.push(k, k - 1, k - cols - 2, k, k - cols - 2, k - cols - 1);
    }
  }
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function telescope() {
  const k = new Kit();
  const z = -.36, y = 1.86, r = 1.33;
  // A cut of the volcanic ridge with an apron around the observatory.
  k.part(drum, 0x574d47, 0, -.10, 0, 2.3, .18, 2.14);
  k.part(drum, 0x8c8987, 0, -.02, 0, 2.04, .04, 1.99);
  for (let i = 0; i < 145; i++) {
    const a = i * 2.4, size = .10 + k.random() * .28;
    const c = [0x514849, 0x766157, 0x39404c, 0x453e3d, 0x887567][i % 5];
    k.part(rock, c, 2.23 * Math.cos(a), -.13, 2.05 * Math.sin(a), size, .12 + k.random() * .26, size)
      .rotation.y = a;
    if (i % 3 === 0) k.part(rock, 0x84824d, 2.11 * Math.cos(a), .085, 1.94 * Math.sin(a), .11, .13, .15);
  }
  const cylinder = (color: number, bottom: number, height: number, radius: number) =>
    k.part(drum, color, 0, bottom + height / 2, z, radius, height, radius);
  cylinder(white, 0, 1.18, 1.17);
  cylinder(stone, .8, .28, 1.18);
  cylinder(silver, .74, .065, 1.27);
  cylinder(white, 1.08, .08, 1.27);
  cylinder(dark, 1.16, .12, 1.21);
  cylinder(silver, 1.27, .61, r);
  cylinder(stone, 1.28, .036, r + .02);
  cylinder(stone, 1.83, .052, r + .022);
  for (let i = 0; i < 36; i++) {
    const a = i * tau / 36;
    const panel = (c: number, radius: number, h: number, w: number, height: number) =>
      k.block(c, Math.sin(a) * radius, h, Math.cos(a) * radius + z, w, height, .025).rotation.y = a;
    panel(i % 3 ? 0xdce6f0 : silver, 1.18, .94, .17, .245);
    panel(0x8292a5, r, 1.56, .014, .53);
    if (i % 4 === 0) panel(stone, 1.17, .38, .13, .38);
  }
  // Two silver shells flank the aperture. The shutter is retracted over the back.
  const slit = .345;
  const dome = (angle: number, arc: number, radius: number): Point => [
    radius * Math.sin(angle), y + radius * Math.cos(angle) * Math.sin(arc),
    z + radius * Math.cos(angle) * Math.cos(arc),
  ];
  for (const dir of [-1, 1]) {
    const shade = [0xc1cfdd, 0xd5e1ed, 0xb6c8dc, 0xcedce8];
    const edge = (u: number) => dir * (slit + (Math.PI / 2 - slit) * u);
    for (let i = 0; i < 4; i++) {
      k.part(surface(10, 52, (s,t) => dome(edge((s+i)/4), t*Math.PI, r)), shade[i]);
      k.part(surface(1, 52, (s,t) => dome(edge(i/4 + s*.013), t*Math.PI, r+.012)), stone);
    }
    k.part(surface(2, 52, (s,t) => dome(edge(0), t*Math.PI, r-.11+s*.15)), 0x536273);
    for (let j = 0; j < 5; j++) {
      k.part(surface(40, 1, (s,t) => dome(edge(s), (j+1)*Math.PI/6+t*.014, r+.009)), 0x73859b);
    }
    for (let i = 0; i < 13; i++) {
      const a = i * .155, b = a + .155;
      k.beam(white, .013, dome(edge(0),a,r+.094), dome(edge(0),b,r+.094));
      k.beam(stone, .013, dome(edge(0),a,r+.094), dome(edge(0),a,r));
    }
  }
  k.part(surface(16, 20, (s,t) => dome((2*s-1)*slit, 1.92+t*(Math.PI-1.92),r+.034)), silver);
  // Dark interior and the telescope's exposed truss.
  k.part(surface(16, 20, (s,t) => dome((2*s-1)*.52, t*2.15, .95)), 0x0b1421);
  for (const dir of [-1, 1]) {
    k.beam(silver,.03, [dir*.4,1.88,.77], [-dir*.22,2.52,.62]);
    k.beam(white,.026, [dir*.4,1.88,.77], [dir*.22,2.52,.62]);
    k.beam(stone,.03, [dir*.22,2.52,.62], [0,2.74,.34]);
  }
  k.beam(silver,.038, [-.23,2.52,.62], [.23,2.52,.62]);
  k.beam(dark,.128, [0,2.47,.56], [0,2.61,.71]);
  // Low service wing, doors, roof seams and skylights.
  k.block(white, .04,.355,1.03,1.94,.71,1.19);
  k.block(0x94a9c1,.04,.74,1.03,2.04,.07,1.29);
  for (let i = 0; i < 10; i++) {
    const x = -.86 + .20*i;
    k.block(silver,x,.785,1.03,.016,.018,1.27);
    k.block(i === 4 ? stone : 0x416183,x,.37,1.635,.112,i === 4 ? .58 : .19,.02);
  }
  k.block(silver,1.03,.29,1.27,.035,.56,.45);
  return k.build();
}

function palm(k: Kit, x: number, z: number, height: number) {
  k.beam(0x87674b,.062,[x,.04,z],[x+.07,height,z]);
  for (let i = 0; i < 10; i++) {
    k.part(rod, 0x684f41, x+.007*i, height*i/10+.04, z, .068,.028,.068);
  }
  for (let i = 0; i < 15; i++) {
    const phi = i*2.4, length = (.39+.28*k.random()) * height / 1.65;
    const rise = .2 + i*.027;
    const blade = surface(9,2, (s,t) => {
      const w = Math.sin(s*Math.PI) * .087 * (2*t-1);
      return [s*length, rise * Math.sin(s*1.95) - s*s*.44 - Math.abs(w)*.62, w];
    });
    k.part(blade,[0x43754b,0x79a052,0x335939,0x5d873b][i%4], x+.07,height,z).rotation.y = phi;
  }
}

function palace() {
  const k = new Kit();
  const cream = 0xfff0d7, facade = 0xf1dfc1, glass = 0x263e58;
  // Basalt plinth and the stepped pavement of the seafront.
  k.block(stone,0,-.12,0,4.85,.22,2.95);
  k.block(0xbbbaba,0,.005,0,4.87,.05,2.97);
  k.block(0xe4ddca,0,.07,-.09,4.31,.1,2.26);
  for (let i=0;i<3;i++) k.block(0xd0c8b7,0,.045+i*.03,1.24-i*.1,3.54,.035,.13);
  k.block(stone,0,.41,-.22,3.98,.61,1.66);
  for (let j = -4; j <= 4; j++) {
    k.block(0x142739,j*.398,.4,.62,.34,.51,.044);
    k.block(silver,j*.398,.4,.648,.015,.51,.02);
    k.block(cream,j*.467,.41,.921,.066,.61,.087);
  }
  // Narrow, recessed glazing between vertical concrete fins on both wings.
  function wing(center: number, width: number, floors: number, n: number, front: number) {
    const pitch = width / n, floor = .4, h = floor*floors+.13;
    k.block(facade,center,.68+h/2,front-.824,width,h,1.60);
    k.block(cream,center,.68+h,front-.823,width+.045,.056,1.68);
    k.block(0xa6a7a4,center,.715+h,front-.823,width-.1,.03,1.51);
    for (let i=0;i<n;i++) {
      const x = center - width*.5 + (i+.5)*pitch;
      for (let j=0;j<floors;j++) {
        const y = .96+j*floor;
        const tint = (i+j*3)%5 === 0 ? 0x58728a : glass;
        k.block(tint,x,y,front,pitch*.68,.274,.048);
        k.block(silver,x,y+.035,front+.029,pitch*.68,.014,.024);
        k.block(tint,x,y,front-1.63,pitch*.59,.26,.038);
      }
    }
    for (let i=0;i<=n;i++) {
      k.block(cream,center-width/2+i*pitch,.68+h/2,front+.03,.062,h,.18);
    }
    for (let j=0;j<floors;j++) {
      for (let i=0;i<3;i++) {
        k.block(glass,center,.96+floor*j,front-.48-.39*i,width+.025,.233,.148);
      }
    }
  }
  wing(-1.16,1.58,4,5,.62);
  wing(1.02,1.87,7,8,.45);
  k.block(0xd4d8d6,-.15,2.21,-.35,.49,3.07,1.59);
  k.block(white,-.15,3.77,-.35,.53,.08,1.63);
  k.block(0x829298,-.15,2.24,.46,.165,2.98,.047);
  for (let i=0;i<7;i++) k.block(dark,-.15,1.07+i*.39,.495,.102,.24,.04);
  k.block(cream,0,.751,.838,4.25,.116,.56);
  k.block(silver,0,.827,.88,4.14,.043,.125);
  // Three flags above the portico.
  const flags = [[0xffffff,0x3072ad,0xffd848],[0xc02e24,0xffbe24,0xc02e24],[0x234d97,0x234d97,0x234d97]];
  flags.forEach((colors,i) => {
    const x = -.58+.45*i;
    k.beam(white,.012,[x,.81,1],[x,1.62,1]);
    colors.forEach((c,j) => {
      const stripe = surface(8,3,(s,t) => {
        const u = i ? s : (s+j)/3, v = i ? (t+j)/3 : t;
        return [x-u*.31,1.59-.19*v-.04*u,1+.043*Math.sin(6*u)];
      });
      k.part(stripe,c);
    });
  });
  for (const dir of [-1,1]) {
    k.block(0x858d91,dir*2.03,.139,1.08,.43,.22,.47);
    k.block(0x547539,dir*2.03,.26,1.08,.39,.066,.43);
    palm(k,dir*2.03,1.08,dir===-1?1.98:1.55);
  }
  return k.build();
}

// The two wings of the Physics and Mathematics building at Anchieta enclose
// a courtyard. Its white corner tower faces the terracotta entrance plaza.
function faculty() {
  const k = new Kit();
  const plaster = 0xfff9ed, shade = 0xf0ebdf, glass = 0x3c5362;
  k.block(stone,0,-.116,0,4.82,.226,3.98);
  k.block(0xcd8972,0,.013,0,4.85,.055,4.01);
  k.block(0x759051,.65,.065,-.76,3.28,.05,2.13);
  k.block(0xbdb6a4,.72,.07,.17,3.25,.04,.48);
  // One long wing, one short wing and a lower gallery behind each.
  k.block(plaster,-1.62,1.34,-.24,1.03,2.6,3.08);
  k.block(shade,.30,1.14,.873,3.25,2.18,.79);
  k.block(shade,.23,.49,.332,3.24,.84,.42);
  k.block(shade,-.982,.49,-.50,.39,.84,2.19);
  for (const [x,z,w,d,y] of [[-1.62,-.24,1.03,3.08,2.64],[.305,.873,3.25,.79,2.23]]) {
    k.block(0xc8c0ac,x,y,z,w,.03,d);
    for (const side of [-1,1]) {
      k.block(plaster,x+side*w/2,y+.04,z,.037,.13,d);
      k.block(plaster,x,y+.04,z+side*d/2,w,.13,.037);
    }
  }
  k.block(plaster,-1.64,1.37,1.303,1.12,2.72,.19);
  k.part(drum,0xe8e5db,-1.46,2.71,1.02,.216,.13,.216);
  k.part(drum,0x939793,-1.46,2.78,1.02,.162,.024,.162);
  k.block(glass,-1.63,2.34,1.405,.14,.14,.025);
  for (let i=0;i<3;i++) k.block(stone,-1.61,.91-.068*i,1.407,[.45,.29,.55][i],.02,.014);
  k.block(dark,-.962,.305,1.285,.235,.532,.04);
  for (let i=0;i<9;i++) {
    const x = -.88 + i*.323;
    for (let row=0;row<3;row++) {
      const y = .905+row*.504;
      k.block(glass,x,y,1.277,.159,.19,.021);
      k.block(white,x,y,1.294,.014,.194,.015);
      k.block(white,x,y-.106,1.292,.19,.026,.057);
      k.block(glass,x,y,.474,.161,.193,.018);
    }
  }
  k.block(0x75848b,.615,.39,1.278,2.42,.34,.03);
  for(let i=0;i<48;i++) k.block(silver,-.57+i*.051,.39,1.303,.017,.34,.018);
  for(let i=0;i<9;i++) {
    const z = -1.54+i*.282;
    for(let j=0;j<4;j++) {
      k.block(glass,-2.14,.82+j*.48,z,.022,.19,.144);
      k.block(glass,-1.10,.82+j*.48,z,.022,.19,.144);
    }
    if(i%2===0) k.block(white,-1.48,2.71,z,.203,.127,.195);
  }
  for (let i=0;i<4;i++) {
    k.block(0x96a458,-.49+i*.74,.053,1.69,.46,.033,.38);
    palm(k,-.49+i*.74,1.69,1.62+.2*Math.sin(i*1.6));
  }
  for (let i=0;i<6;i++) k.block(0xab6656,2.156,.264,-1.43+i*.31,.125,.48,.097);
  k.block(0xb4685a,2.156,.55,-.65,.15,.117,1.73);
  return k.build();
}

function laptop(k: Kit) {
  const graphite = 0x273342, aluminium = 0xabc0cf;
  k.part(new RoundedBoxGeometry(2.91,.132,1.91,3,.058),aluminium,0,.12,.084);
  k.block(graphite,0,.153,1.039,.52,.021,.005);
  for (const dir of [-1,1]) {
    k.block(graphite,dir*1.453,.118,-.58,.013,.024,.17);
    k.block(graphite,dir*1.453,.118,-.35,.013,.024,.17);
  }
  k.block(graphite,0,.188,-.161,2.53,.014,.951);
  for (let j=0;j<5;j++) {
    for (let i=0;i<14;i++) {
      if (j===4 && i>3 && i<10) continue;
      k.block(0x101927,-1.163+i*.179,.207,-.532+j*.184,.154,.027,.15);
    }
  }
  k.block(0x111823,0,.207,.204,1.043,.027,.15);
  k.block(0x7d94a8,0,.193,.667,.932,.012,.516);
  k.block(0xb5c9d6,0,.203,.667,.911,.01,.5);
  const slope = -.17;
  k.part(new RoundedBoxGeometry(2.93,1.91,.082,3,.04),aluminium,0,1.102,-1.005).rotation.x = slope;
  k.part(new RoundedBoxGeometry(2.91,1.886,.036,3,.018),0x132136,0,1.106,-.961).rotation.x = slope;
  k.block(white,0,1.109,-.938,2.73,1.65,.012).rotation.x = slope;
  k.block(0x5d84ab,0,1.982,-1.092,.034,.034,.013);
}

function display(group: Group, texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  const screen = new Mesh(new PlaneGeometry(2.73,1.65),new MeshBasicMaterial({map:texture}));
  screen.position.set(0,1.112,-.925);
  screen.rotation.x = -.17;
  group.add(screen);
  return group;
}

function virtualCampus(logo?: Texture) {
  const k = new Kit();
  const ceramic = 0xf8f2e7;
  // A small home desk, with the virtual classroom open on the laptop.
  k.part(drum,0x453533,0,-.094,0,2.66,.22,1.90);
  k.part(drum,0xae7350,0,.02,0,2.675,.07,1.918);
  laptop(k);
  for (let i=0;i<2;i++) {
    const y = .108+i*.135;
    k.block(0xffefd7,1.94,y,.16,.598,.102,.859);
    for(const dy of [-.059,.059]) k.block(i?0x2a7195:0x263552,1.94,y+dy,.16,.633,.022,.89);
  }
  k.beam(0xf4b949,.026,[1.78,.347,-.15],[2.07,.347,.46]);
  k.part(drum,ceramic,-1.91,.297,-.557,.24,.477,.24);
  k.part(drum,0x51372b,-1.91,.539,-.557,.217,.015,.217);
  for(let i=0;i<22;i++) {
    const a=i*2.39, d=.215*k.random(), h=.32+.32*k.random();
    k.part(rock,[0x2b7059,0x629952,0x95ac66][i%3],-1.91+d*Math.sin(a),.58+h*.44,-.557+d*Math.cos(a),.09,h*.66,.08)
      .rotation.set(Math.cos(a)*d*4,0,-Math.sin(a)*d*4);
  }
  k.part(drum,ceramic,-1.853,.259,.53,.224,.398,.224);
  k.part(drum,0x43281c,-1.853,.46,.53,.19,.008,.19);
  for(let i=0;i<10;i++){
    const p=(a:number):Point=>[-2.049-.15*Math.sin(a),.27+.124*Math.cos(a),.53];
    k.beam(ceramic,.034,p(i*Math.PI/10),p((i+1)*Math.PI/10));
  }
  const group=k.build();
  if (logo && logo.image instanceof HTMLImageElement) {
    // Fit the supplied wordmark to the screen without stretching the logo.
    const portion = (2.73 / 1.65) / (logo.image.width / logo.image.height);
    logo.repeat.x = portion;
    logo.offset.x = (1 - portion) / 2;
    display(group,logo);
  }
  return group;
}

function notebook() {
  const k = new Kit();
  laptop(k);
  const screen = document.createElement('canvas');
  screen.width = 1000;
  screen.height = 604;
  const ctx = screen.getContext('2d')!;
  const sky = ctx.createRadialGradient(500,350,10,500,350,600);
  sky.addColorStop(0, '#10558d');
  sky.addColorStop(.58, '#0b2251');
  sky.addColorStop(1, '#020a20');
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,1000,604);
  for (let i=0; i<680; i++) {
    const r = k.random() ** 3 * 3;
    ctx.fillStyle = 'rgba(204,239,255,' + k.random() + ')';
    ctx.fillRect(k.random()*1000,k.random()*604,r,r);
  }
  // A luminous wave of data points follows the curvature of the Atlantic.
  for (let row=0; row<48; row++) {
    const u = row/48;
    ctx.fillStyle = 'hsla(' + (185 + 67*u) + ',98%,' + (82-20*u) + '%,.9)';
    for (let x=0; x<1000; x+=6) {
      const y = 266 + u*136 + 102*Math.sin(x*.0064+u*1.82) + 52*Math.cos(x*.012-u*2.6);
      ctx.beginPath();
      ctx.arc(x,y,1.25+k.random()*.95,0,tau);
      ctx.fill();
    }
  }
  return display(k.build(),new CanvasTexture(screen));
}

// Stylised ISS. Two solar wings flank the exposed truss, with the pressurised
// modules running at right angles to it.
function spaceStation() {
  const k = new Kit();
  for (const y of [-.085,.085]) {
    for (const z of [-.08,.08]) k.beam(white,.025,[-3.4,y,z],[3.4,y,z]);
  }
  for (let i=-16; i<16; i++) {
    const a = i*.21;
    k.beam(silver,.026,[a,.085,.08],[a+.21,-.085,.08]);
    k.beam(white,.021,[a,-.085,.08],[a+.21,.085,.08]);
  }
  const module = (x:number,y:number,z:number,length:number,r:number) => {
    k.beam(white,r,[x,y,z-length/2],[x,y,z+length/2]);
    for (const end of [-1,1]) {
      const edge = z + end*length/2;
      k.beam(stone,r*.92,[x,y,edge],[x,y,edge+.07*end]);
      k.beam(silver,r*.74,[x,y,edge+.07*end],[x,y,edge+.14*end]);
    }
  };
  module(0,.01,.44,1.37,.237);
  module(0,.01,-.96,1.08,.189);
  module(0,.01,1.74,.65,.185);
  k.beam(white,.135,[-1.02,0,1.24],[.89,0,1.24]);
  k.beam(silver,.11,[-.6,0,-.66],[.6,0,-.66]);
  for (const sign of [-1,1]) {
    k.block(silver,sign*1.44,.05,0,.53,.42,.49);
    for (let j=0;j<3;j++) k.block(white,sign*(.62+j*.265),-.04,-.73,.24,.055,1.05);
    for (let j=0;j<4;j++) {
      const x = sign*(1.93+.47*j);
      for (const dir of [-1,1]) {
        const z=dir*1.17;
        k.block(0xffcd85,x,.018,z,.435,.048,1.87);
        k.block(j%2 ? 0x203965 : 0x465b91,x,.047,z,.38,.018,1.81);
        k.block(0xc9a465,x,.063,z,.022,.018,1.86);
        for(let i=-4;i<=4;i++) k.block(0xacc6df,x,.064,z+i*.192,.4,.014,.017);
        k.beam(white,.028,[x,0,0],[x,0,dir*.27]);
      }
    }
  }
  k.beam(white,.043,[.48,.08,0],[.68,.74,-.53]);
  k.beam(white,.043,[.68,.74,-.53],[.89,.38,-1.07]);
  k.part(drum,white,-.43,.35,.47,.23,.09,.23).rotation.z = .76;
  const group = k.build();
  group.rotation.z = .31;
  return group;
}

// A single offscreen WebGL context draws the previews and the active model.
export async function createModels() {
  const logo = await new TextureLoader().loadAsync(import.meta.env.BASE_URL + 'orbit/uoc.webp').catch(() => undefined);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const sun = new DirectionalLight(0xffefd9, 2.45);
  sun.position.set(-4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .008;
  sun.shadow.bias = -.00025;
  const rim = new DirectionalLight(0xb9ddff, 2.1);
  rim.position.set(3, 5, -5);
  scene.add(new HemisphereLight(0xd6e8ff,0xa9b8de,1.85), rim);
  const camera = new OrthographicCamera(-1,1,1,-1,.1,60);
  const buildings = [telescope(), palace(), faculty(), virtualCampus(logo), notebook(), spaceStation()];
  // The models stay still while the camera turns, so their light-space depth
  // never changes. Keep each shadow map instead of rebuilding it per frame.
  const lights = buildings.map(() => sun.clone());
  const centers = buildings.map(model => new Box3().setFromObject(model).getCenter(new Vector3()));
  let current = -1;
  function draw(index: number, canvas: HTMLCanvasElement, angle: number, thumbnail = false) {
    if (current !== index) {
      if (current >= 0) scene.remove(buildings[current],lights[current]);
      scene.add(buildings[index],lights[index]);
      current = index;
      renderer.shadowMap.needsUpdate = !lights[index].shadow.map;
    }
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = thumbnail ? 432 : Math.round(canvas.clientWidth * ratio);
    const h = thumbnail ? 352 : Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) {
      renderer.setSize(w,h,false);
    }
    const aspect = w/h;
    const half = Math.max([2.78, 2.94, 2.73, 2.19,1.52,2.92][index], [2.95, 3.22, 3.37, 2.95,1.86,4.35][index]/aspect);
    camera.top = half;
    camera.bottom = -half;
    camera.left = -half*aspect;
    camera.right = half*aspect;
    const azimuth = [.52, -.49, -.58, .38, .11, -.37][index] - angle;
    const focus = centers[index];
    camera.position.set(9*Math.sin(azimuth),[4.12,3.3,4.4,4.15,3.1,10.8][index],9*Math.cos(azimuth)).add(focus);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = false;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(renderer.domElement,0,0);
  }
  return { draw };
}
