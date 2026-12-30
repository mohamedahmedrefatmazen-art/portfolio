import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ExperienceItem, Lang, Project, SiteContent } from '../core/content.model';
import { buildDesk, Desk, SectionId, Surface } from './desk-objects';
import { drawCover, drawNameCard, drawPhone, drawProjectScreen, drawResume, FONT } from './drawings';

/** One camera position per page section. */
interface CameraStop {
  section: SectionId;
  target: THREE.Vector3;
  /** Direction from the target to the camera. */
  direction: THREE.Vector3;
  /** Size of the area that must stay visible beside the text. */
  width: number;
  height: number;
}

const stop = (section: SectionId, target: [number, number, number], direction: [number, number, number], width: number, height: number): CameraStop => ({
  section,
  target: new THREE.Vector3(...target),
  direction: new THREE.Vector3(...direction).normalize(),
  width,
  height,
});

const STOPS: CameraStop[] = [
  stop('home', [1, 2, -1], [-0.06, 0.2, 1], 12.4, 5.6),
  stop('about', [-4.25, 1.6, -0.9], [0.3, 0.1, 1], 3.6, 4),
  stop('projects', [0.7, 2.75, -2], [0, 0.03, 1], 6.3, 3.9),
  stop('experience', [5.2, 1, -1], [-0.12, 0.24, 1], 4, 3),
  stop('resume', [4.6, 0, 1.75], [-0.1, 1.5, 1], 3.2, 3.4),
  stop('contact', [-1.75, 1.1, 1.35], [0.24, 0.18, 1], 2, 2.9),
];

const PHONE_WIDTH = 760;

export class DeskScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  private readonly desk: Desk;
  private readonly raycaster = new THREE.Raycaster();
  private readonly listeners = new AbortController();
  private readonly resizeObserver = new ResizeObserver(() => this.resize());
  private readonly images = new Map<string, Promise<ImageBitmap>>();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private width = 1;
  private height = 1;
  private frameId = 0;
  private needsRender = true;

  // Each value eases towards its goal on every frame.
  private readonly now = { stop: 0, x: 0, y: 0, side: 1 };
  private readonly goal = { stop: 0, x: 0, y: 0, side: 1 };

  private content?: SiteContent;
  private lang: Lang = 'en';
  private project?: Project;

  constructor(private readonly canvas: HTMLCanvasElement, experience: ExperienceItem[]) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Nothing on the desk moves, so the shadows are rendered only once.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.scene.background = new THREE.Color('#3a111b');
    const generator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    generator.dispose();

    this.addWindowLight();
    this.desk = buildDesk(this.scene, experience);

    const timeout = new Promise((resolve) => setTimeout(resolve, 2500));
    const fonts = Promise.all([400, 600, 700].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`, 'Aم'))).catch(() => undefined);
    void Promise.race([fonts, timeout]).then(() => this.redraw());

    this.listen();
    this.resize();
    this.now.stop = this.goal.stop;
    this.frame();
  }

  showContent(content: SiteContent, lang: Lang): void {
    this.content = content;
    this.lang = lang;
    this.goal.side = lang === 'ar' ? -1 : 1;
    this.redraw();
  }

  showProject(project: Project): void {
    this.project = project;
    this.drawMonitor();
  }

  destroy(): void {
    cancelAnimationFrame(this.frameId);
    this.listeners.abort();
    this.resizeObserver.disconnect();
    this.renderer.dispose();
  }

  // ---------- Drawn surfaces ----------

  private redraw(): void {
    if (!this.content) return;
    const { photo, resume, phone } = this.desk;
    drawNameCard(photo.context, this.lang);
    drawResume(resume.context, this.content);
    drawPhone(phone.context, this.lang);
    for (const surface of [photo, resume, phone]) this.refresh(surface);

    const source = this.content.photo;
    if (source) void this.drawImage(photo, source, () => this.content?.photo === source);
    this.drawMonitor();
  }

  private drawMonitor(): void {
    const project = this.project;
    if (!project) return;
    drawProjectScreen(this.desk.monitor.context, project);
    this.refresh(this.desk.monitor);
    if (project.image) void this.drawImage(this.desk.monitor, project.image, () => this.project === project);
  }

  private async drawImage(surface: Surface, source: string, isCurrent: () => boolean): Promise<void> {
    try {
      const image = await this.loadImage(source);
      if (!isCurrent()) return;
      drawCover(surface.context, image);
      this.refresh(surface);
    } catch {
      console.warn(`Could not load "${source}". Check the path in content.json.`);
    }
  }

  private loadImage(source: string): Promise<ImageBitmap> {
    let image = this.images.get(source);
    if (!image) {
      image = fetch(source).then(async (response) => {
        if (!response.ok) throw new Error(response.statusText);
        return createImageBitmap(await response.blob());
      });
      this.images.set(source, image);
    }
    return image;
  }

  private refresh(surface: Surface): void {
    surface.texture.needsUpdate = true;
    this.needsRender = true;
  }

  // ---------- Light ----------

  /** Sunlight passing through a real window shape, which draws the panes on the wall and desk. */
  private addWindowLight(): void {
    const sun = new THREE.DirectionalLight('#ffdfb4', 5.4);
    sun.position.set(-11, 12, 13);
    sun.target.position.set(1.4, 1.4, -2);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 45 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 4;
    this.scene.add(sun, sun.target);

    const rectangle = (x: number, y: number, w: number, h: number) =>
      [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => new THREE.Vector2(a, b));
    const shape = new THREE.Shape(rectangle(-30, -30, 60, 60));
    for (let column = 0; column < 3; column++) {
      for (let row = 0; row < 2; row++) shape.holes.push(new THREE.Path(rectangle(-5.7 + column * 3.9, -3.8 + row * 3.95, 3.6, 3.65)));
    }
    // Invisible to the camera, but it still casts a shadow.
    const frame = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    frame.castShadow = true;
    frame.position.copy(sun.position).lerp(sun.target.position, 0.25);
    frame.lookAt(sun.target.position);
    this.scene.add(frame);

    const fill = new THREE.DirectionalLight('#ffd7d0', 0.55);
    fill.position.set(8, 7, 12);
    this.scene.add(fill);
  }

  // ---------- Camera ----------

  private get isPhone(): boolean {
    return this.width <= PHONE_WIDTH;
  }

  /** Distance at which the stop's area fits in the part of the screen the text leaves free. */
  private distance({ width, height }: CameraStop): number {
    const view = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 2;
    const freeWidth = this.isPhone ? 0.94 : 0.56;
    const freeHeight = this.isPhone ? 0.44 : 0.84;
    return Math.max(height / (view * freeHeight), width / (view * (this.width / this.height) * freeWidth));
  }

  private cameraPosition(at: CameraStop): THREE.Vector3 {
    return at.target.clone().addScaledVector(at.direction, this.distance(at));
  }

  private updateGoalFromScroll(): void {
    const middle = innerHeight / 2;
    const centers = STOPS.map(({ section }) => {
      const box = document.getElementById(section)?.getBoundingClientRect();
      return box ? box.top + box.height / 2 : Infinity;
    });
    let position = 0;
    for (let i = 0; i < centers.length - 1; i++) {
      if (middle >= centers[i]) position = i + Math.min(1, (middle - centers[i]) / (centers[i + 1] - centers[i]));
    }
    this.goal.stop = position;
  }

  private readonly frame = (): void => {
    this.frameId = requestAnimationFrame(this.frame);
    const { now, goal } = this;
    const remaining = Math.abs(goal.stop - now.stop) + Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) + Math.abs(goal.side - now.side);
    if (remaining < 0.0008 && !this.needsRender) return;
    this.needsRender = false;

    const ease = this.reducedMotion ? 1 : 0.085;
    now.stop += (goal.stop - now.stop) * ease;
    now.side += (goal.side - now.side) * ease;
    now.x += (goal.x - now.x) * 0.06;
    now.y += (goal.y - now.y) * 0.06;
    this.placeCamera();
    this.renderer.render(this.scene, this.camera);
  };

  private placeCamera(): void {
    const { now, camera } = this;
    const index = Math.min(STOPS.length - 2, Math.floor(now.stop));
    const from = STOPS[index];
    const to = STOPS[index + 1];
    // Rest a little at each stop, then travel in a small arc to the next one.
    const progress = THREE.MathUtils.smoothstep(now.stop - index, 0.12, 0.88);
    const arc = Math.sin(progress * Math.PI);

    const target = from.target.clone().lerp(to.target, progress);
    camera.position.copy(this.cameraPosition(from)).lerp(this.cameraPosition(to), progress);
    camera.position.y += arc * 1.1;
    camera.position.z += arc * 1.6;

    const parallax = camera.position.distanceTo(target) / 9;
    camera.position.x += now.x * 0.45 * parallax;
    camera.position.y = Math.max(0.5, camera.position.y - now.y * 0.25 * parallax);
    camera.lookAt(target);

    // Shift the picture away from the text: sideways on wide screens, upwards on phones.
    const offsetX = this.isPhone ? 0 : -this.width * 0.215 * now.side;
    const offsetY = this.isPhone ? this.height * 0.23 : 0;
    camera.setViewOffset(this.width, this.height, offsetX, offsetY, this.width, this.height);
  }

  private resize(): void {
    this.width = document.documentElement.clientWidth;
    this.height = this.canvas.clientHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.isPhone ? 1.75 : 2));
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.updateGoalFromScroll();
    this.needsRender = true;
  }

  // ---------- Input ----------

  private listen(): void {
    const { signal } = this.listeners;
    addEventListener('scroll', () => this.updateGoalFromScroll(), { signal, passive: true });
    addEventListener('resize', () => this.resize(), { signal });
    addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      if (!this.reducedMotion) {
        this.goal.x = (event.clientX / this.width) * 2 - 1;
        this.goal.y = (event.clientY / this.height) * 2 - 1;
      }
      document.documentElement.style.cursor = this.sectionAt(event) ? 'pointer' : '';
    }, { signal });
    addEventListener('click', (event) => {
      const section = this.sectionAt(event);
      if (section) document.getElementById(section)?.scrollIntoView({ block: 'center' });
    }, { signal });
    this.resizeObserver.observe(document.body);
  }

  /** Section opened by the object under the pointer, if any. */
  private sectionAt(event: MouseEvent): SectionId | undefined {
    if ((event.target as Element).closest('.panel, .hero, header')) return undefined;
    const pointer = new THREE.Vector2((event.clientX / this.width) * 2 - 1, 1 - (event.clientY / this.height) * 2);
    this.raycaster.setFromCamera(pointer, this.camera);
    return this.raycaster.intersectObjects(this.desk.clickable, false)[0]?.object.userData['section'];
  }
}
