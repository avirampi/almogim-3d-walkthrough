import * as THREE from 'three';

function createTileTexture(bgColor: string, lineColor: string, gridCount = 4): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  const step = 512 / gridCount;
  for (let i = 0; i <= gridCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(512, i * step);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture(base: string, grain: string, planks = 6): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(i * pw, 0, pw, 512);
    ctx.strokeStyle = grain;
    ctx.lineWidth = 1;
    for (let g = 0; g < 16; g++) {
      const gx = i * pw + Math.random() * pw;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, 170, gx - 3, 340, gx, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * pw, 0);
    ctx.lineTo(i * pw, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MaterialPalette {
  matWall: THREE.MeshStandardMaterial;
  matMamadWall: THREE.MeshStandardMaterial;
  matMamadCap: THREE.MeshStandardMaterial;
  matWallCap: THREE.MeshStandardMaterial;
  matAluminum: THREE.MeshStandardMaterial;
  matGlass: THREE.MeshPhysicalMaterial;
  matDoorWood: THREE.MeshStandardMaterial;
  matEntryDoor: THREE.MeshStandardMaterial;
  matBlastDoor: THREE.MeshStandardMaterial;
  matPorcelain: THREE.MeshStandardMaterial;
  matOak: THREE.MeshStandardMaterial;
  matBathTile: THREE.MeshStandardMaterial;
  matDeck: THREE.MeshStandardMaterial;
  matCeiling: THREE.MeshStandardMaterial;
  matWoodDark: THREE.MeshStandardMaterial;
  matWoodLight: THREE.MeshStandardMaterial;
  matFabricGrey: THREE.MeshStandardMaterial;
  matFabricBeige: THREE.MeshStandardMaterial;
  matWhiteGloss: THREE.MeshStandardMaterial;
  matCounter: THREE.MeshStandardMaterial;
  matSteel: THREE.MeshStandardMaterial;
  matDarkScreen: THREE.MeshStandardMaterial;
  matPlant: THREE.MeshStandardMaterial;
  matGrass: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialPalette(): MaterialPalette {
  const porcelainTex = createTileTexture('#e7e3dc', '#d2ccc2', 2);
  porcelainTex?.repeat.set(6, 10);
  const bathTileTex = createTileTexture('#cbd5e1', '#94a3b8', 4);
  bathTileTex?.repeat.set(3, 3);
  const oakTex = createWoodTexture('#d8be98', 'rgba(139, 98, 56, 0.14)', 6);
  oakTex?.repeat.set(3, 3);
  const deckTex = createWoodTexture('#a67c52', 'rgba(65, 40, 20, 0.22)', 8);
  deckTex?.repeat.set(4, 2);

  const textures = [porcelainTex, bathTileTex, oakTex, deckTex].filter(
    (t): t is THREE.CanvasTexture => t !== null,
  );

  const palette: Omit<MaterialPalette, 'dispose'> = {
    matWall: new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.88, metalness: 0.02 }),
    matMamadWall: new THREE.MeshStandardMaterial({ color: 0xebe8e2, roughness: 0.9, metalness: 0.03 }),
    matMamadCap: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8, metalness: 0.1 }),
    matWallCap: new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.85 }),
    matAluminum: new THREE.MeshStandardMaterial({ color: 0x272b30, roughness: 0.35, metalness: 0.75 }),
    matGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.25,
      side: THREE.DoubleSide,
    }),
    matDoorWood: new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.55 }),
    matEntryDoor: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 }),
    matBlastDoor: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.55 }),
    matPorcelain: new THREE.MeshStandardMaterial({ map: porcelainTex, roughness: 0.38, metalness: 0.04 }),
    matOak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.52, metalness: 0.02 }),
    matBathTile: new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.45, metalness: 0.05 }),
    matDeck: new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.68, metalness: 0.02 }),
    matCeiling: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92, side: THREE.DoubleSide }),
    matWoodDark: new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.65 }),
    matWoodLight: new THREE.MeshStandardMaterial({ color: 0xd4b895, roughness: 0.55 }),
    matFabricGrey: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }),
    matFabricBeige: new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.92 }),
    matWhiteGloss: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.05 }),
    matCounter: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.1 }),
    matSteel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.8 }),
    matDarkScreen: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.4 }),
    matPlant: new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.85 }),
    matGrass: new THREE.MeshStandardMaterial({ color: 0x7aa35a, roughness: 0.95 }),
  };

  return {
    ...palette,
    dispose() {
      Object.values(palette).forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
