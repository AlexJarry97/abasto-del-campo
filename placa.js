// Modelo ilustrativo. Centímetros, plano medio del circuito en Z=0.
// userData.ports contiene los puntos de conexión en coordenadas locales.
const pitch = 0.254;
const black = 0x171d25, resin = 0x272e35, tin = 0xc7cdd0, steel = 0x899398;
const gold = 0xe2af58, ceramic = 0xc49b73;
const round = n => Math.round(n * 1000) / 1000;

function outline(points, path) {
  points.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
  path.closePath();
  return path;
}

function rounded(T, width, height, r) {
  const x = width / 2, y = height / 2, shape = new T.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  return shape;
}

// Un solo mapa de color por circuito. El dibujo utiliza los mismos ejes que la geometría.
function ink(T, width, height, bg, draw) {
  const scale = 200;
  const c = globalThis.document?.createElement('canvas');
  if (!c) return null;
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(scale, scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  function text(s, x, y, size, color = '#f6fbff', angle = 0) {
    ctx.save();
    ctx.translate(x, -y);
    ctx.rotate(-angle);
    ctx.scale(0.01, 0.01);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(size * 100) + 'px Arial, sans-serif';
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  function line(points, color = '#dbeef5', thickness = 0.015) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y));
    ctx.stroke();
  }
  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, -y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  draw({ text, line, dot });
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function components(T, name) {
  const group = new T.Group(), batches = new Map();
  group.name = name;
  const ports = group.userData.ports = {};
  const matte = new T.MeshStandardMaterial({ roughness: 0.59 });
  const metal = new T.MeshStandardMaterial({ metalness: 0.56, roughness: 0.32 });
  const geometries = new Map();
  const transform = new T.Object3D();

  // Agrupar patillas, terminales y cuerpos por geometría y acabado.
  function part(sides, x, y, z, w, h, d, color, mat, angle = 0, axial = false) {
    if (!geometries.has(sides)) {
      geometries.set(sides, sides
        ? new T.CylinderGeometry(0.5, 0.5, 1, sides).rotateX(Math.PI / 2)
        : new T.BoxGeometry(1, 1, 1));
    }
    const key = sides + '/' + mat.id;
    if (!batches.has(key)) batches.set(key, { geometry: geometries.get(sides), mat, items: [] });
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, axial ? -Math.PI / 2 : 0, angle);
    transform.updateMatrix();
    batches.get(key).items.push([transform.matrix.clone(), color]);
  }
  const box = (x, y, z, w, h, d, color, mat = matte, angle) =>
    part(0, x, y, z, w, h, d, color, mat, angle);
  const disc = (x, y, z, diameter, depth, color, mat = metal, sides = 24, axial = false) =>
    part(sides, x, y, z, diameter, diameter, depth, color, mat, 0, axial);

  function mesh(geometry, options, x, y, z) {
    const obj = new T.Mesh(geometry, new T.MeshStandardMaterial(options));
    obj.position.set(x, y, z);
    obj.castShadow = !options.transparent;
    obj.receiveShadow = true;
    group.add(obj);
    return obj;
  }
  function slab(shape, depth, options, x, y, z, bevel = 0) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth, curveSegments: 6, bevelEnabled: !!bevel, bevelSegments: 2,
      bevelThickness: bevel, bevelSize: bevel
    });
    return mesh(geo, options, x, y, z);
  }
  function pcb(shape, w, h, bg, draw) {
    const map = ink(T, w, h, bg, draw);
    const obj = slab(shape, 0.16, { color: map ? 0xffffff : bg, map, roughness: 0.48 }, 0, 0, -0.08);
    const { position, normal, uv } = obj.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      if (normal.getZ(i) > 0.99) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
      else uv.setXY(i, 0.01, 0.01);
    }
  }
  function chipLabel(x, y, z, w, h, label, size) {
    const map = ink(T, w, h, '#282f35', ({ text }) => text(label, 0, 0, size, '#bdc2c1'));
    if (map) mesh(new T.PlaneGeometry(w, h), { map, roughness: 0.65 }, x, y, z);
  }
  function solder(x, y) {
    disc(x, y, -0.103, 0.157, 0.05, tin);
    box(x, y, -0.133, 0.056, 0.056, 0.072, steel, metal);
  }
  function pin(x, y, height, label) {
    if (label) ports[label] = [round(x), round(y), height];
    box(x, y, 0.203, 0.238, 0.238, 0.245, black);
    box(x, y, (0.31 + height) / 2, 0.06, 0.06, height - 0.31, gold, metal);
    solder(x, y);
  }
  function smd(x, y, color = ceramic, angle = 0) {
    box(x, y, 0.13, 0.23, 0.106, 0.083, tin, metal, angle);
    box(x, y, 0.138, 0.135, 0.111, 0.095, color, matte, angle);
  }
  function chip(x, y, count, spacing, width, height, z) {
    const top = z + 0.165;
    box(x, y, z + 0.08, width, height, 0.17, resin);
    disc(x - width / 2 + 0.09, y - height / 2 + 0.085, top, 0.075, 0.009, black, matte);
    for (let i = 0; i < count; i++) {
      const px = x + (i - (count - 1) / 2) * spacing;
      for (const side of [-1, 1]) {
        const py = y + side * (height / 2 + 0.075);
        box(px, py - side * 0.042, z + 0.056, 0.062, 0.115, 0.042, tin, metal);
        box(px, py, (z + 0.14) / 2, 0.062, 0.043, z - 0.035, steel, metal);
        box(px, py + side * 0.048, 0.108, 0.073, 0.14, 0.049, tin, metal);
        if (spacing === pitch) solder(px, py);
      }
    }
    return top;
  }
  function finish() {
    for (const { geometry, mat, items } of batches.values()) {
      const batch = new T.InstancedMesh(geometry, mat, items.length);
      items.forEach(([matrix, color], i) => {
        batch.setMatrixAt(i, matrix);
        batch.setColorAt(i, new T.Color(color));
      });
      batch.castShadow = batch.receiveShadow = true;
      group.add(batch);
    }
    return group;
  }
  return { ports, box, disc, slab, pcb, chip, chipLabel, solder, pin, smd, finish, metal, matte };
}

function usbAndPower(T, { ports, slab, box, disc, solder, metal, matte }) {
  // Perfil trapezoidal hueco USB-B, con lengüeta y cuatro contactos.
  const section = (w, h, c) => [[-h, -w], [-h, w], [h - c, w], [h, w - c], [h, c - w], [h - c, -w]];
  const shell = outline(section(0.61, 0.54, 0.19), new T.Shape());
  shell.holes.push(outline(section(0.565, 0.495, 0.16), new T.Path()));
  slab(shell, 1.64, { color: tin, metalness: 0.67, roughness: 0.26 }, -2.35, 0.84, 0.64, 0.01)
    .rotation.y = -Math.PI / 2;
  box(-2.92, 0.84, 0.64, 1.15, 1.075, 0.91, resin);
  box(-3.66, 0.84, 0.64, 0.52, 0.68, 0.32, 0xeee9dc);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      box(-3.69, 0.84 + s * 0.17, 0.64 + t * 0.165, 0.38, 0.087, 0.022, gold, metal);
      solder(-2.53 + t * 0.12, 0.84 + s * 0.16);
    }
    box(-3.47, 0.84 + s * 0.177, 1.194, 0.39, 0.092, 0.014, steel, metal);
    box(-3.47, 0.84 + s * 0.177, 1.201, 0.25, 0.058, 0.014, tin, metal);
    box(-2.72, 0.84 + s * 0.269, 1.192, 0.12, 0.044, 0.009, resin);
  }
  ports.USB = [-4, 0.84, 0.64];

  box(-2.76, -1.76, 0.62, 0.94, 0.91, 1.07, black);
  box(-2.924, -1.76, 0.211, 1.21, 0.905, 0.23, black);
  const barrel = new T.Shape();
  barrel.absarc(0, 0, 0.438, 0, Math.PI * 2);
  const bore = new T.Path();
  bore.absarc(0, 0, 0.292, 0, Math.PI * 2, true);
  barrel.holes.push(bore);
  slab(barrel, 0.449, { color: resin, roughness: 0.44 }, -3.19, -1.76, 0.65, 0.011)
    .rotation.y = -Math.PI / 2;
  disc(-3.242, -1.76, 0.65, 0.578, 0.025, 0x070a0c, matte, 24, true);
  disc(-3.418, -1.76, 0.65, 0.205, 0.37, tin, metal, 24, true);
  ports.DC = [-3.65, -1.76, 0.65];
}

export function placa(T) {
  const parts = components(T, 'Arduino UNO');
  const { ports, box, disc, slab, pcb, chip, chipLabel, solder, pin, smd, metal, matte } = parts;
  const holes = [[-2.055, 2.36], [-1.979, -2.357], [3.03, 1.52], [3.03, -1.27]];
  const headers = [
    [2.85, 2.41, ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7']],
    [0.666, 2.41, ['D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'GND2', 'AREF', 'SDA', 'SCL']],
    [2.85, -2.41, ['A5', 'A4', 'A3', 'A2', 'A1', 'A0']],
    [1.072, -2.41, ['VIN', 'GND1', 'GND', '5V', '3V3', 'RESET', 'IOREF', 'NC']]
  ];
  const board = outline([
    [-3.43, -2.57], [-3.33, -2.67], [3.17, -2.67], [3.43, -2.41],
    [3.43, 1.85], [3.18, 2.10], [3.18, 2.57], [3.08, 2.67], [-3.33, 2.67], [-3.43, 2.57]
  ], new T.Shape());
  const acrylic = rounded(T, 7.46, 5.96, 0.28);
  for (const [x, y] of holes) {
    for (const shape of [board, acrylic]) {
      const cut = new T.Path();
      cut.absarc(x, y, 0.151, 0, Math.PI * 2, true);
      shape.holes.push(cut);
    }
    disc(x, y, -0.39, 0.47, 0.62, gold, metal, 6);
    disc(x, y, -0.41, 0.26, 1.05, steel);
    disc(x, y, 0.101, 0.485, 0.045, steel);
    disc(x, y, 0.17, 0.397, 0.106, tin);
    for (const a of [0.6, 0.6 + Math.PI / 2]) box(x, y, 0.223, 0.256, 0.045, 0.01, black, matte, a);
  }
  slab(acrylic, 0.21, {
    color: 0xaadee8, transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.21,
    side: T.DoubleSide
  }, 0, 0, -0.93, 0.02);

  pcb(board, 6.86, 5.34, '#0877a6', ({ text, line, dot }) => {
    for (const [start, y, labels] of headers) {
      const sign = Math.sign(y), end = start - (labels.length - 1) * pitch;
      labels.forEach((label, i) => {
        const x = start - i * pitch;
        const dx = y > 0 ? -0.48 : -0.165;
        const turn = sign * (1.4 - (i % 4) * 0.065);
        line([[x, y], [x, turn], [x + dx, turn - sign * Math.abs(dx)], [x + dx, -0.99]], '#1484af', 0.032);
        dot(x + dx, turn - sign * Math.abs(dx), 0.04, '#08668e');
        dot(x + dx, turn - sign * Math.abs(dx), 0.021, '#55a7c3');
        const short = label.replace(/^D(\d+)/, '$1').replace(/^GND\d$/, 'GND');
        text(short, x, sign * (short.length > 2 ? 2.011 : 2.023),
          short.length > 4 ? 0.1 : 0.116, '#fff', short.length > 2 ? Math.PI / 2 : 0);
      });
      line([[end - 0.126, sign * 2.23], [start + 0.126, sign * 2.23]]);
    }
    for (let i = 0; i < 8; i++) {
      const x = -1.97 + 0.112 * i;
      line([[x, 1.82], [x, 0.68], [x + 0.88, -0.2], [x + 0.88, -0.8]], '#0c638b', 0.024);
    }
    for (const [x, y] of holes) dot(x, y, 0.257, '#ded9be');
    line([[-1.0, -0.45], [2.58, -0.45], [2.58, -1.56], [-1.0, -1.56], [-1.0, -0.45]]);
    text('DIGITAL  (PWM ~)', 0.59, 1.78, 0.125);
    text('ANALOG IN', 2.22, -1.825, 0.137);
    text('POWER', 0.17, -1.716, 0.128);
    text('RESET', -2.96, 1.61, 0.108);
    text('ICSP', 3.055, 0.57, 0.11);
    text('ON', 2.58, 1.68, 0.12);
    const loop = [];
    for (let i = 0; i <= 96; i++) {
      const t = i * Math.PI / 48;
      loop.push([0.916 + 0.655 * Math.sin(t), 1.004 + 0.285 * Math.sin(2 * t)]);
    }
    line(loop, '#ffffff', 0.091);
    text('−', 0.5, 0.993, 0.32);
    text('+', 1.335, 0.99, 0.32);
    text('ARDUINO', 0.91, 0.453, 0.234);
    dot(2.142, 0.907, 0.424, '#f3fafb');
    dot(2.142, 0.907, 0.39, '#0877a6');
    text('UNO', 2.142, 0.907, 0.272);
    for (const [s, y] of [['L', 1.184], ['TX', 0.874], ['RX', 0.564]]) text(s, -0.142, y, 0.118);
  });

  for (const [start, y, labels] of headers) {
    const mid = start - (labels.length - 1) * pitch / 2;
    box(mid, y, 0.485, labels.length * pitch, 0.255, 0.81, black);
    labels.forEach((label, i) => {
      const x = start - i * pitch;
      ports[label] = [round(x), y, 0.94];
      box(x, y, 0.911, 0.244, 0.25, 0.055, resin);
      box(x, y, 0.938, 0.151, 0.151, 0.008, steel, metal);
      box(x, y, 0.942, 0.127, 0.127, 0.008, 0x070a0e);
      solder(x, y);
    });
  }
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 2; j++) {
      pin(2.922 + j * pitch, 0.01 + i * pitch, 0.845);
      pin(-1.868 + i * pitch, 1.461 + j * pitch, 0.845);
    }
  }
  usbAndPower(T, parts);
  // Pulsador, regulador y dos condensadores electrolíticos.
  box(-2.937, 2.077, 0.2, 0.644, 0.628, 0.24, steel, metal);
  disc(-2.937, 2.077, 0.378, 0.354, 0.155, 0xdc3936, matte);
  box(-2.86, -0.558, 0.125, 0.74, 0.453, 0.083, tin, metal);
  box(-2.897, -0.558, 0.235, 0.459, 0.525, 0.244, black);
  for (const i of [-1, 0, 1]) box(-2.565, -0.558 + i * 0.176, 0.163, 0.299, 0.097, 0.109, tin, metal);
  for (const y of [-1.199, -1.906]) {
    box(-1.392, y, 0.144, 0.62, 0.642, 0.115, black);
    disc(-1.392, y, 0.543, 0.59, 0.716, steel);
    disc(-1.392, y, 0.883, 0.604, 0.084, tin);
    for (const a of [0.42, 0.42 + Math.PI / 2]) box(-1.392, y, 0.926, 0.4, 0.017, 0.008, steel, metal, a);
  }
  // Microcontrolador DIP-28 y circuito USB.
  box(0.796, -1.0, 0.18, 3.525, 0.85, 0.186, black);
  const top = chip(0.796, -1, 14, pitch, 3.483, 0.683, 0.271);
  chipLabel(0.8, -1.0, top + 0.003, 2.89, 0.45, 'ATMEGA328P-PU', 0.182);
  const angle = Math.PI / 4;
  box(-1.59, 0.801, 0.186, 0.665, 0.665, 0.186, resin, matte, angle);
  for (let side = 0; side < 4; side++) {
    const a = angle + side * Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const v = (i - 3.5) * 0.073;
      box(-1.59 + 0.38 * Math.cos(a) - v * Math.sin(a), 0.801 + 0.38 * Math.sin(a) + v * Math.cos(a),
        0.14, 0.157, 0.043, 0.105, tin, metal, a);
    }
  }
  slab(rounded(T, 0.684, 0.301, 0.148), 0.136, { color: tin, metalness: 0.5, roughness: 0.28 },
    -1.157, 0.002, 0.114, 0.025);
  for (let i = 0; i < 5; i++) {
    smd(-2.185 + i * 0.22, -0.538, i % 2 ? ceramic : black, Math.PI / 2);
    smd(-0.634 + i * 0.224, -0.022, i % 2 ? black : ceramic, Math.PI / 2);
  }
  for (const x of [0.646, 1.012, 1.756, 2.122, 2.488]) smd(x, -0.158, x < 1.5 ? black : ceramic);
  for (const [x, y, color] of [[2.228, 1.68, 0x73fd70], [-0.464, 1.184, 0xffb629],
    [-0.464, 0.874, 0xff8c32], [-0.464, 0.564, 0xf3bf75]]) {
    box(x, y, 0.142, 0.266, 0.142, 0.11, tin, metal);
    const led = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: y > 1 ? 0.81 : 0.18 });
    box(x, y, 0.191, 0.171, 0.137, 0.081, color, led);
  }
  return parts.finish();
}

export function hx711(T) {
  const parts = components(T, 'HX711');
  const { pcb, pin, chip, chipLabel, box, smd, metal } = parts;
  const rows = [
    [-1.47, ['E+', 'E-', 'A-', 'A+', 'B-', 'B+']],
    [1.47, ['VCC', 'DT', 'SCK', 'GND']]
  ];
  for (const [x, labels] of rows) {
    labels.forEach((label, i) => pin(x, ((labels.length - 1) / 2 - i) * pitch, 0.76, label));
  }
  pcb(rounded(T, 3.4, 2.1, 0.071), 3.4, 2.1, '#12714f', ({ text, line, dot }) => {
    for (const [x, labels] of rows) {
      const sign = Math.sign(x);
      labels.forEach((label, i) => {
        const y = ((labels.length - 1) / 2 - i) * pitch;
        const bend = 0.978 - i * 0.063;
        line([[x, y], [sign * bend, y], [sign * (bend - 0.17), y - 0.17], [0, y - 0.17]], '#23865b', 0.042);
        dot(x, y, 0.117, '#cdb980');
        text(label, x - sign * 0.339, y, 0.128);
      });
    }
    line([[-0.514, -0.628], [0.832, -0.628], [0.832, 0.413], [-0.514, 0.413], [-0.514, -0.628]]);
    text('HX711', -0.89, 0.843, 0.213);
    text('ADC', 1.159, 0.797, 0.138);
    text('24 BIT', 1.123, -0.822, 0.128);
  });
  const top = chip(0.155, -0.098, 8, 0.127, 1.071, 0.545, 0.139);
  chipLabel(0.157, -0.093, top + 0.002, 0.738, 0.321, 'HX711', 0.153);
  for (let i = 0; i < 5; i++) {
    smd(-0.366 + 0.257 * i, 0.703, i % 2 ? black : ceramic, Math.PI / 2);
    smd(-0.693 + 0.311 * i, -0.79, i % 3 ? ceramic : black);
  }
  box(-0.755, 0.247, 0.153, 0.19, 0.331, 0.144, resin);
  for (const side of [-1, 1]) box(-0.877, 0.247 + side * 0.107, 0.13, 0.121, 0.062, 0.089, tin, metal);
  box(-0.622, 0.247, 0.13, 0.112, 0.062, 0.089, tin, metal);
  smd(-0.772, -0.122, black);
  smd(-0.772, -0.363);
  return parts.finish();
}
