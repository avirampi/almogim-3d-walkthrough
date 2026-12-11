import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { baseFloor, bldHeight, byPlace, FLOOR_H, floorName } from '../domain/explorer';
import { NEOT_NAVON_MASSING, PLAN_FACILITIES } from '../domain/neotNavon';
import { computeBalconyBearing, facadeDistance } from '../domain/orientation';
import { SUN_STEP, SUN_T0, SUN_T1, sunDirectionVec, sunPosition } from '../domain/solar';
import type { ApartmentDef, MappedView, PlanTransform, SunHoursReport } from '../types/apartment';
import type { BuildingDef, InventoryUnit } from '../types/site';
import { pz } from './builders';

export interface ContextPlacement {
  u: InventoryUnit;
  assumed: boolean;
  elev: number;
}

export class SunContextController {
  readonly group = new THREE.Group();
  readonly blocks = new THREE.Group();
  info: ContextPlacement | null = null;

  private readonly matCtx = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
  private readonly matCtxOwn = new THREE.MeshStandardMaterial({ color: 0xa8b3c2, roughness: 0.9 });
  private readonly groundGeo = new THREE.PlaneGeometry(1000, 1000);
  private readonly groundMat = new THREE.MeshStandardMaterial({ color: 0xd5dfcb, roughness: 1 });
  private readonly geoCache = new Map<string, THREE.ExtrudeGeometry>();
  private readonly raycaster = new THREE.Raycaster();
  /** Other developers' Neot Navon buildings, extruded once in the north-up site frame and merged into one mesh. */
  private readonly neighborGeo: THREE.BufferGeometry | null = mergeGeometries(
    [
      ...NEOT_NAVON_MASSING,
      ...PLAN_FACILITIES.map((f) => ({ poly: f.building, heightM: f.heightM })),
    ].map((m) => {
      const shape = new THREE.Shape(m.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: m.heightM, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      return geo;
    }),
  );

  constructor(
    private readonly buildings: BuildingDef[],
    private readonly bldById: Record<string, BuildingDef>,
    private readonly units: InventoryUnit[],
    private readonly apartments: Record<string, ApartmentDef>,
    siteCenter: { x: number; z: number },
  ) {
    this.group.add(this.blocks);
    this.group.visible = false;
    this.raycaster.far = 900;

    const g = new THREE.Mesh(this.groundGeo, this.groundMat);
    g.rotation.x = -Math.PI / 2;
    g.position.set(siteCenter.x, -0.12, siteCenter.z);
    g.receiveShadow = true;
    this.group.add(g);
  }

  private getGeometry(b: BuildingDef): THREE.ExtrudeGeometry {
    let geo = this.geoCache.get(b.id);
    if (!geo) {
      const shape = new THREE.Shape(b.poly.map(([x, y]) => new THREE.Vector2(x, y)));
      geo = new THREE.ExtrudeGeometry(shape, { depth: bldHeight(b) - 0.3, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      this.geoCache.set(b.id, geo);
    }
    return geo;
  }

  private pickContextUnit(
    key: string,
    openedUnit: InventoryUnit | null,
  ): { u: InventoryUnit; assumed: boolean } | null {
    if (openedUnit && openedUnit.m === key) {
      return openedUnit.fit !== 'type' && this.bldById[openedUnit.b]
        ? { u: openedUnit, assumed: false }
        : null;
    }
    const u = this.units
      .filter((x) => x.m === key && x.fit !== 'type' && Boolean(this.bldById[x.b]))
      .sort(byPlace)[0];
    return u ? { u, assumed: true } : null;
  }

  update(
    key: string,
    view: MappedView,
    xf: Required<PlanTransform>,
    openedUnit: InventoryUnit | null,
  ): boolean {
    this.blocks.clear();
    const cu = this.pickContextUnit(key, openedUnit);
    const anchorRoom = view.rooms.find((r) => /^(balcony|terrace|garden)/.test(r.id));
    if (!cu || !anchorRoom) {
      this.info = null;
      this.group.visible = false;
      return false;
    }

    const own = this.bldById[cu.u.b];
    const elev = (cu.u.floor - baseFloor(own)) * FLOOR_H;
    this.info = { ...cu, elev };

    for (const b of this.buildings) {
      const isOwn = b.id === own.id;
      const h = isOwn ? elev - 0.25 : bldHeight(b) - 0.3;
      if (h < 0.3) continue;
      const mesh = new THREE.Mesh(this.getGeometry(b), isOwn ? this.matCtxOwn : this.matCtx);
      mesh.scale.y = h / (bldHeight(b) - 0.3);
      mesh.castShadow = !isOwn;
      mesh.receiveShadow = true;
      mesh.userData.own = isOwn;
      this.blocks.add(mesh);
    }
    if (this.neighborGeo) {
      const mesh = new THREE.Mesh(this.neighborGeo, this.matCtx);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.blocks.add(mesh);
    }

    const bear = computeBalconyBearing(this.apartments, key) ?? 180;
    const rad = THREE.MathUtils.degToRad(bear);
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const t = facadeDistance(own, dx, dy) - 1.5;
    const sitePt = new THREE.Vector3(own.label[0] + dx * t, 0, -(own.label[1] + dy * t));
    // Rotate north-up site into plan frame (true North is northDeg CW from -Z -> rotateY(-northDeg))
    this.group.rotation.set(0, -THREE.MathUtils.degToRad(xf.northDeg), 0);
    sitePt.applyEuler(this.group.rotation);
    this.group.position.set(anchorRoom.x - sitePt.x, -elev, pz(anchorRoom.yp) - sitePt.z);
    this.group.visible = true;
    return true;
  }

  computeSunHours(
    scene: THREE.Scene,
    view: MappedView,
    xf: Required<PlanTransform>,
    dateISO: string,
    archGroup: THREE.Group,
    ceilingGroup: THREE.Group,
  ): SunHoursReport | null {
    const bal = view.rooms.find((r) => /^(balcony|terrace|garden)/.test(r.id));
    const liv =
      view.rooms.find((r) => /^living/.test(r.id)) ?? view.rooms.find((r) => /living/i.test(r.name));
    const spots = [
      bal && { name: bal.name.replace(/\s*\(\d+\)/, ''), p: new THREE.Vector3(bal.x, 1.0, pz(bal.yp)) },
      liv && { name: 'Living room', p: new THREE.Vector3(liv.x, 1.0, pz(liv.yp)) },
    ].filter((s): s is { name: string; p: THREE.Vector3 } => Boolean(s));
    if (!spots.length) return null;

    scene.updateMatrixWorld(true);
    const occluders: THREE.Object3D[] = [];
    const groups = this.info ? [archGroup, ceilingGroup, this.blocks] : [archGroup, ceilingGroup];
    for (const g of groups) {
      g.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.Material | undefined;
        if (mesh.isMesh && !mesh.userData.own && mat && !(mat.transparent && mat.opacity < 0.6)) {
          occluders.push(mesh);
        }
      });
    }

    const dirVec = new THREE.Vector3();
    const profile = (origin: THREE.Vector3, iso: string) => {
      const samples: (0 | 1 | 2)[] = [];
      let hours = 0;
      for (let h = SUN_T0; h < SUN_T1 - 1e-6; h += SUN_STEP) {
        const { alt, az } = sunPosition(iso, h + SUN_STEP / 2);
        let state: 0 | 1 | 2 = 0;
        if (alt > 0.5) {
          const [vx, vy, vz] = sunDirectionVec(alt, az, xf.northDeg, false);
          dirVec.set(vx, vy, vz);
          this.raycaster.set(origin, dirVec);
          state = this.raycaster.intersectObjects(occluders, false).length ? 1 : 2;
        }
        if (state === 2) hours += SUN_STEP;
        samples.push(state);
      }
      return { samples, hours };
    };

    const y = dateISO.slice(0, 4);
    const seasons: [string, string][] = [
      [`${y}-12-21`, '21 Dec'],
      [`${y}-03-20`, '20 Mar'],
      [`${y}-06-21`, '21 Jun'],
    ];

    const contextNote = this.info
      ? `With neighbouring buildings · ${this.info.u.b} apt ${this.info.u.apt}, ${floorName(this.info.u.floor).toLowerCase()}` +
        (this.info.assumed ? ' (assumed: open a unit from the site list to pick yours)' : '') +
        " · position ±10 m, flat ground, own building's other wings not included"
      : 'Apartment only: no building position for this model, so neighbours are not included';

    return {
      dateISO,
      spots: spots.map((s) => {
        const today = profile(s.p, dateISO);
        return {
          name: s.name,
          todayHours: today.hours,
          samples: today.samples,
          seasons: seasons.map(([d, label]) => ({ label, hours: profile(s.p, d).hours })),
        };
      }),
      contextNote,
    };
  }

  dispose(): void {
    this.geoCache.forEach((g) => g.dispose());
    this.neighborGeo?.dispose();
    this.geoCache.clear();
    this.matCtx.dispose();
    this.matCtxOwn.dispose();
    this.groundGeo.dispose();
    this.groundMat.dispose();
  }
}
