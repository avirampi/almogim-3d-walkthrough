import * as THREE from 'three';
import { baseFloor, FLOOR_H, isFiltered, matchesFilters, roomColor } from '../domain/explorer';
import { computeBalconyBearing, facadeDistance } from '../domain/orientation';
import type { ApartmentDef } from '../types/apartment';
import type { BuildingDef, ExplorerFilters, InventoryUnit, SiteMapMeta } from '../types/site';
import { getPdfJs } from './underlayStore';

export interface SiteSlabUserData {
  b: string;
  f: number;
}

export interface SiteLabelRecord {
  b: BuildingDef;
  pos: THREE.Vector3;
}

/**
 * Generates a crisp procedural ground plane texture (metric grid + plot zones + compass)
 * so the 3D site looks polished on GitHub Pages even when the developer's sales PDF is git-ignored.
 */
function createProceduralSiteTexture(buildings: BuildingDef[], siteMap: SiteMapMeta): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 2048;
  const H = Math.round((W * siteMap.h) / siteMap.w);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Soft sage-stone landscape gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#cfd9c6');
  grad.addColorStop(0.5, '#d7dfd0');
  grad.addColorStop(1, '#c7d2be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const toPx = (wx: number, wy: number): [number, number] => [
    ((wx - (siteMap.cx - siteMap.w / 2)) / siteMap.w) * W,
    ((siteMap.cy + siteMap.h / 2 - wy) / siteMap.h) * H,
  ];

  // Subtle 10 m & 50 m architectural grid
  const xMin = Math.floor((siteMap.cx - siteMap.w / 2) / 10) * 10;
  const xMax = Math.ceil((siteMap.cx + siteMap.w / 2) / 10) * 10;
  const yMin = Math.floor((siteMap.cy - siteMap.h / 2) / 10) * 10;
  const yMax = Math.ceil((siteMap.cy + siteMap.h / 2) / 10) * 10;

  for (let x = xMin; x <= xMax; x += 10) {
    const [px] = toPx(x, 0);
    ctx.strokeStyle = x % 50 === 0 ? 'rgba(15, 23, 42, 0.12)' : 'rgba(15, 23, 42, 0.045)';
    ctx.lineWidth = x % 50 === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, H);
    ctx.stroke();
  }
  for (let y = yMin; y <= yMax; y += 10) {
    const [, py] = toPx(0, y);
    ctx.strokeStyle = y % 50 === 0 ? 'rgba(15, 23, 42, 0.12)' : 'rgba(15, 23, 42, 0.045)';
    ctx.lineWidth = y % 50 === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(W, py);
    ctx.stroke();
  }

  // Soft plot envelopes (Plots 211, 214, 215)
  const plotColors: Record<number, { fill: string; stroke: string }> = {
    211: { fill: 'rgba(56, 189, 248, 0.07)', stroke: 'rgba(14, 116, 144, 0.35)' },
    214: { fill: 'rgba(251, 191, 36, 0.07)', stroke: 'rgba(180, 83, 9, 0.35)' },
    215: { fill: 'rgba(52, 211, 153, 0.07)', stroke: 'rgba(4, 120, 87, 0.35)' },
  };
  for (const plot of [211, 214, 215]) {
    const bs = buildings.filter((b) => b.plot === plot);
    if (!bs.length) continue;
    const xs = bs.flatMap((b) => b.poly.map((p) => p[0]));
    const ys = bs.flatMap((b) => b.poly.map((p) => p[1]));
    const pad = 12;
    const [x0, y0] = toPx(Math.min(...xs) - pad, Math.max(...ys) + pad);
    const [x1, y1] = toPx(Math.max(...xs) + pad, Math.min(...ys) - pad);
    const style = plotColors[plot];
    ctx.fillStyle = style.fill;
    ctx.strokeStyle = style.stroke;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 22);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = style.stroke;
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillText(`PLOT ${plot}`, x0 + 18, y0 + 38);
  }

  // Building footprint plinth shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  for (const b of buildings) {
    ctx.beginPath();
    b.poly.forEach(([wx, wy], i) => {
      const [px, py] = toPx(wx, wy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  }

  // Haifa geographic context edge banners (Sea West, Carmel East, Matam North, Hwy 4 South)
  const drawBanner = (
    x: number,
    y: number,
    angleRad: number,
    text: string,
    bg: string,
    fg: string,
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 22, -22, tw + 44, 44, 22);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  };

  drawBanner(
    W / 2,
    56,
    0,
    '↑ NORTH · MATAM HI-TECH · HOF HACARMEL STATION',
    'rgba(15, 23, 42, 0.72)',
    '#f8fafc',
  );
  drawBanner(
    W / 2,
    H - 56,
    0,
    '↓ SOUTH · HIGHWAY 4 · TIRAT CARMEL',
    'rgba(15, 23, 42, 0.72)',
    '#fde68a',
  );
  drawBanner(
    56,
    H / 2,
    -Math.PI / 2,
    '← WEST · MEDITERRANEAN SEA · SUNSET & BREEZE',
    'rgba(14, 116, 144, 0.82)',
    '#e0f2fe',
  );
  drawBanner(
    W - 56,
    H / 2,
    Math.PI / 2,
    'EAST · MOUNT CARMEL RIDGE · MORNING SUN →',
    'rgba(22, 101, 52, 0.82)',
    '#dcfce7',
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const C_PLAIN = new THREE.Color(0xf1f5f9);
const C_EMPTY = new THREE.Color(0xcbd5e1);
const C_SEL = new THREE.Color(0xf59e0b);
const C_BLD = new THREE.Color(0xfef3c7);

export class SiteMassingController {
  readonly group = new THREE.Group();
  readonly slabs: THREE.Mesh[] = [];
  readonly labels: SiteLabelRecord[] = [];
  private built = false;
  private readonly matEdge = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.35 });
  private readonly selMarker: THREE.Mesh;
  private mapPlane: THREE.Mesh | null = null;
  private sharedGeos: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];

  constructor(
    private readonly buildings: BuildingDef[],
    private readonly bldById: Record<string, BuildingDef>,
    private readonly unitsOn: Record<string, InventoryUnit[]>,
    private readonly apartments: Record<string, ApartmentDef>,
    private readonly siteMap: SiteMapMeta,
  ) {
    this.group.visible = false;
    const markerGeo = new THREE.ConeGeometry(1.6, 4.2, 18);
    const markerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.7,
    });
    this.sharedGeos.push(markerGeo);
    this.ownedMaterials.push(markerMat);
    this.selMarker = new THREE.Mesh(markerGeo, markerMat);
    this.selMarker.visible = false;
    this.group.add(this.selMarker);
  }

  build(maxAnisotropy: number): void {
    if (this.built) return;
    this.built = true;

    const groundGeo = new THREE.PlaneGeometry(1600, 1600);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xd5dfcb, roughness: 1 });
    this.sharedGeos.push(groundGeo);
    this.ownedMaterials.push(groundMat);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.12;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Mount procedural ground immediately, then upgrade to developer PDF if locally available
    const fallbackTex = createProceduralSiteTexture(this.buildings, this.siteMap);
    if (fallbackTex) {
      fallbackTex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(fallbackTex);
      const planeGeo = new THREE.PlaneGeometry(this.siteMap.w, this.siteMap.h);
      const planeMat = new THREE.MeshStandardMaterial({ map: fallbackTex, roughness: 1 });
      this.sharedGeos.push(planeGeo);
      this.ownedMaterials.push(planeMat);
      this.mapPlane = new THREE.Mesh(planeGeo, planeMat);
      this.mapPlane.rotation.x = -Math.PI / 2;
      this.mapPlane.position.set(this.siteMap.cx, -0.05, -this.siteMap.cy);
      this.mapPlane.receiveShadow = true;
      this.group.add(this.mapPlane);
    }

    void this.tryUpgradeSiteMapPdf(maxAnisotropy);

    for (const b of this.buildings) {
      const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: FLOOR_H - 0.35, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const edges = new THREE.EdgesGeometry(geo, 30);
      this.sharedGeos.push(geo, edges);

      const base = baseFloor(b);
      for (let f = base; f <= b.maxFloor; f++) {
        const mat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8, transparent: true });
        this.ownedMaterials.push(mat);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.y = (f - base) * FLOOR_H;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { b: b.id, f } satisfies SiteSlabUserData;
        mesh.add(new THREE.LineSegments(edges, this.matEdge));
        this.group.add(mesh);
        this.slabs.push(mesh);
      }

      this.labels.push({
        b,
        pos: new THREE.Vector3(b.label[0], (b.maxFloor - base + 1) * FLOOR_H + 3, -b.label[1]),
      });
    }
  }

  private async tryUpgradeSiteMapPdf(maxAnisotropy: number): Promise<void> {
    try {
      const res = await fetch(encodeURI(this.siteMap.file));
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('text/html')) return;
      const bytes = new Uint8Array(await res.arrayBuffer());
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: bytes }).promise;
      const page = await doc.getPage(1);
      const vp = page.getViewport({ scale: 3000 / page.getViewport({ scale: 1 }).width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
      }
      await doc.destroy();

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      this.ownedTextures.push(tex);
      if (this.mapPlane) {
        const mat = this.mapPlane.material as THREE.MeshStandardMaterial;
        mat.map = tex;
        mat.needsUpdate = true;
      }
    } catch {
      // Procedural site map fallback stays active seamlessly (e.g. GitHub Pages)
    }
  }

  updateColors(
    filters: ExplorerFilters,
    selectedUnit: InventoryUnit | null,
    selectedBuilding: string | null,
    selectedFloor: number | null,
  ): void {
    if (!this.built) return;
    const filtered = isFiltered(filters);
    for (const mesh of this.slabs) {
      const { b, f } = mesh.userData as SiteSlabUserData;
      const fu = this.unitsOn[`${b}|${f}`] ?? [];
      const hit = fu.filter((u) => matchesFilters(u, filters));
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(0x000000);
      mat.opacity = 1;
      if (selectedUnit && selectedUnit.b === b && selectedUnit.floor === f) {
        mat.color.copy(C_SEL);
        mat.emissive.setHex(0x7c2d12);
      } else if (!fu.length) {
        mat.color.copy(C_EMPTY);
        if (filtered) mat.opacity = 0.18;
      } else if (filtered && hit.length) {
        mat.color.set(roomColor(Math.max(...hit.map((u) => u.rooms))));
      } else if (filtered) {
        mat.color.copy(C_PLAIN);
        mat.opacity = 0.18;
      } else {
        mat.color.copy(selectedBuilding === b ? C_BLD : C_PLAIN);
      }
      if (selectedBuilding === b && selectedFloor === f && !(selectedUnit && selectedUnit.floor === f)) {
        mat.emissive.setHex(0x92400e);
      }
      mat.depthWrite = mat.opacity === 1;
      if (mesh.children[0]) mesh.children[0].visible = mat.opacity === 1;
    }
  }

  placeMarker(selectedUnit: InventoryUnit | null): void {
    this.selMarker.visible = false;
    if (!selectedUnit || !selectedUnit.m || selectedUnit.fit === 'type' || !this.built) return;
    const b = this.bldById[selectedUnit.b];
    if (!b) return;
    const bear = computeBalconyBearing(this.apartments, selectedUnit.m);
    if (bear == null) return;
    const rad = THREE.MathUtils.degToRad(bear);
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const [cx, cy] = b.label;
    const d = facadeDistance(b, dx, dy) + 3.2;
    this.selMarker.position.set(
      cx + dx * d,
      (selectedUnit.floor - baseFloor(b) + 0.45) * FLOOR_H,
      -(cy + dy * d),
    );
    this.selMarker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dx, 0, dy));
    this.selMarker.visible = true;
  }

  dispose(): void {
    this.sharedGeos.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.matEdge.dispose();
    this.ownedTextures.forEach((t) => t.dispose());
  }
}
