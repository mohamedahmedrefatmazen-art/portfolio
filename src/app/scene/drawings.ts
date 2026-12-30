import { Lang, Project, ScreenKind, SiteContent } from '../core/content.model';

// 2D drawings that become textures: the monitor, the photo, the resume and the phone.

type Ctx = CanvasRenderingContext2D;

export const FONT = '"Readex Pro", Tahoma, sans-serif';
const MONO = 'Consolas, Menlo, monospace';

const INK = '#2b1016';
const MUTED = '#6d4a52';
const WINE = '#8c2a3e';
const TEAL = '#1f6f78';
const GREEN = '#2f8f4e';
const GOLD = '#f0b64c';

interface TextStyle {
  size: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  font?: string;
}

export function drawText(ctx: Ctx, text: string, x: number, y: number, style: TextStyle): void {
  ctx.fillStyle = style.color ?? INK;
  ctx.font = `${style.weight ?? 400} ${style.size}px ${style.font ?? FONT}`;
  ctx.textAlign = style.align ?? 'left';
  ctx.fillText(text, x, y);
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, radius: number, fill: string | CanvasGradient): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function circle(ctx: Ctx, x: number, y: number, radius: number, fill: string): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function check(ctx: Ctx, points: [number, number][], width: number): void {
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

/** Fills the canvas with an image, cropping like CSS object-fit: cover. */
export function drawCover(ctx: Ctx, image: ImageBitmap): void {
  const { width, height } = ctx.canvas;
  const scale = Math.max(width / image.width, height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

// ---------- Monitor, 1600 x 900 ----------

const screens: Record<ScreenKind, (ctx: Ctx) => void> = {
  terminal(ctx) {
    roundRect(ctx, 0, 0, 1600, 900, 0, '#1d1420');
    roundRect(ctx, 0, 0, 1600, 64, 0, '#34263a');
    ['#ff6b61', '#ffc04a', '#4fc965'].forEach((color, i) => circle(ctx, 44 + i * 38, 32, 11, color));
    drawText(ctx, 'amon', 800, 43, { size: 28, color: '#d8c7dd', align: 'center', font: MONO });
    const lines: [string, string][] = [
      ['> amon', '#ffc968'],
      ['Ready. What should we build?', '#fff'],
      ['> add a loading state to the product card', '#ffc968'],
      ['Reading product-card.component.ts', '#b9a5c0'],
      ['Editing product-card.component.html', '#b9a5c0'],
      ['+ <app-product-skeleton *ngIf="loading" />', '#7fe09a'],
      ['Running tests', '#b9a5c0'],
      ['Done. Two files changed.', '#fff'],
    ];
    lines.forEach(([line, color], i) => drawText(ctx, line, 70, 160 + i * 84, { size: 40, color, font: MONO }));
    roundRect(ctx, 70, 800, 24, 48, 2, '#ffc968');
  },

  plan(ctx) {
    roundRect(ctx, 0, 0, 1600, 900, 0, '#fff');
    roundRect(ctx, 0, 0, 400, 900, 0, INK);
    drawText(ctx, 'AI Project Engineer', 36, 74, { size: 32, color: '#fff', weight: 600 });
    ['Requirements', 'Questions', 'Plan', 'Review', 'Build', 'Validate'].forEach((step, i) => {
      if (step === 'Plan') roundRect(ctx, 20, 126 + i * 78, 360, 62, 10, WINE);
      drawText(ctx, step, 44, 168 + i * 78, { size: 30, color: '#fff', weight: step === 'Plan' ? 600 : 400 });
    });
    drawText(ctx, 'plan.md', 470, 110, { size: 56, weight: 700 });
    drawText(ctx, 'Reviewed against the request before anything is built', 470, 164, { size: 28, color: MUTED });
    const tasks = ['Create the project structure', 'Add the product service', 'Build the product card', 'Handle loading and errors', 'Check every planned file exists'];
    tasks.forEach((task, i) => {
      const y = 225 + i * 118;
      const done = i < 3;
      roundRect(ctx, 470, y, 1060, 94, 12, done ? '#e9f5ec' : '#f6eef0');
      roundRect(ctx, 496, y + 25, 44, 44, 10, done ? GREEN : '#cdb7bc');
      if (done) check(ctx, [[506, y + 47], [515, y + 57], [531, y + 37]], 6);
      drawText(ctx, task, 570, y + 59, { size: 34 });
    });
  },

  payments(ctx) {
    roundRect(ctx, 0, 0, 1600, 900, 0, '#f4eef6');
    roundRect(ctx, 0, 0, 1600, 90, 0, '#fff');
    roundRect(ctx, 60, 24, 42, 42, 12, TEAL);
    drawText(ctx, 'Checkout', 124, 58, { size: 32, weight: 600 });

    const card = ctx.createLinearGradient(90, 160, 690, 520);
    card.addColorStop(0, TEAL);
    card.addColorStop(1, '#123f52');
    roundRect(ctx, 90, 170, 620, 380, 28, card);
    roundRect(ctx, 136, 240, 82, 60, 10, '#f0c56b');
    drawText(ctx, '•••• •••• •••• 4242', 136, 400, { size: 46, color: '#fff' });
    drawText(ctx, 'SAMPLE CARD', 136, 490, { size: 28, color: '#cfe6e8' });
    [25, 50, 100].forEach((amount, i) => {
      const active = amount === 50;
      roundRect(ctx, 90 + i * 214, 610, 192, 100, 16, active ? INK : '#fff');
      drawText(ctx, `${amount} SAR`, 186 + i * 214, 673, { size: 34, color: active ? '#fff' : INK, weight: 600, align: 'center' });
    });

    roundRect(ctx, 800, 170, 710, 620, 28, '#fff');
    circle(ctx, 1155, 320, 76, GREEN);
    check(ctx, [[1120, 322], [1146, 350], [1194, 294]], 15);
    drawText(ctx, 'Payment received', 1155, 476, { size: 48, weight: 700, align: 'center' });
    drawText(ctx, '50 SAR', 1155, 536, { size: 36, color: MUTED, align: 'center' });
    roundRect(ctx, 880, 640, 550, 90, 14, TEAL);
    drawText(ctx, 'Copy reference', 1155, 697, { size: 34, color: '#fff', weight: 600, align: 'center' });
  },

  skills(ctx) {
    roundRect(ctx, 0, 0, 1600, 900, 0, '#fbf7f2');
    drawText(ctx, 'Angular agent skills', 80, 130, { size: 60, weight: 700 });
    const skills: [string, string, string][] = [
      ['angular-flow', 'Builds components from user stories', WINE],
      ['angular-review', 'Reviews code, never edits it', TEAL],
      ['angular-tests', 'Writes and repairs tests', '#d99a2b'],
      ['story-analyzer', 'Reads the story before building', '#3d4f8f'],
      ['figma-compare', 'Compares design and component', '#7a3f8c'],
      ['dga-skill', 'Works with the DGA design system', GREEN],
    ];
    skills.forEach(([name, description, color], i) => {
      const x = 80 + (i % 2) * 730;
      const y = 200 + Math.floor(i / 2) * 215;
      roundRect(ctx, x, y, 700, 185, 18, '#fff');
      roundRect(ctx, x + 30, y + 48, 88, 88, 20, color);
      drawText(ctx, name, x + 150, y + 84, { size: 38, weight: 600 });
      drawText(ctx, description, x + 150, y + 132, { size: 27, color: MUTED });
    });
  },

  manara(ctx) {
    const sea = ctx.createLinearGradient(0, 0, 0, 900);
    sea.addColorStop(0, '#123f52');
    sea.addColorStop(1, TEAL);
    roundRect(ctx, 0, 0, 1600, 900, 0, sea);
    ctx.fillStyle = '#ffe3a340';
    ctx.beginPath();
    ctx.moveTo(800, 170);
    ctx.lineTo(1600, 20);
    ctx.lineTo(1600, 330);
    ctx.fill();
    roundRect(ctx, 776, 150, 48, 120, 8, '#fff');
    roundRect(ctx, 784, 120, 32, 34, 6, '#ffc968');
    drawText(ctx, 'منارة', 800, 390, { size: 110, color: '#fff', weight: 700, align: 'center' });
    roundRect(ctx, 300, 450, 1000, 104, 52, '#fff');
    drawText(ctx, 'ابحث في بيانات المؤسسة', 1240, 515, { size: 36, color: MUTED, align: 'right' });
    ['غرفة القرار', 'ميزان الأدلة', 'صحة المعرفة'].forEach((feature, i) => {
      roundRect(ctx, 300 + i * 343, 620, 314, 130, 18, '#ffffff24');
      drawText(ctx, feature, 457 + i * 343, 698, { size: 36, color: '#fff', weight: 600, align: 'center' });
    });
  },
};

export function drawProjectScreen(ctx: Ctx, project: Project): void {
  if (project.screen) {
    screens[project.screen](ctx);
    return;
  }
  roundRect(ctx, 0, 0, 1600, 900, 0, WINE);
  drawText(ctx, project.name, 800, 480, { size: 110, color: '#fff', weight: 700, align: 'center' });
}

// ---------- Photo, 800 x 1000 ----------

/** Shown in the frame until a photo is set in content.json. */
export function drawNameCard(ctx: Ctx, lang: Lang): void {
  const background = ctx.createLinearGradient(0, 0, 0, 1000);
  background.addColorStop(0, TEAL);
  background.addColorStop(1, '#123f52');
  roundRect(ctx, 0, 0, 800, 1000, 0, background);
  const [first, last] = lang === 'ar' ? ['محمد', 'رفعت'] : ['Mohamed', 'Refaat'];
  drawText(ctx, first, 400, 490, { size: 120, color: '#fff', weight: 700, align: 'center' });
  drawText(ctx, last, 400, 620, { size: 120, color: GOLD, weight: 700, align: 'center' });
}

// ---------- Resume, 1000 x 1414 ----------

export function drawResume(ctx: Ctx, content: SiteContent): void {
  roundRect(ctx, 0, 0, 1000, 1414, 0, '#fffdf8');
  drawText(ctx, 'Mohamed Refaat', 80, 150, { size: 72, weight: 700 });
  drawText(ctx, 'Front-end developer, Cairo', 80, 205, { size: 34, color: '#7a1429', weight: 600 });

  const sections: [string, string[]][] = [
    ['Experience and training', content.experience.map((item) => item.title.en)],
    ['Projects', content.projects.slice(0, 6).map((project) => project.name)],
    ['Skills', ['Angular, TypeScript, Tailwind CSS, Figma', 'Node.js, Express, MongoDB']],
    ['Education', ['Civil engineering']],
  ];
  let y = 300;
  for (const [title, lines] of sections) {
    roundRect(ctx, 80, y - 6, 840, 3, 0, WINE);
    drawText(ctx, title, 80, y + 44, { size: 36, weight: 700 });
    y += 96;
    for (const line of lines) {
      drawText(ctx, line, 80, y, { size: 30, color: '#1c0a0e', weight: 600 });
      y += 43;
    }
    y += 32;
  }
}

// ---------- Phone, 500 x 1040 ----------

export function drawPhone(ctx: Ctx, lang: Lang): void {
  ctx.clearRect(0, 0, 500, 1040);
  const background = ctx.createLinearGradient(0, 0, 500, 1040);
  background.addColorStop(0, WINE);
  background.addColorStop(1, '#3a111b');
  roundRect(ctx, 0, 0, 500, 1040, 46, background);
  roundRect(ctx, 185, 22, 130, 30, 15, '#000');
  drawText(ctx, lang === 'ar' ? 'لنتحدث' : "Let's talk", 250, 250, { size: 66, color: '#fff', weight: 700, align: 'center' });
  ['Email', 'GitHub', 'LinkedIn'].forEach((label, i) => {
    roundRect(ctx, 45, 400 + i * 150, 410, 120, 30, '#ffffff26');
    drawText(ctx, label, 250, 476 + i * 150, { size: 42, color: '#fff', weight: 600, align: 'center' });
  });
}
