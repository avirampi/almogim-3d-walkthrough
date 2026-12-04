import * as THREE from 'three';
import type { PlanTransform } from '../types/apartment';
import type { MaterialPalette } from './textures';

export type { MaterialPalette };

export const CEILING_H = 2.75; // Standard ceiling height (m)
export const pz = (yp: number): number => -yp; // Plan +Y (North) -> Three.js -Z

export type OpeningType =
  | 'window'
  | 'sliding_door'
  | 'blast_window'
  | 'door'
  | 'entry_door'
  | 'blast_door';

export interface WallOpening {
  offset: number;
  width: number;
  sill?: number;
  height?: number;
  type: OpeningType;
  swing?: number;
}

export interface WallOptions {
  openings?: WallOpening[];
  isMamad?: boolean;
  height?: number;
}

export type BedHeadDir = 'north' | 'south' | 'east' | 'west';

export interface BuilderApi {
  readonly archGroup: THREE.Group;
  readonly furnitureGroup: THREE.Group;
  readonly ceilingGroup: THREE.Group;
  px: (x: number) => number;
  ry: (r: number) => number;
  addFloorRect: (
    x1: number,
    yp1: number,
    x2: number,
    yp2: number,
    material: THREE.Material,
    y?: number,
  ) => THREE.Mesh;
  addCeilingRect: (x1: number, yp1: number, x2: number, yp2: number) => void;
  addWall: (
    x1: number,
    yp1: number,
    x2: number,
    yp2: number,
    thickness: number,
    options?: WallOptions,
  ) => void;
  addRailing: (x1: number, yp1: number, x2: number, yp2: number, height?: number) => void;
  addLouverWall: (x1: number, yp1: number, x2: number, yp2: number) => void;
  addBox: (
    x: number,
    yp: number,
    yBottom: number,
    w: number,
    d: number,
    h: number,
    mat: THREE.Material,
    parent?: THREE.Group,
  ) => THREE.Mesh;
  addBed: (cx: number, cyp: number, w: number, len: number, headDir?: BedHeadDir) => void;
  addDesk: (cx: number, cyp: number, w: number, d: number, rotY?: number) => void;
  addToilet: (x: number, yp: number, rotY?: number) => void;
  addVanity: (x: number, yp: number, w: number, d: number, rotY?: number) => void;
  addPlanter: (x: number, yp: number) => void;
}

export function clearGroup(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((o) => {
      if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
    });
  }
}

export function createBuilderApi(
  groups: { archGroup: THREE.Group; furnitureGroup: THREE.Group; ceilingGroup: THREE.Group },
  mats: MaterialPalette,
  xf: Required<PlanTransform>,
): BuilderApi {
  const { archGroup, furnitureGroup, ceilingGroup } = groups;
  const px = (x: number) => (xf.mirrorX ? xf.axisW - x : x);
  const ry = (r: number) => (xf.mirrorX ? -r : r);

  const addFloorRect: BuilderApi['addFloorRect'] = (x1, yp1, x2, yp2, material, y = 0.01) => {
    const w = Math.abs(x2 - x1);
    const depth = Math.abs(yp2 - yp1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, depth), material);
    mesh.position.set(px((x1 + x2) / 2), y - 0.02, pz((yp1 + yp2) / 2));
    mesh.receiveShadow = true;
    mesh.userData.isFloor = true;
    mesh.userData.floorY = y;
    archGroup.add(mesh);
    return mesh;
  };

  const addCeilingRect: BuilderApi['addCeilingRect'] = (x1, yp1, x2, yp2) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.abs(x2 - x1), 0.12, Math.abs(yp2 - yp1)),
      mats.matCeiling,
    );
    mesh.position.set(px((x1 + x2) / 2), CEILING_H + 0.06, pz((yp1 + yp2) / 2));
    ceilingGroup.add(mesh);
  };

  const addWall: BuilderApi['addWall'] = (x1, yp1, x2, yp2, thickness, options = {}) => {
    const { openings = [], isMamad = false, height = CEILING_H } = options;
    const dx = px(x2) - px(x1);
    const dyp = yp2 - yp1;
    const length = Math.hypot(dx, dyp);
    if (length < 0.01) return;

    const angle = Math.atan2(-dyp, dx);
    const wallGroup = new THREE.Group();
    wallGroup.position.set(px(x1), 0, pz(yp1));
    wallGroup.rotation.y = -angle;

    const wMat = isMamad ? mats.matMamadWall : mats.matWall;
    const capMat = isMamad ? mats.matMamadCap : mats.matWallCap;
    const sorted = [...openings].sort((a, b) => a.offset - b.offset);

    const addSolidSegment = (start: number, end: number, yBottom: number, yTop: number) => {
      const segLen = end - start;
      const segH = yTop - yBottom;
      if (segLen <= 0.005 || segH <= 0.005) return;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(segLen, segH, thickness), wMat);
      mesh.position.set(start + segLen / 2, yBottom + segH / 2, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wallGroup.add(mesh);

      if (Math.abs(yTop - height) < 0.01) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.025, thickness + 0.004), capMat);
        cap.position.set(start + segLen / 2, height + 0.0125, 0);
        wallGroup.add(cap);
      }
    };

    let cursor = 0;
    for (const op of sorted) {
      const opStart = Math.max(0, op.offset);
      const opEnd = Math.min(length, op.offset + op.width);
      const sill = op.sill ?? 0;
      const opH = op.height ?? 2.1;
      const top = Math.min(height, sill + opH);

      if (opStart > cursor) addSolidSegment(cursor, opStart, 0, height);
      if (sill > 0.005) addSolidSegment(opStart, opEnd, 0, sill);
      if (top < height - 0.005) addSolidSegment(opStart, opEnd, top, height);

      const opW = opEnd - opStart;
      const cx = opStart + opW / 2;
      const cy = sill + (top - sill) / 2;
      const fThick = 0.045;
      const fDepth = thickness + 0.02;

      if (op.type === 'window' || op.type === 'sliding_door' || op.type === 'blast_window') {
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(opW, fThick, fDepth), mats.matAluminum);
        topBar.position.set(cx, top - fThick / 2, 0);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(opW, fThick, fDepth), mats.matAluminum);
        botBar.position.set(cx, sill + fThick / 2, 0);
        const leftBar = new THREE.Mesh(new THREE.BoxGeometry(fThick, top - sill, fDepth), mats.matAluminum);
        leftBar.position.set(opStart + fThick / 2, cy, 0);
        const rightBar = new THREE.Mesh(new THREE.BoxGeometry(fThick, top - sill, fDepth), mats.matAluminum);
        rightBar.position.set(opEnd - fThick / 2, cy, 0);
        wallGroup.add(topBar, botBar, leftBar, rightBar);

        if (op.type === 'sliding_door') {
          const panels = opW > 2.4 ? 3 : 2;
          for (let p = 1; p < panels; p++) {
            const mullion = new THREE.Mesh(
              new THREE.BoxGeometry(0.035, top - sill, fDepth * 0.8),
              mats.matAluminum,
            );
            mullion.position.set(opStart + (opW * p) / panels, cy, 0);
            wallGroup.add(mullion);
          }
        }
        const glass = new THREE.Mesh(
          new THREE.PlaneGeometry(opW - fThick * 2, top - sill - fThick * 2),
          mats.matGlass,
        );
        glass.position.set(cx, cy, 0);
        wallGroup.add(glass);
      } else if (op.type === 'door' || op.type === 'entry_door' || op.type === 'blast_door') {
        const frameMat = op.type === 'door' ? mats.matDoorWood : mats.matAluminum;
        const leafMat =
          op.type === 'entry_door'
            ? mats.matEntryDoor
            : op.type === 'blast_door'
              ? mats.matBlastDoor
              : mats.matDoorWood;
        const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.04, top, fDepth), frameMat);
        jambL.position.set(opStart + 0.02, top / 2, 0);
        const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.04, top, fDepth), frameMat);
        jambR.position.set(opEnd - 0.02, top / 2, 0);
        const head = new THREE.Mesh(new THREE.BoxGeometry(opW, 0.04, fDepth), frameMat);
        head.position.set(cx, top - 0.02, 0);
        wallGroup.add(jambL, jambR, head);

        const doorPivot = new THREE.Group();
        doorPivot.position.set(opStart + 0.04, 0, 0);
        doorPivot.rotation.y = ry(op.swing ?? 1) * 0.62;
        const leafW = opW - 0.08;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, top - 0.04, 0.045), leafMat);
        leaf.position.set(leafW / 2, (top - 0.04) / 2, 0);
        leaf.castShadow = true;
        doorPivot.add(leaf);
        wallGroup.add(doorPivot);
      }
      cursor = Math.max(cursor, opEnd);
    }
    if (cursor < length) addSolidSegment(cursor, length, 0, height);
    archGroup.add(wallGroup);
  };

  const addRailing: BuilderApi['addRailing'] = (x1, yp1, x2, yp2, height = 1.05) => {
    const dx = px(x2) - px(x1);
    const dyp = yp2 - yp1;
    const len = Math.hypot(dx, dyp);
    const angle = Math.atan2(-dyp, dx);
    const g = new THREE.Group();
    g.position.set(px(x1), 0, pz(yp1));
    g.rotation.y = -angle;

    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.045, 0.055), mats.matAluminum);
    rail.position.set(len / 2, height, 0);
    rail.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), mats.matAluminum);
    shoe.position.set(len / 2, 0.03, 0);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.04, height - 0.08), mats.matGlass);
    glass.position.set(len / 2, height / 2 + 0.01, 0);
    g.add(rail, shoe, glass);

    const posts = Math.max(2, Math.ceil(len / 1.8) + 1);
    for (let i = 0; i < posts; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, height, 0.04), mats.matAluminum);
      post.position.set((len * i) / (posts - 1), height / 2, 0);
      g.add(post);
    }
    archGroup.add(g);
  };

  const addLouverWall: BuilderApi['addLouverWall'] = (x1, yp1, x2, yp2) => {
    const dx = px(x2) - px(x1);
    const dyp = yp2 - yp1;
    const len = Math.hypot(dx, dyp);
    const angle = Math.atan2(-dyp, dx);
    const g = new THREE.Group();
    g.position.set(px(x1), 0, pz(yp1));
    g.rotation.y = -angle;
    for (let y = 0.2; y < CEILING_H; y += 0.16) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.08), mats.matAluminum);
      slat.position.set(len / 2, y, 0);
      slat.rotation.x = 0.35;
      g.add(slat);
    }
    archGroup.add(g);
  };

  const addBox: BuilderApi['addBox'] = (x, yp, yBottom, w, d, h, mat, parent = furnitureGroup) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px(x), yBottom + h / 2, pz(yp));
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addBed: BuilderApi['addBed'] = (cx, cyp, w, len, headDir = 'west') => {
    let dir: BedHeadDir = headDir;
    if (xf.mirrorX && (dir === 'east' || dir === 'west')) {
      dir = dir === 'east' ? 'west' : 'east';
    }
    const g = new THREE.Group();
    g.position.set(px(cx), 0.02, pz(cyp));
    if (dir === 'east') g.rotation.y = Math.PI;
    if (dir === 'north') g.rotation.y = -Math.PI / 2;
    if (dir === 'south') g.rotation.y = Math.PI / 2;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(len, 0.26, w), mats.matWoodLight);
    frame.position.set(0, 0.13, 0);
    frame.castShadow = true;
    frame.receiveShadow = true;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(len - 0.08, 0.22, w - 0.08), mats.matWhiteGloss);
    mattress.position.set(0.02, 0.36, 0);
    mattress.castShadow = true;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(len * 0.62, 0.24, w - 0.05), mats.matFabricBeige);
    blanket.position.set(len * 0.18, 0.37, 0);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, w + 0.08), mats.matFabricGrey);
    hb.position.set(-len / 2 + 0.05, 0.525, 0);
    hb.castShadow = true;
    const pCount = w > 1.4 ? 2 : 1;
    for (let i = 0; i < pCount; i++) {
      const py = pCount === 2 ? (i === 0 ? -w * 0.24 : w * 0.24) : 0;
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.55), mats.matWhiteGloss);
      pillow.position.set(-len / 2 + 0.32, 0.52, py);
      g.add(pillow);
    }
    g.add(frame, mattress, blanket, hb);
    furnitureGroup.add(g);
  };

  const addDesk: BuilderApi['addDesk'] = (cx, cyp, w, d, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(px(cx), 0.02, pz(cyp));
    g.rotation.y = ry(rotY);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mats.matWoodLight);
    top.position.set(0, 0.74, 0);
    top.castShadow = true;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, d - 0.06), mats.matAluminum);
    legL.position.set(-w / 2 + 0.04, 0.36, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, d - 0.06), mats.matAluminum);
    legR.position.set(w / 2 - 0.04, 0.36, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), mats.matFabricGrey);
    seat.position.set(0, 0.45, d * 0.65);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.05), mats.matFabricGrey);
    back.position.set(0, 0.68, d * 0.65 + 0.2);
    g.add(top, legL, legR, seat, back);
    furnitureGroup.add(g);
  };

  const addToilet: BuilderApi['addToilet'] = (x, yp, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(px(x), 0.02, pz(yp));
    g.rotation.y = ry(rotY);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.18), mats.matWhiteGloss);
    tank.position.set(0, 0.56, -0.22);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.4, 16), mats.matWhiteGloss);
    bowl.position.set(0, 0.2, 0.04);
    g.add(tank, bowl);
    furnitureGroup.add(g);
  };

  const addVanity: BuilderApi['addVanity'] = (x, yp, w, d, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(px(x), 0.02, pz(yp));
    g.rotation.y = ry(rotY);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.52, d), mats.matWoodLight);
    cab.position.set(0, 0.56, 0);
    cab.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02), mats.matWhiteGloss);
    top.position.set(0, 0.84, 0);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.8, 0.03), mats.matSteel);
    mirror.position.set(0, 1.48, -d / 2 + 0.02);
    g.add(cab, top, mirror);
    furnitureGroup.add(g);
  };

  const addPlanter: BuilderApi['addPlanter'] = (x, yp) => {
    addBox(x, yp, 0.02, 0.42, 0.42, 0.45, mats.matAluminum);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), mats.matPlant);
    bush.position.set(px(x), 0.68, pz(yp));
    bush.castShadow = true;
    furnitureGroup.add(bush);
  };

  return {
    archGroup,
    furnitureGroup,
    ceilingGroup,
    px,
    ry,
    addFloorRect,
    addCeilingRect,
    addWall,
    addRailing,
    addLouverWall,
    addBox,
    addBed,
    addDesk,
    addToilet,
    addVanity,
    addPlanter,
  };
}
