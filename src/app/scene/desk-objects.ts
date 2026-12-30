import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ExperienceItem } from '../core/content.model';
import { drawText } from './drawings';
import { createCanvas, createContactShadow, createPageEdges, createPlasterBump, createWood, hash, toTexture } from './surfaces';

export type SectionId = 'home' | 'about' | 'projects' | 'experience' | 'resume' | 'contact';

/** A canvas that can be redrawn at any time and is shown on an object. */
export class Surface {
  readonly context: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;

  constructor(width: number, height: number) {
    const canvas = createCanvas(width, height);
    this.context = canvas.getContext('2d')!;
    this.texture = toTexture(canvas);
  }
}

export interface Desk {
  monitor: Surface;
  photo: Surface;
  resume: Surface;
  phone: Surface;
  /** Meshes that open a section when clicked. */
  clickable: THREE.Object3D[];
}

const material = (color: string, roughness = 0.5, metalness = 0, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });

const roundedBox = (w: number, h: number, d: number, radius = 0.04) =>
  new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w / 2.01, h / 2.01, d / 2.01));

const profile = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 56);

const BRASS = material('#c79443', 0.26, 1);
const ALUMINIUM = material('#c9ccd1', 0.3, 1);

/** Builds the room and every object on the desk. */
export function buildDesk(scene: THREE.Scene, experience: ExperienceItem[]): Desk {
  const desk: Desk = {
    monitor: new Surface(1600, 900),
    photo: new Surface(800, 1000),
    resume: new Surface(1000, 1414),
    phone: new Surface(500, 1040),
    clickable: [],
  };
  const shadowTexture = createContactShadow();

  // ----- helpers -----
  const add = (geometry: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = (x: number, y: number, z: number, turn = 0, lean = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(lean, turn, 0, 'YXZ');
    scene.add(g);
    return g;
  };
  const contactShadow = (x: number, z: number, w: number, d: number, turn = 0, opacity = 0.62) => {
    const mat = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.set(-Math.PI / 2, 0, turn);
    mesh.position.set(x, 0.006, z);
    scene.add(mesh);
  };
  const opens = (object: THREE.Object3D, section: SectionId) =>
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.userData['section'] = section;
        desk.clickable.push(child);
      }
    });

  buildRoom();
  buildMonitor();
  buildKeyboardAndMouse();
  buildPhotoFrame();
  buildBooks();
  buildResume();
  buildPhone();
  buildMug();
  buildLamp();
  buildPlant();
  return desk;

  // ----- objects -----
  function buildRoom(): void {
    const wood = createWood();
    const top = add(
      new THREE.PlaneGeometry(40, 9),
      material('#fff', 0.48, 0, { map: wood.color, bumpMap: wood.bump, bumpScale: 0.7, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
      2, 0, 0.5,
    );
    top.rotation.x = -Math.PI / 2;
    top.castShadow = false;
    add(roundedBox(40, 0.45, 0.2, 0.08), material('#6b3d22', 0.45), 2, -0.23, 5.02);

    for (let i = 0; i < 6; i++) {
      const x = -15 + i * 6.6;
      add(roundedBox(6.5, 3.2, 0.2, 0.05), material('#5a311b', 0.5, 0, { map: wood.color }), x, -2.2, 4.7);
      add(roundedBox(1.5, 0.09, 0.14, 0.04), BRASS, x, -1.35, 4.9);
    }
    add(new THREE.PlaneGeometry(60, 20), material('#24100f', 0.95), 2, -10, 4.5);

    const wall = add(new THREE.PlaneGeometry(60, 30), material('#7c3340', 0.95, 0, { bumpMap: createPlasterBump(), bumpScale: 0.45 }), 2, 8, -4);
    wall.castShadow = false;
  }

  function buildMonitor(): void {
    const g = group(0.7, 0, -2.1);
    add(roundedBox(5.9, 3.5, 0.2, 0.09), ALUMINIUM, 0, 2.75, 0, g);
    add(roundedBox(5.8, 3.4, 0.06, 0.03), material('#0c0c0e', 0.35, 0.2), 0, 2.75, 0.09, g);
    add(roundedBox(0.8, 1.7, 0.12, 0.05), ALUMINIUM, 0, 1, -0.25, g);
    add(roundedBox(2.2, 0.07, 1.5, 0.03), ALUMINIUM, 0, 0.036, -0.1, g);
    const panel = new THREE.PlaneGeometry(5.6, 3.15);
    add(panel, new THREE.MeshBasicMaterial({ map: desk.monitor.texture, toneMapped: false }), 0, 2.77, 0.125, g).castShadow = false;
    add(panel, material('#000', 0.12, 0, { transparent: true, opacity: 0.07 }), 0, 2.77, 0.13, g).castShadow = false;

    const glow = new THREE.PointLight('#fff1e6', 3.5, 7, 2);
    glow.position.set(0.7, 2.4, -0.6);
    scene.add(glow);
    contactShadow(0.7, -2.2, 3.4, 2.4);
    opens(g, 'projects');
  }

  function buildKeyboardAndMouse(): void {
    const g = group(0.5, 0, 0.9);
    add(roundedBox(3.7, 0.12, 1.3, 0.06), ALUMINIUM, 0, 0.07, 0, g);

    const rows = 4;
    const columns = 14;
    const bottomRow: [number, number][] = [[-1.5, 1.6], [-1, 1.6], [0, 6.2], [1.05, 1.6], [1.5, 1.6]];
    const keys = new THREE.InstancedMesh(roundedBox(0.215, 0.09, 0.2, 0.03), material('#f4f2ee', 0.55), rows * columns + bottomRow.length);
    const matrix = new THREE.Matrix4();
    let index = 0;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        keys.setMatrixAt(index++, matrix.makeTranslation(-1.63 + column * 0.25, 0.155, -0.47 + row * 0.235));
      }
    }
    for (const [x, width] of bottomRow) keys.setMatrixAt(index++, matrix.makeScale(width, 1, 1).setPosition(x, 0.155, 0.47));
    keys.castShadow = keys.receiveShadow = true;
    g.add(keys);
    contactShadow(0.5, 0.9, 4.6, 2, 0, 0.5);

    const mouse = add(new THREE.SphereGeometry(0.34, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), material('#f4f2ee', 0.3, 0, { clearcoat: 0.6 }), 2.85, 0.01, 1.05);
    mouse.scale.set(0.78, 0.62, 1.25);
    contactShadow(2.85, 1.05, 0.95, 1.3);
  }

  function buildPhotoFrame(): void {
    const g = group(-4.25, 0.03, -0.9, 0.36, -0.13);
    const back = material('#3a2016', 0.7);
    add(roundedBox(2.5, 3.1, 0.05), back, 0, 1.55, -0.05, g);
    const bars: [number, number, number, number][] = [[2.62, 0.15, 0, 3.07], [2.62, 0.15, 0, 0.03], [0.15, 3.18, -1.235, 1.55], [0.15, 3.18, 1.235, 1.55]];
    for (const [w, h, x, y] of bars) add(roundedBox(w, h, 0.2, 0.05), BRASS, x, y, 0, g);
    add(new THREE.PlaneGeometry(2.36, 2.95), material('#f8f4ec', 0.9), 0, 1.55, 0, g);
    add(new THREE.PlaneGeometry(1.88, 2.35), material('#fff', 0.6, 0, { map: desk.photo.texture }), 0, 1.55, 0.012, g);
    add(new THREE.PlaneGeometry(2.36, 2.95), material('#fff', 0.04, 0, { transparent: true, opacity: 0.08 }), 0, 1.55, 0.05, g).castShadow = false;
    add(roundedBox(0.5, 2.3, 0.05), back, 0, 1.05, -0.5, g).rotation.x = 0.4;
    contactShadow(-4.3, -1.1, 3.1, 1.5, 0.36);
    opens(g, 'about');
  }

  function buildBooks(): void {
    const stack = group(5.2, 0, -1.9, -0.14);
    const pages = material('#fff', 0.95, 0, { map: createPageEdges() });
    let bottom = 0;
    // The oldest item goes at the bottom of the stack.
    [...experience].reverse().forEach((item, i) => {
      const w = 2.6 + hash(i, 4) * 0.4;
      const h = 0.44 + hash(i, 5) * 0.12;
      const d = 1.9 + hash(i, 6) * 0.2;
      const book = new THREE.Group();
      book.position.y = bottom;
      book.rotation.y = (hash(i, 8) - 0.5) * 0.16;
      stack.add(book);
      bottom += h;

      const cover = material(item.color, 0.62, 0, { sheen: 0.4 });
      add(roundedBox(w, 0.045, d, 0.02), cover, 0, 0.023, 0, book);
      add(roundedBox(w, 0.045, d, 0.02), cover, 0, h - 0.023, 0, book);
      add(roundedBox(w, h, 0.06, 0.025), cover, 0, h / 2, d / 2 - 0.03, book);
      add(new THREE.BoxGeometry(w - 0.14, h - 0.09, d - 0.14), pages, 0, h / 2, -0.03, book);

      const spine = new Surface(900, 150);
      spine.context.fillStyle = item.color;
      spine.context.fillRect(0, 0, 900, 150);
      spine.context.fillStyle = '#f3d9a0';
      spine.context.fillRect(30, 0, 8, 150);
      spine.context.fillRect(862, 0, 8, 150);
      drawText(spine.context, item.spine, 450, 106, { size: 92, color: '#fff3d8', weight: 700, align: 'center', font: 'Tahoma, sans-serif' });
      add(new THREE.PlaneGeometry(w - 0.1, h - 0.08), material('#fff', 0.6, 0, { map: spine.texture }), 0, h / 2, d / 2 + 0.004, book).castShadow = false;
    });
    contactShadow(5.2, -1.9, 4.4, 3.3);
    opens(stack, 'experience');
  }

  function buildResume(): void {
    const g = group(4.55, 0.03, 1.75, -0.2);
    const sheet = new THREE.PlaneGeometry(2.1, 2.97, 24, 24);
    const position = sheet.attributes['position'];
    // Lift one corner a little, like real paper.
    for (let i = 0; i < position.count; i++) {
      const right = Math.max(0, (position.getX(i) - 0.5) / 0.55) ** 2;
      const near = Math.max(0, -position.getY(i) / 1.48);
      position.setZ(i, 0.09 * right * near);
    }
    sheet.computeVertexNormals();
    add(sheet, material('#fff', 0.85, 0, { map: desk.resume.texture, side: THREE.DoubleSide }), 0, 0.02, 0, g).rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(2.1, 0.03, 2.97), material('#efe9df', 0.9), -0.05, 0, 0.03, g).rotation.y = 0.05;
    contactShadow(4.55, 1.75, 2.7, 3.6, -0.2, 0.42);

    const pen = new THREE.Group();
    pen.position.set(1.38, 0.09, -0.1);
    pen.rotation.set(Math.PI / 2, 0, 0.25);
    g.add(pen);
    add(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 24), material('#1a1214', 0.18, 0.1, { clearcoat: 1 }), 0, 0, 0, pen);
    add(new THREE.CylinderGeometry(0.063, 0.063, 0.1, 24), BRASS, 0, 0.05, 0, pen);
    add(new THREE.ConeGeometry(0.055, 0.24, 24), BRASS, 0, 0.87, 0, pen);
    opens(g, 'resume');
  }

  function buildPhone(): void {
    const g = group(-1.75, 0, 1.35, 0.3);
    const phone = new THREE.Group();
    phone.position.set(0, 0.12, 0);
    phone.rotation.x = -0.32;
    g.add(phone);
    add(roundedBox(0.98, 2.02, 0.09, 0.045), material('#1b1b1f', 0.2, 0.8), 0, 1.01, 0, phone);
    add(new THREE.PlaneGeometry(0.92, 1.914), new THREE.MeshBasicMaterial({ map: desk.phone.texture, toneMapped: false, transparent: true }), 0, 1.01, 0.048, phone).castShadow = false;
    add(roundedBox(0.8, 0.1, 0.9, 0.04), BRASS, 0, 0.05, -0.2, g);
    add(roundedBox(0.8, 0.12, 0.07, 0.03), BRASS, 0, 0.14, 0.13, g);
    add(roundedBox(0.5, 1.2, 0.06, 0.03), BRASS, 0, 0.6, -0.32, g).rotation.x = -0.32;
    contactShadow(-1.8, 1.15, 1.7, 1.7);
    opens(g, 'contact');
  }

  function buildMug(): void {
    const g = group(2.75, 0, -0.45);
    const ceramic = material('#f5efe4', 0.25, 0, { clearcoat: 0.7, side: THREE.DoubleSide });
    add(profile([[0, 0], [0.36, 0], [0.42, 0.05], [0.44, 0.9], [0.41, 0.93], [0.38, 0.9], [0.37, 0.12], [0, 0.1]]), ceramic, 0, 0, 0, g);
    add(new THREE.TorusGeometry(0.25, 0.055, 16, 40, Math.PI), ceramic, 0.42, 0.48, 0, g).rotation.z = -Math.PI / 2;
    add(new THREE.CircleGeometry(0.375, 48), material('#2a1208', 0.12), 0, 0.76, 0, g).rotation.x = -Math.PI / 2;
    contactShadow(2.75, -0.45, 1.3, 1.3);
  }

  function buildLamp(): void {
    const g = group(8.4, 0, -2);
    add(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 56), BRASS, 0, 0.06, 0, g);
    add(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 20), BRASS, 0, 2.1, 0, g);
    const shade = material('#fff0d2', 0.9, 0, { side: THREE.DoubleSide, emissive: '#ffb95e', emissiveIntensity: 0.75 });
    add(new THREE.CylinderGeometry(0.75, 1.25, 1.35, 64, 1, true), shade, 0, 4.4, 0, g).castShadow = false;
    const bulb = new THREE.PointLight('#ffb45c', 15, 12, 2);
    bulb.position.set(0, 4.2, 0);
    g.add(bulb);
    contactShadow(8.4, -2, 2.2, 2.2);
  }

  function buildPlant(): void {
    const g = group(-7.6, 0, -2.3);
    add(profile([[0, 0], [0.62, 0], [0.85, 1.25], [0.78, 1.25], [0.7, 1.1], [0, 1.1]]), material('#e9dfd0', 0.7, 0, { side: THREE.DoubleSide }), 0, 0, 0, g);

    const leaf = new THREE.PlaneGeometry(0.62, 2.3, 8, 24);
    const position = leaf.attributes['position'];
    // Taper each leaf to a point and bend it outwards.
    for (let i = 0; i < position.count; i++) {
      const along = (position.getY(i) + 1.15) / 2.3;
      const x = position.getX(i) * Math.sin(Math.PI * Math.min(1, along * 0.9 + 0.1)) ** 0.8;
      position.setXYZ(i, x, along * 2.3 * (1 - 0.24 * along * along), along * along * 1.25 + Math.abs(x) * 0.35);
    }
    leaf.computeVertexNormals();
    const greens = ['#3f7a3c', '#2d6338'].map((color) => material(color, 0.5, 0, { side: THREE.DoubleSide }));
    for (let i = 0; i < 19; i++) {
      const mesh = add(leaf, greens[i % 2], 0, 1.05, 0, g);
      mesh.rotation.set(-0.5 + 0.75 * hash(i, 2), i * 2.4, 0, 'YXZ');
      mesh.scale.setScalar(0.75 + 0.55 * hash(i, 7));
    }
    contactShadow(-7.6, -2.3, 2.6, 2.6);
  }
}
