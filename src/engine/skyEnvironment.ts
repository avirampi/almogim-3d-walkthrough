import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

/**
 * Physical atmospheric Mediterranean Sky dome + PMREM Image-Based Lighting (IBL).
 * Feeds live sky & sun reflections into glass railings, sliding doors, solar panels,
 * rooftop plunge pools, and the Mediterranean Sea — automatically adapting as the
 * Haifa solar position changes from morning over Carmel to sunset over the sea.
 */
export class DynamicSkyController {
  readonly sky: Sky;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly skyScene = new THREE.Scene();
  private readonly envSky: Sky;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private lastBakedAlt = Number.NaN;
  private lastBakedAz = Number.NaN;

  constructor(renderer: THREE.WebGLRenderer) {
    this.sky = new Sky();
    this.sky.scale.setScalar(4000);
    this.sky.material.fog = false;

    // Separate tiny scene containing a mirrored Sky used solely to bake PMREM IBL
    this.envSky = new Sky();
    this.envSky.scale.setScalar(100);
    this.envSky.material.fog = false;
    this.skyScene.add(this.envSky);

    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();
    this.configureAtmosphere(this.sky, 45);
    this.configureAtmosphere(this.envSky, 45);
  }

  private configureAtmosphere(target: Sky, altDeg: number): void {
    const uniforms = target.material.uniforms;
    const lowSun = 1 - THREE.MathUtils.clamp((altDeg - 2) / 28, 0, 1);
    // Warm golden scattering near sunset/sunrise; crisp Mediterranean azure at midday
    uniforms.turbidity.value = 3.2 + lowSun * 5.2;
    uniforms.rayleigh.value = 1.15 + lowSun * 1.45;
    uniforms.mieCoefficient.value = 0.0038 + lowSun * 0.0055;
    uniforms.mieDirectionalG.value = 0.82;
  }

  /**
   * Updates the physical Sky shader sun direction, returns an atmospheric horizon color
   * for distance fog, and re-bakes PMREM IBL when sun orientation changes meaningfully.
   */
  update(
    scene: THREE.Scene,
    sunDir: [number, number, number],
    altDeg: number,
    azDeg: number,
    showSkyDome: boolean,
  ): THREE.Color {
    const sunVec = new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize();
    // Clamp lowest visual sky sun just above horizon so twilight retains subtle glow
    if (sunVec.y < -0.05) sunVec.y = -0.05;

    this.sky.visible = showSkyDome && altDeg > -6;
    this.configureAtmosphere(this.sky, altDeg);
    this.sky.material.uniforms.sunPosition.value.copy(sunVec);

    // Re-bake PMREM reflections when sun moves by >= 6° (keeps sun-slider dragging 60 FPS)
    const dAlt = Math.abs(altDeg - this.lastBakedAlt);
    const dAz = Math.abs(azDeg - this.lastBakedAz);
    const needsBake = Number.isNaN(this.lastBakedAlt) || dAlt >= 6 || dAz >= 8;
    if (needsBake) {
      this.lastBakedAlt = altDeg;
      this.lastBakedAz = azDeg;
      this.configureAtmosphere(this.envSky, altDeg);
      this.envSky.material.uniforms.sunPosition.value.copy(sunVec);
      const nextRT = this.pmrem.fromScene(this.skyScene, 0.035);
      if (this.envRT) this.envRT.dispose();
      this.envRT = nextRT;
      scene.environment = nextRT.texture;
    }

    // Harmonious coastal horizon fog color matching the physical sky at this solar elevation
    const day = THREE.MathUtils.clamp((altDeg + 4) / 34, 0, 1);
    const golden = THREE.MathUtils.clamp(1 - Math.abs(altDeg - 8) / 14, 0, 1) * (altDeg > -2 ? 1 : 0);
    const fogColor = new THREE.Color().setHSL(
      0.57 - golden * 0.48,
      0.38 + golden * 0.22,
      0.14 + day * 0.69 - golden * 0.04,
    );
    return fogColor;
  }

  dispose(scene: THREE.Scene): void {
    if (scene.environment === this.envRT?.texture) {
      scene.environment = null;
    }
    this.envRT?.dispose();
    this.envRT = null;
    this.pmrem.dispose();
    this.sky.geometry.dispose();
    (this.sky.material as THREE.Material).dispose();
    this.envSky.geometry.dispose();
    (this.envSky.material as THREE.Material).dispose();
  }
}
