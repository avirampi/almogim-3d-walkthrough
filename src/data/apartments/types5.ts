import { CEILING_H } from '../../engine/builders';
import type { ApartmentDef } from '../../types/apartment';

export const APARTMENTS_5: Record<string, ApartmentDef> = {
  'T-T5G': {
    title: 'Apt T-T5G · 5 Rooms',
    subtitle: '127 m² Interior + 25.7 m² Balcony',
    transform: { mirrorX: false, axisW: 8.87, northDeg: 270 },
    balconyDir: 180,
    blueprint: { url: 'blueprints/bldg-211-B2.pdf', page: 1 },
    variants: [
      {
        id: '2B-1',
        label: '2B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F1-G-50.pdf',
        transform: {},
      },
      {
        id: '2B-2-4',
        label: '2B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-2B-T-T5G-2-4-50.pdf',
        transform: {},
      },
      {
        id: '2B-5',
        label: '2B · floor 5',
        file: '637-ALL_M211_מכר-637-211-2B-T-T5G-5-50.pdf',
        transform: {},
      },
      {
        id: '4B-1',
        label: '4B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F1-G-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '4B-2-3',
        label: '4B · floors 2–3',
        file: '637-ALL_M211_מכר-637-211-4B-T-T5G-2-3-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '4B-4-5',
        label: '4B · floors 4–5',
        file: '637-ALL_M211_מכר-637-211-4B-T-T5G-4-5-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '5B-1',
        label: '5B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F1-G-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '5B-2-4',
        label: '5B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-5B-T-T5G-2-4-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '5B-5',
        label: '5B · floor 5',
        file: '637-ALL_M211_מכר-637-211-5B-T-T5G-5-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '6B-1',
        label: '6B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F1-G-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '6B-2-4',
        label: '6B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-6B-T-T5G-2-4-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '6B-5',
        label: '6B · floor 5',
        file: '637-ALL_M211_מכר-637-211-6B-T-T5G-5-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '8B-1',
        label: '8B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F1-T-T5G-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '8B-2-4',
        label: '8B · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-8B-T-T5G-2-4-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '8B-5',
        label: '8B · floor 5',
        file: '637-ALL_M214_מכר-637-214-8B-T-T5G-5-1.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '9B-1',
        label: '9B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F1-T-T5G-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '9B-2-3',
        label: '9B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-9B-T-T5G-2-3-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '9B-4-5',
        label: '9B · floors 4–5',
        file: '637-ALL_M214_מכר-637-214-9B-T-T5G-4-5-50.pdf',
        transform: { northDeg: 0 },
      },
      {
        id: '10B-1',
        label: '10B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F1-T-T5G-50.pdf',
        transform: {},
      },
      {
        id: '10B-2-4',
        label: '10B · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-10B-T-T5G-2-4-50.pdf',
        transform: {},
      },
      {
        id: '10B-5',
        label: '10B · floor 5',
        file: '637-ALL_M214_מכר-637-214-10B-T-T5G-5-50.pdf',
        transform: {},
      },
      {
        id: '12B-1',
        label: '12B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F1-T-T5G-50.pdf',
        transform: { mirrorX: true, northDeg: 270 },
      },
      {
        id: '12B-2-3',
        label: '12B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-12B-T-T5G-2-3-50.pdf',
        transform: { mirrorX: true, northDeg: 270 },
      },
      {
        id: '12B-4-5',
        label: '12B · floors 4–5',
        file: '637-ALL_M214_מכר-637-214-12B-T-T5G-4-5-50.pdf',
        transform: { mirrorX: true, northDeg: 270 },
      },
    ],
    center: { x: 4.4, yp: 8.2 },
    dollhouseCam: [13.5, 13.5, 8.5],
    topdownY: 24.5,
    fpsStart: [6.65, 1.6, -4.6],
    rooms: [
      {
        id: 'living',
        name: 'Living & Dining (5)',
        dim: '4.00 × 6.99 m',
        x: 6.65,
        yp: 7.2,
        cam: [6.65, 1.6, -4.5],
        look: [6.65, 1.3, -9.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '3.30 × 3.55 m',
        x: 7.0,
        yp: 12.6,
        cam: [6.4, 1.6, -10.8],
        look: [7.6, 1.2, -13.6],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Covered Balcony',
        dim: '25.7 m² (L)',
        x: 6.9,
        yp: 1.8,
        cam: [7.8, 1.6, -0.8],
        look: [5.5, 1.2, -3.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bed (1)',
        dim: '3.05 × 3.68 m',
        x: 1.75,
        yp: 3.6,
        cam: [2.8, 1.6, -4.6],
        look: [1.0, 1.1, -2.8],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.67 × 1.86 m',
        x: 4.2,
        yp: 2.75,
        cam: [4.2, 1.6, -2.7],
        look: [4.2, 1.0, -2.0],
        quick: false,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '3.45 × 2.80 m',
        x: 1.95,
        yp: 6.95,
        cam: [3.2, 1.6, -7.2],
        look: [1.0, 1.1, -6.5],
        quick: true,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.45 × 2.80 m',
        x: 1.95,
        yp: 9.85,
        cam: [3.2, 1.6, -9.4],
        look: [1.0, 1.1, -10.2],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad (4)',
        dim: '3.16 × 2.92 m',
        x: 1.85,
        yp: 13.0,
        cam: [3.0, 1.6, -12.6],
        look: [1.0, 1.1, -13.4],
        quick: true,
      },
      {
        id: 'mainbath',
        name: 'Main Bath',
        dim: '2.33 × 2.25 m',
        x: 4.35,
        yp: 15.4,
        cam: [3.8, 1.6, -14.6],
        look: [4.8, 1.1, -15.8],
        quick: true,
      },
      {
        id: 'service',
        name: 'Service',
        dim: '1.40 × 1.80 m',
        x: 2.4,
        yp: 15.6,
        cam: [2.4, 1.6, -15.0],
        look: [2.4, 1.0, -16.0],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.10 × 1.75 m',
        x: 5.2,
        yp: 11.75,
        cam: [4.85, 1.6, -11.3],
        look: [5.35, 1.1, -12.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.0, 0.0, 8.77, 1.57, m.matDeck, 0.0);
      b.addFloorRect(5.04, 1.57, 8.77, 3.6, m.matDeck, 0.0);
      b.addFloorRect(4.55, 3.6, 8.77, 14.47, m.matPorcelain, 0.015);
      b.addFloorRect(3.72, 3.7, 4.55, 14.24, m.matPorcelain, 0.015);
      b.addFloorRect(0.11, 1.68, 3.32, 5.52, m.matOak, 0.016);
      b.addFloorRect(3.32, 3.7, 4.6, 5.52, m.matOak, 0.016);
      b.addFloorRect(3.72, 5.52, 4.6, 6.15, m.matOak, 0.016);
      b.addFloorRect(0.11, 5.52, 3.72, 8.42, m.matOak, 0.016);
      b.addFloorRect(0.11, 8.42, 3.72, 11.32, m.matOak, 0.016);
      b.addFloorRect(0.14, 11.41, 3.58, 14.6, m.matOak, 0.016);
      b.addFloorRect(3.32, 1.68, 5.09, 3.7, m.matBathTile, 0.017);
      b.addFloorRect(4.6, 10.81, 5.8, 12.66, m.matBathTile, 0.018);
      b.addFloorRect(3.15, 14.24, 5.64, 16.65, m.matBathTile, 0.017);
      b.addFloorRect(1.65, 14.65, 3.15, 16.65, m.matBathTile, 0.017);
      b.addFloorRect(0.11, 14.65, 1.65, 16.65, m.matBathTile, 0.005);

      // Railings
      b.addRailing(0.04, 0.04, 8.73, 0.04, 1.05);
      b.addRailing(0.04, 0.04, 0.04, 1.57, 1.05);
      b.addRailing(8.73, 0.04, 8.73, 3.6, 1.05);

      // Exterior walls
      b.addWall(0.11, 1.68, 0.11, 11.41, 0.22, {
        openings: [
          { offset: 1.25, width: 1.2, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 4.65, width: 1.2, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 7.55, width: 1.2, sill: 1.05, height: 1.15, type: 'window' },
        ],
      });
      b.addWall(0.11, 1.68, 5.15, 1.68, 0.22, {
        openings: [
          { offset: 0.65, width: 2.0, sill: 0.0, height: 2.21, type: 'sliding_door' },
          { offset: 3.8, width: 0.6, sill: 1.05, height: 1.15, type: 'window' },
        ],
      });
      b.addWall(5.1, 1.68, 5.1, 3.71, 0.22);
      b.addWall(5.04, 3.71, 8.76, 3.71, 0.22, {
        openings: [{ offset: 0.36, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }],
      });
      b.addWall(8.76, 3.71, 8.76, 14.47, 0.22, {
        openings: [{ offset: 5.5, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(5.64, 14.47, 8.76, 14.47, 0.22, {
        openings: [{ offset: 0.95, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(5.64, 14.47, 5.64, 16.65, 0.22);
      b.addWall(1.65, 16.65, 5.64, 16.65, 0.22, {
        openings: [{ offset: 2.4, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addLouverWall(0.11, 14.6, 0.11, 16.65);
      b.addLouverWall(0.11, 16.65, 1.65, 16.65);

      // Mamad (0.28m)
      b.addWall(0.14, 11.41, 0.14, 14.6, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.1, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(0.14, 11.41, 3.58, 11.41, 0.28, { isMamad: true });
      b.addWall(0.14, 14.6, 3.58, 14.6, 0.28, { isMamad: true });
      b.addWall(3.58, 11.41, 3.58, 14.6, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.15, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });

      // Interior partitions
      b.addWall(3.32, 1.79, 3.32, 3.7, 0.1, {
        openings: [{ offset: 0.95, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(3.32, 3.7, 5.04, 3.7, 0.1);
      b.addWall(0.22, 5.52, 3.72, 5.52, 0.1);
      b.addWall(0.22, 8.42, 3.72, 8.42, 0.1);
      b.addWall(3.72, 5.52, 3.72, 11.32, 0.1, {
        openings: [
          { offset: 1.75, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 },
          { offset: 3.25, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: -1 },
        ],
      });
      b.addWall(1.65, 14.74, 1.65, 16.54, 0.1, {
        openings: [{ offset: 0.5, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(3.15, 14.65, 3.15, 16.54, 0.1);
      b.addWall(3.15, 14.24, 5.58, 14.24, 0.1, {
        openings: [{ offset: 0.75, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(4.6, 3.7, 4.6, 9.55, 0.1);
      b.addWall(3.72, 6.15, 4.6, 6.15, 0.1, {
        openings: [{ offset: 0.06, width: 0.78, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(5.3, 12.66, 5.3, 14.47, 0.1);
      b.addWall(7.95, 10.75, 8.65, 10.75, 0.1);
      b.addWall(4.6, 10.81, 5.8, 10.81, 0.1);
      b.addWall(5.8, 10.81, 5.8, 12.66, 0.1);
      b.addWall(4.6, 12.66, 5.8, 12.66, 0.1);
      b.addWall(4.6, 10.81, 4.6, 12.66, 0.1, {
        openings: [{ offset: 0.18, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });

      // Ceiling
      b.addCeilingRect(0.0, 1.57, 5.15, 16.65);
      b.addCeilingRect(5.04, 3.6, 8.85, 14.55);
      b.addCeilingRect(0.0, 0.0, 8.85, 3.65);

      // Furniture
      b.addBox(6.75, 5.75, 0.018, 2.8, 2.2, 0.012, m.matFabricBeige);
      b.addBox(5.3, 5.75, 0.02, 0.9, 2.5, 0.4, m.matFabricGrey);
      b.addBox(4.95, 5.75, 0.4, 0.2, 2.5, 0.42, m.matFabricGrey);
      b.addBox(6.05, 6.6, 0.02, 1.15, 0.85, 0.4, m.matFabricGrey);
      b.addBox(6.65, 5.55, 0.02, 0.75, 1.1, 0.36, m.matWoodDark);
      b.addBox(8.42, 5.75, 0.02, 0.42, 2.2, 0.45, m.matWoodLight);
      b.addBox(8.6, 5.75, 0.95, 0.06, 1.45, 0.82, m.matDarkScreen);
      b.addBox(6.35, 8.9, 0.73, 0.95, 1.8, 0.05, m.matWoodLight);
      b.addBox(6.35, 8.2, 0.02, 0.65, 0.08, 0.71, m.matAluminum);
      b.addBox(6.35, 9.6, 0.02, 0.65, 0.08, 0.71, m.matAluminum);
      for (let i = -1; i <= 1; i++) {
        b.addBox(5.68, 8.9 + i * 0.56, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(7.02, 8.9 + i * 0.56, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(7.15, 14.06, 0.02, 2.95, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(7.15, 14.06, 0.9, 2.95, 0.62, 0.04, m.matCounter);
      b.addBox(7.15, 14.16, 1.5, 1.2, 0.36, 0.75, m.matWoodLight);
      b.addBox(6.75, 14.06, 0.945, 0.65, 0.5, 0.015, m.matDarkScreen);
      b.addBox(8.35, 12.6, 0.02, 0.6, 2.35, 0.88, m.matWhiteGloss);
      b.addBox(8.35, 12.6, 0.9, 0.62, 2.35, 0.04, m.matCounter);
      b.addBox(8.46, 12.6, 1.5, 0.36, 2.1, 0.75, m.matWoodLight);
      b.addBox(8.35, 12.75, 0.93, 0.45, 0.6, 0.03, m.matSteel);
      b.addBox(8.22, 11.18, 0.02, 0.78, 0.86, 1.95, m.matSteel);

      b.addBed(1.25, 3.3, 1.6, 2.0, 'west');
      b.addBox(0.45, 2.22, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(0.45, 4.38, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(1.75, 5.16, 0.02, 3.0, 0.6, 2.35, m.matWhiteGloss);

      b.addBox(4.55, 2.28, 0.02, 0.9, 0.9, 0.05, m.matWhiteGloss);
      b.addBox(4.1, 2.28, 0.025, 0.02, 0.9, 2.05, m.matGlass);
      b.addToilet(3.65, 2.15, Math.PI);
      b.addVanity(4.3, 3.4, 1.05, 0.45, 0);

      b.addBed(1.25, 6.45, 1.2, 2.0, 'west');
      b.addDesk(0.75, 7.65, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.45, 8.06, 0.02, 1.8, 0.6, 2.3, m.matWhiteGloss);

      b.addBed(1.25, 10.35, 1.2, 2.0, 'west');
      b.addDesk(0.75, 9.2, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.45, 8.78, 0.02, 1.8, 0.6, 2.3, m.matWhiteGloss);

      b.addBed(1.3, 13.65, 1.2, 2.0, 'west');
      b.addDesk(0.8, 12.35, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.35, 11.88, 0.02, 1.6, 0.58, 2.25, m.matWhiteGloss);

      b.addBox(5.12, 15.4, 0.02, 0.75, 1.7, 0.52, m.matWhiteGloss);
      b.addVanity(4.15, 16.25, 1.0, 0.48, 0);
      b.addToilet(3.45, 16.15, 0);

      b.addBox(2.05, 16.1, 0.02, 0.62, 0.62, 0.85, m.matWhiteGloss);
      b.addBox(2.72, 16.1, 0.02, 0.62, 0.62, 0.85, m.matWhiteGloss);
      b.addBox(0.85, 15.8, 0.05, 0.85, 0.4, 0.75, m.matSteel);

      b.addToilet(5.05, 12.3, 0);
      b.addBox(5.58, 12.42, 0.02, 0.32, 0.32, CEILING_H, m.matWall, b.archGroup);
      b.addVanity(5.56, 11.45, 0.5, 0.32, -Math.PI / 2);

      b.addBox(7.25, 1.15, 0.02, 1.9, 0.8, 0.42, m.matFabricBeige);
      b.addBox(7.25, 2.25, 0.02, 1.0, 0.6, 0.36, m.matWoodDark);
      b.addBox(5.85, 1.85, 0.02, 0.75, 0.75, 0.42, m.matFabricBeige);
      b.addPlanter(8.35, 0.55);
      b.addPlanter(0.55, 0.65);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 2: T-T5I (126.4 m² + 31.0 m² Balcony, Floor 1, Apt 3)
  // -----------------------------------------------------------------------,

  'T-T5I': {
    title: 'Apt T-T5I · 5 Rooms',
    subtitle: '126.4 m² Interior + 31.0 m² Balcony · Floor 1 (Apt 3)',
    transform: { mirrorX: false, axisW: 12.2, northDeg: 0 },
    balconyDir: 180,
    blueprint: { url: 'blueprints/site/637-ALL_M211_מכר-637-211-3C-T-T5I-2-3-50.pdf', page: 1 },
    variants: [
      {
        id: '3C-1',
        label: '3C · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-3C-F1-I-50-1.pdf',
        transform: {},
      },
      {
        id: '3C-2-3',
        label: '3C · floors 2–3',
        file: '637-ALL_M211_מכר-637-211-3C-T-T5I-2-3-50.pdf',
        transform: {},
      },
      {
        id: '3C-4-5',
        label: '3C · floors 4–5',
        file: '637-ALL_M211_מכר-637-211-3C-T-T5I-4-5-50-1.pdf',
        transform: {},
      },
      {
        id: '11C-0',
        label: '11C · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-11C-F00-T-T5I-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: '11C-1',
        label: '11C · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-11C-F1-T-T5I-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: '11C-2',
        label: '11C · floor 2',
        file: '637-ALL_M214_מכר-637-214-11C-T-T5I-2-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: '11C-3-4',
        label: '11C · floors 3–4',
        file: '637-ALL_M214_מכר-637-214-11C-T-T5I-3-4-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: 'C14-1',
        label: 'C14 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-C14-T-T5I-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'C14-2-4',
        label: 'C14 · floors 2–4',
        file: '637-ALL_M215_מכר-637-215-C14-2-3-4-T-T5I-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'C14-5',
        label: 'C14 · floor 5',
        file: '637-ALL_M215_מכר-637-215-C14-5-T-T5I-50-haifa.pdf',
        transform: {},
      },
    ],
    center: { x: 6.0, yp: 8.2 },
    dollhouseCam: [17.0, 14.5, 9.0],
    topdownY: 26.5,
    fpsStart: [8.8, 1.6, -5.0],
    rooms: [
      {
        id: 'living',
        name: 'Living Room (5)',
        dim: '4.60 × 4.00 m',
        x: 9.85,
        yp: 4.85,
        cam: [8.5, 1.6, -4.8],
        look: [11.5, 1.2, -4.8],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '2.00 × 3.85 m',
        x: 6.5,
        yp: 4.8,
        cam: [7.2, 1.6, -5.6],
        look: [6.0, 1.1, -3.5],
        quick: true,
      },
      {
        id: 'dining',
        name: 'Dining Area',
        dim: '3.00 × 2.65 m',
        x: 7.4,
        yp: 8.2,
        cam: [7.5, 1.6, -6.5],
        look: [7.4, 1.1, -8.5],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Covered Balcony',
        dim: '31.0 m² (11.9m)',
        x: 8.8,
        yp: 1.35,
        cam: [10.5, 1.6, -1.3],
        look: [6.5, 1.2, -2.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bed (1)',
        dim: '3.60 × 3.25 m',
        x: 3.55,
        yp: 3.45,
        cam: [4.2, 1.6, -4.6],
        look: [3.2, 1.1, -2.5],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.45 × 3.25 m',
        x: 0.95,
        yp: 3.45,
        cam: [1.1, 1.6, -3.5],
        look: [0.9, 1.0, -2.5],
        quick: false,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '3.55 × 2.80 m',
        x: 2.0,
        yp: 6.6,
        cam: [3.2, 1.6, -6.6],
        look: [1.0, 1.1, -6.6],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad (4)',
        dim: '3.30 × 2.83 m',
        x: 1.95,
        yp: 9.7,
        cam: [3.1, 1.6, -9.7],
        look: [1.0, 1.1, -9.7],
        quick: true,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.55 × 2.80 m',
        x: 2.0,
        yp: 12.8,
        cam: [3.2, 1.6, -12.8],
        look: [1.0, 1.1, -12.8],
        quick: true,
      },
      {
        id: 'mainbath',
        name: 'Main Bath',
        dim: '2.35 × 2.35 m',
        x: 4.25,
        yp: 15.45,
        cam: [3.9, 1.6, -14.7],
        look: [4.7, 1.1, -15.9],
        quick: false,
      },
      {
        id: 'service',
        name: 'Service',
        dim: '1.35 × 1.85 m',
        x: 2.3,
        yp: 15.6,
        cam: [2.3, 1.6, -15.0],
        look: [2.3, 1.0, -16.0],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.00 × 1.60 m',
        x: 5.45,
        yp: 8.55,
        cam: [5.0, 1.6, -8.3],
        look: [5.5, 1.1, -8.8],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.0, 0.0, 12.18, 1.62, m.matDeck, 0.0);
      b.addFloorRect(5.47, 1.62, 12.18, 2.65, m.matDeck, 0.0);

      // Living, Kitchen, Dining, Hallway (Porcelain)
      b.addFloorRect(5.47, 2.76, 12.07, 6.95, m.matPorcelain, 0.015);
      b.addFloorRect(5.47, 6.95, 9.25, 9.56, m.matPorcelain, 0.015);
      b.addFloorRect(3.77, 5.19, 5.47, 14.28, m.matPorcelain, 0.015);

      // Bedrooms (Light Oak)
      b.addFloorRect(1.72, 1.73, 5.42, 5.14, m.matOak, 0.016); // Master Bed
      b.addFloorRect(0.11, 5.14, 3.82, 8.04, m.matOak, 0.016); // Bed 2
      b.addFloorRect(0.14, 8.18, 3.68, 11.24, m.matOak, 0.016); // Mamad
      b.addFloorRect(0.11, 11.33, 3.82, 14.23, m.matOak, 0.016); // Bed 3

      // Bathrooms & Service (Ceramic Tile)
      b.addFloorRect(0.11, 1.73, 1.72, 5.14, m.matBathTile, 0.017); // Master Bath
      b.addFloorRect(4.9, 7.75, 6.0, 9.45, m.matBathTile, 0.018); // Guest WC
      b.addFloorRect(3.05, 14.28, 5.5, 16.63, m.matBathTile, 0.017); // Main Bath
      b.addFloorRect(1.6, 14.7, 3.05, 16.63, m.matBathTile, 0.017); // Service
      b.addFloorRect(0.11, 14.28, 1.6, 16.63, m.matBathTile, 0.005); // AC Niche

      // Balcony Railings (11.9m South span)
      b.addRailing(0.04, 0.04, 12.14, 0.04, 1.05);
      b.addRailing(0.04, 0.04, 0.04, 1.62, 1.05);
      b.addRailing(12.14, 0.04, 12.14, 2.65, 1.05);

      // Exterior Walls (0.22m)
      // West exterior wall (Master Bath -> Bed 2 -> Mamad -> Bed 3)
      b.addWall(0.11, 1.73, 0.11, 8.18, 0.22, {
        openings: [
          { offset: 4.25, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 2
        ],
      });
      b.addWall(0.11, 11.24, 0.11, 14.28, 0.22, {
        openings: [
          { offset: 0.9, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3
        ],
      });

      // South exterior wall of Master Bath + Master Bed
      b.addWall(0.11, 1.73, 5.47, 1.73, 0.22, {
        openings: [
          { offset: 0.7, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master Bath
          { offset: 2.0, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master Bed W
          { offset: 4.1, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master Bed E
        ],
      });
      // Step North from Master Bed to Kitchen/Living
      b.addWall(5.47, 1.73, 5.47, 2.76, 0.22);

      // South exterior wall of Kitchen + Living Room
      b.addWall(5.47, 2.76, 12.18, 2.76, 0.22, {
        openings: [
          { offset: 0.9, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 3.1, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living Room
        ],
      });

      // East exterior wall of Living Room
      b.addWall(12.18, 2.76, 12.18, 6.98, 0.22);
      // North exterior wall of Living Room stepping West to entry
      b.addWall(9.25, 6.98, 12.18, 6.98, 0.22);
      // East exterior wall of Entry Foyer (Main Entry Door 1.00 x 2.10)
      b.addWall(9.25, 6.98, 9.25, 8.65, 0.22, {
        openings: [{ offset: 0.35, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(8.55, 8.65, 9.25, 8.65, 0.22);
      b.addWall(8.55, 8.65, 8.55, 9.56, 0.22);
      // North exterior wall of Dining + Guest WC
      b.addWall(5.56, 9.56, 8.55, 9.56, 0.22);
      // East exterior wall of Hallway + Main Bath (stepping North)
      b.addWall(5.56, 9.56, 5.56, 16.63, 0.22);
      // North exterior wall of Service + Main Bath
      b.addWall(1.6, 16.63, 5.56, 16.63, 0.22, {
        openings: [{ offset: 2.0, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }],
      });
      // Louvered AC Niche
      b.addLouverWall(0.11, 14.28, 0.11, 16.63);
      b.addLouverWall(0.11, 16.63, 1.6, 16.63);

      // Mamad Reinforced Walls (0.28m)
      b.addWall(0.14, 8.18, 0.14, 11.24, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.05, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(0.14, 8.18, 3.68, 8.18, 0.28, { isMamad: true });
      b.addWall(0.14, 11.24, 3.68, 11.24, 0.28, { isMamad: true });
      b.addWall(3.68, 8.18, 3.68, 11.24, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.55, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });

      // Interior Partitions (0.10m)
      // Master Bath / Master Bed divider
      b.addWall(1.72, 1.84, 1.72, 5.14, 0.1, {
        openings: [{ offset: 1.5, width: 0.78, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      // Master Bed / Bed 2 divider
      b.addWall(0.22, 5.14, 3.82, 5.14, 0.1);
      // Master Bed / Kitchen divider
      b.addWall(5.42, 2.76, 5.42, 6.72, 0.1);
      // Master Suite entry door (between Bed 2 East wall and Master/Kitchen wall)
      b.addWall(3.82, 5.75, 4.72, 5.75, 0.1, {
        openings: [{ offset: 0.06, width: 0.78, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(4.72, 5.75, 5.42, 5.75, 0.1);
      // Kitchen Fridge top return wall
      b.addWall(4.85, 6.72, 6.15, 6.72, 0.1);

      // Bed 2 East wall
      b.addWall(3.82, 5.14, 3.82, 8.08, 0.1, {
        openings: [{ offset: 1.1, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      // Bed 3 East wall
      b.addWall(3.82, 11.33, 3.82, 14.23, 0.1, {
        openings: [{ offset: 1.15, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Guest WC (1.00 x 1.60) anchored to North Dining wall
      b.addWall(4.9, 7.75, 6.0, 7.75, 0.1); // South
      b.addWall(6.0, 7.75, 6.0, 9.45, 0.1); // East (faces Dining)
      b.addWall(4.9, 7.75, 4.9, 9.45, 0.1, {
        openings: [{ offset: 0.18, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });

      // Main Bath & Service partitions
      b.addWall(1.6, 14.28, 1.6, 16.52, 0.1, {
        openings: [{ offset: 0.85, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(1.6, 14.7, 3.05, 14.7, 0.1);
      b.addWall(3.05, 14.28, 3.05, 16.52, 0.1);
      b.addWall(3.05, 14.28, 5.45, 14.28, 0.1, {
        openings: [{ offset: 0.75, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Ceiling
      b.addCeilingRect(0.0, 0.0, 12.2, 7.0);
      b.addCeilingRect(0.0, 7.0, 9.25, 9.6);
      b.addCeilingRect(0.0, 9.6, 5.6, 16.65);

      // Furniture
      // Living Room
      b.addBox(9.8, 4.85, 0.018, 3.0, 2.4, 0.012, m.matFabricBeige);
      b.addBox(8.55, 4.85, 0.02, 0.9, 2.5, 0.4, m.matFabricGrey);
      b.addBox(8.2, 4.85, 0.4, 0.2, 2.5, 0.42, m.matFabricGrey);
      b.addBox(9.65, 5.85, 0.02, 1.3, 0.85, 0.4, m.matFabricGrey);
      b.addBox(9.8, 4.75, 0.02, 0.85, 1.1, 0.36, m.matWoodDark);
      b.addBox(11.82, 4.85, 0.02, 0.42, 2.2, 0.45, m.matWoodLight);
      b.addBox(12.0, 4.85, 0.95, 0.06, 1.5, 0.84, m.matDarkScreen);

      // Kitchen (L-shape along West & South walls)
      b.addBox(5.82, 4.65, 0.02, 0.6, 2.95, 0.88, m.matWhiteGloss);
      b.addBox(5.82, 4.65, 0.9, 0.62, 2.95, 0.04, m.matCounter);
      b.addBox(5.82, 4.5, 0.945, 0.5, 0.65, 0.015, m.matDarkScreen); // Cooktop
      b.addBox(6.65, 3.18, 0.02, 1.75, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(6.65, 3.18, 0.9, 1.75, 0.62, 0.04, m.matCounter);
      b.addBox(6.85, 3.18, 0.93, 0.6, 0.45, 0.03, m.matSteel); // Sink under South window
      b.addBox(5.88, 6.28, 0.02, 0.76, 0.84, 1.95, m.matSteel); // Fridge

      // Dining Area
      b.addBox(7.25, 8.2, 0.73, 0.95, 1.75, 0.05, m.matWoodLight);
      for (let i = -1; i <= 1; i++) {
        b.addBox(6.6, 8.2 + i * 0.54, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(7.9, 8.2 + i * 0.54, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Hallway built-in linen closet along East hallway wall
      b.addBox(5.15, 11.8, 0.02, 0.58, 3.8, 2.35, m.matWhiteGloss);

      // Master Bedroom (head South between the two 60/115 windows)
      b.addBed(3.35, 2.88, 1.6, 2.0, 'south');
      b.addBox(2.25, 2.15, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(4.45, 2.15, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(5.05, 3.45, 0.02, 0.6, 3.1, 2.35, m.matWhiteGloss); // Wardrobe East wall
      b.addBox(2.85, 4.92, 0.95, 1.25, 0.06, 0.72, m.matDarkScreen); // TV North wall

      // Master Bath
      b.addBox(0.92, 4.55, 0.02, 1.35, 0.9, 0.05, m.matWhiteGloss); // Shower N
      b.addVanity(0.5, 3.45, 0.9, 0.45, Math.PI / 2);
      b.addToilet(0.95, 2.18, Math.PI);

      // Bed 2, Mamad, Bed 3
      b.addBed(1.25, 7.15, 1.2, 2.0, 'west');
      b.addDesk(0.75, 5.95, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.55, 5.5, 0.02, 1.8, 0.58, 2.3, m.matWhiteGloss);

      b.addBed(1.3, 8.95, 1.2, 2.0, 'west');
      b.addDesk(0.8, 10.3, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.45, 10.75, 0.02, 1.6, 0.58, 2.25, m.matWhiteGloss);

      b.addBed(1.25, 13.4, 1.2, 2.0, 'west');
      b.addDesk(0.75, 12.15, 1.0, 0.55, Math.PI / 2);
      b.addBox(2.55, 11.7, 0.02, 1.8, 0.58, 2.3, m.matWhiteGloss);

      // Main Bath, Service, Guest WC
      b.addBox(5.05, 15.45, 0.02, 0.75, 1.7, 0.52, m.matWhiteGloss);
      b.addVanity(4.1, 16.25, 0.95, 0.48, 0);
      b.addToilet(3.38, 16.15, 0);
      b.addBox(1.98, 16.15, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(2.65, 16.15, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(0.85, 15.6, 0.05, 0.85, 0.4, 0.75, m.matSteel);
      b.addToilet(5.45, 9.1, 0);
      b.addVanity(5.78, 8.2, 0.48, 0.3, -Math.PI / 2);

      // Balcony Lounge
      b.addBox(9.2, 0.9, 0.02, 2.2, 0.8, 0.42, m.matFabricBeige);
      b.addBox(9.2, 1.85, 0.02, 1.1, 0.6, 0.36, m.matWoodDark);
      b.addBox(7.2, 1.3, 0.02, 0.8, 0.8, 0.42, m.matFabricBeige);
      b.addPlanter(11.65, 0.55);
      b.addPlanter(0.55, 0.55);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 3: T-T5C (128.3 m² + 43.7 m² East Balcony, Floors 2-5)
  // NOTE: coordinates were authored MIRRORED (x measured from the East edge).
  //       transform.mirrorX flips them into true orientation at build time.
  //       Compass words in the comments below describe the TRUE (post-mirror) layout.
  // -----------------------------------------------------------------------,

  'T-T5C': {
    title: 'Apt T-T5C · 5 Rooms',
    subtitle: '128.3 m² Interior + 43.7 m² East Balcony · Floors 2–5',
    transform: { mirrorX: true, axisW: 13.6, northDeg: 0 },
    balconyDir: 270, // authored mirrored: plan-West here = East after mirrorX
    blueprint: { url: 'blueprints/site/637-ALL_M215_מכר-637-215-D15-2-3-4-5-T-T5C-50-F.pdf', page: 1 },
    variants: [
      {
        id: 'D15-2-5',
        label: 'D15 · floors 2–5',
        file: '637-ALL_M215_מכר-637-215-D15-2-3-4-5-T-T5C-50-F.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'D13-1',
        label: 'D13 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-T5C-50-haifa.pdf',
        transform: { mirrorX: false },
      },
      {
        id: 'D13-2-4',
        label: 'D13 · floors 2–4',
        file: '637-ALL_M215_מכר-637-215-D13-2-3-4-T-T5C-50-haifa.pdf',
        transform: { mirrorX: false },
      },
    ],
    center: { x: 6.8, yp: 6.8 },
    dollhouseCam: [18.0, 15.0, 8.0],
    topdownY: 26.5,
    fpsStart: [6.6, 1.6, -4.5],
    rooms: [
      {
        id: 'living',
        name: 'Living Room (5)',
        dim: '4.10 × 4.17 m',
        x: 6.55,
        yp: 5.05,
        cam: [6.6, 1.6, -3.5],
        look: [6.6, 1.2, -6.5],
        quick: true,
      },
      {
        id: 'dining',
        name: 'Dining Area',
        dim: '4.30 × 2.75 m',
        x: 7.35,
        yp: 1.6,
        cam: [8.8, 1.6, -1.6],
        look: [6.5, 1.1, -1.6],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '3.55 × 2.75 m',
        x: 11.55,
        yp: 1.6,
        cam: [10.0, 1.6, -1.8],
        look: [12.5, 1.1, -1.4],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'East Balcony',
        dim: '43.7 m² (9.38m)',
        x: 2.0,
        yp: 7.5,
        cam: [1.5, 1.6, -4.0],
        look: [3.8, 1.2, -8.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bed (1)',
        dim: '3.05 × 3.18 m',
        x: 5.55,
        yp: 10.6,
        cam: [6.6, 1.6, -9.6],
        look: [5.0, 1.1, -11.2],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.90 × 1.70 m',
        x: 5.0,
        yp: 8.1,
        cam: [5.5, 1.6, -8.1],
        look: [4.5, 1.0, -8.1],
        quick: false,
      },
      {
        id: 'mamad',
        name: 'Mamad (2)',
        dim: '3.20 × 2.75 m',
        x: 11.65,
        yp: 4.6,
        cam: [10.4, 1.6, -4.6],
        look: [12.5, 1.1, -4.6],
        quick: true,
      },
      {
        id: 'bed4',
        name: 'Bedroom 4',
        dim: '2.80 × 3.35 m',
        x: 8.6,
        yp: 11.8,
        cam: [8.6, 1.6, -10.5],
        look: [8.6, 1.1, -12.8],
        quick: true,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.45 × 2.80 m',
        x: 11.85,
        yp: 12.1,
        cam: [10.5, 1.6, -11.4],
        look: [12.5, 1.1, -12.4],
        quick: true,
      },
      {
        id: 'mainbath',
        name: 'Main Bath',
        dim: '1.80 × 2.30 m',
        x: 10.8,
        yp: 7.4,
        cam: [10.3, 1.6, -7.4],
        look: [11.2, 1.1, -7.4],
        quick: false,
      },
      {
        id: 'service',
        name: 'Service',
        dim: '1.50 × 2.25 m',
        x: 12.55,
        yp: 7.4,
        cam: [12.2, 1.6, -7.4],
        look: [12.8, 1.0, -7.4],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.15 × 1.72 m',
        x: 8.1,
        yp: 8.1,
        cam: [8.4, 1.6, -7.8],
        look: [8.0, 1.1, -8.5],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      // Massive East Balcony (9.32m x 4.38m / 3.83m)
      b.addFloorRect(0.0, 2.97, 4.38, 7.14, m.matDeck, 0.0);
      b.addFloorRect(0.0, 7.14, 3.83, 12.29, m.matDeck, 0.0);

      // Dining, Kitchen, Living, Central Hallway (Porcelain)
      b.addFloorRect(5.35, 0.11, 13.4, 2.97, m.matPorcelain, 0.015);
      b.addFloorRect(4.49, 2.97, 9.8, 7.14, m.matPorcelain, 0.015);
      b.addFloorRect(8.7, 7.14, 9.85, 10.15, m.matPorcelain, 0.015);

      // Bedrooms (Light Oak)
      b.addFloorRect(3.94, 9.04, 7.15, 12.29, m.matOak, 0.016); // Master Bed
      b.addFloorRect(6.0, 7.24, 7.5, 9.04, m.matOak, 0.016); // Master Dressing
      b.addFloorRect(7.15, 9.04, 7.5, 9.6, m.matOak, 0.016); // Master Dressing alcove
      b.addFloorRect(9.91, 3.11, 13.4, 6.14, m.matOak, 0.016); // Mamad (Bed 2)
      b.addFloorRect(7.15, 10.15, 10.05, 13.55, m.matOak, 0.016); // Bed 4
      b.addFloorRect(10.05, 10.65, 13.6, 13.55, m.matOak, 0.016); // Bed 3
      b.addFloorRect(10.05, 9.45, 10.95, 10.65, m.matOak, 0.016); // Bed 3 entry

      // Bathrooms & Service (Ceramic Tile)
      b.addFloorRect(3.94, 7.24, 6.0, 9.04, m.matBathTile, 0.017); // Master Bath
      b.addFloorRect(7.5, 7.24, 8.7, 9.04, m.matBathTile, 0.018); // Guest WC
      b.addFloorRect(9.85, 6.24, 11.75, 8.6, m.matBathTile, 0.017); // Main Bath
      b.addFloorRect(11.75, 6.24, 13.4, 8.6, m.matBathTile, 0.017); // Service
      b.addFloorRect(11.0, 8.6, 13.45, 10.6, m.matBathTile, 0.005); // AC Niche

      // Balcony Railings (East + South + North)
      b.addRailing(0.04, 3.0, 0.04, 12.26, 1.05);
      b.addRailing(0.04, 3.0, 4.38, 3.0, 1.05);
      b.addRailing(0.04, 12.26, 3.83, 12.26, 1.05);

      // Exterior Walls (0.22m)
      // South exterior wall of Dining + Entry + Kitchen
      b.addWall(5.35, 0.11, 13.4, 0.11, 0.22, {
        openings: [{ offset: 3.1, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });
      // East exterior wall of Dining stepping East to Living
      b.addWall(5.35, 0.11, 5.35, 2.97, 0.22);
      b.addWall(4.49, 2.97, 5.35, 2.97, 0.22);

      // East exterior wall of Living Room (3.00 x 2.21 sliding door)
      b.addWall(4.49, 2.97, 4.49, 7.19, 0.22, {
        openings: [{ offset: 0.65, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }],
      });
      // Step East from Living Room to Master Suite
      b.addWall(3.94, 7.19, 4.49, 7.19, 0.22);
      // East exterior wall of Master Bath + Master Bed
      b.addWall(3.94, 7.19, 3.94, 12.29, 0.22, {
        openings: [
          { offset: 0.55, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master Bath
          { offset: 2.45, width: 2.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Master Bed
        ],
      });
      // North exterior wall of Master Bed
      b.addWall(3.94, 12.29, 7.15, 12.29, 0.22, {
        openings: [{ offset: 0.95, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      // Step North from Master Bed to Bed 4
      b.addWall(7.15, 12.29, 7.15, 13.55, 0.22);
      // North exterior wall of Bed 4 + Bed 3
      b.addWall(7.15, 13.55, 13.6, 13.55, 0.22, {
        openings: [
          { offset: 0.95, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 4
          { offset: 4.1, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3 N
        ],
      });
      // West exterior wall of Bed 3 (corner window!)
      b.addWall(13.6, 10.6, 13.6, 13.55, 0.22, {
        openings: [{ offset: 1.15, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      // Louvered AC Niche West wall
      b.addLouverWall(13.5, 8.6, 13.5, 10.6);
      // West exterior wall of Service + Kitchen
      b.addWall(13.4, 6.14, 13.4, 8.6, 0.22);
      b.addWall(13.4, 0.11, 13.4, 3.11, 0.22, {
        openings: [{ offset: 1.05, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }], // Kitchen
      });

      // Mamad / Bedroom 2 Reinforced Walls (0.28m)
      b.addWall(13.39, 3.11, 13.39, 6.14, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.0, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(9.91, 3.11, 13.39, 3.11, 0.28, { isMamad: true });
      b.addWall(9.91, 6.14, 13.39, 6.14, 0.28, { isMamad: true });
      b.addWall(9.91, 3.11, 9.91, 6.14, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.05, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });

      // Interior Partitions (0.10m)
      // Living Room / Hallway divider
      b.addWall(8.65, 4.1, 8.65, 7.19, 0.1);
      // Living Room North wall (backs Master Bath + Dressing + Guest WC)
      b.addWall(4.49, 7.19, 8.7, 7.19, 0.1);
      // Fridge return wall next to Entry Door
      b.addWall(9.75, 0.22, 9.75, 1.15, 0.1);

      // Master Bath partitions
      b.addWall(4.05, 9.04, 6.0, 9.04, 0.1);
      b.addWall(6.0, 7.24, 6.0, 9.04, 0.1, {
        openings: [{ offset: 0.7, width: 0.76, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      // Master Suite / Guest WC & Hallway divider
      b.addWall(7.5, 7.24, 7.5, 10.15, 0.1, {
        openings: [{ offset: 1.95, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      // Guest WC (1.15 x 1.72)
      b.addWall(7.5, 9.04, 8.7, 9.04, 0.1);
      b.addWall(8.7, 7.24, 8.7, 9.04, 0.1, {
        openings: [{ offset: 0.2, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Main Bath & Service partitions
      b.addWall(9.85, 6.24, 9.85, 8.6, 0.1, {
        openings: [{ offset: 1.25, width: 0.78, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(9.85, 8.6, 13.35, 8.6, 0.1);
      b.addWall(11.75, 6.24, 11.75, 8.6, 0.1, {
        openings: [{ offset: 1.3, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      // AC Niche separation walls
      b.addWall(10.95, 8.6, 10.95, 10.65, 0.1);
      b.addWall(10.95, 10.65, 13.5, 10.65, 0.1);

      // Bed 4 & Bed 3 partitions
      b.addWall(7.15, 10.15, 10.05, 10.15, 0.1, {
        openings: [{ offset: 0.8, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(10.05, 10.15, 10.05, 13.45, 0.1);
      b.addWall(9.85, 9.35, 9.85, 10.15, 0.1, {
        openings: [{ offset: 0.04, width: 0.74, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });

      // Ceiling
      b.addCeilingRect(0.0, 2.95, 13.6, 12.3);
      b.addCeilingRect(5.35, 0.1, 13.45, 3.0);
      b.addCeilingRect(7.15, 12.25, 13.6, 13.6);

      // Furniture
      // Living Room (facing North TV)
      b.addBox(6.55, 5.05, 0.018, 2.8, 2.4, 0.012, m.matFabricBeige);
      b.addBox(6.55, 3.85, 0.02, 2.3, 0.9, 0.4, m.matFabricGrey);
      b.addBox(6.55, 3.5, 0.4, 2.3, 0.2, 0.42, m.matFabricGrey);
      b.addBox(7.85, 4.95, 0.02, 0.9, 1.5, 0.4, m.matFabricGrey);
      b.addBox(6.55, 5.1, 0.02, 1.05, 0.75, 0.36, m.matWoodDark);
      b.addBox(6.55, 6.85, 0.02, 2.1, 0.42, 0.45, m.matWoodLight);
      b.addBox(6.55, 7.02, 0.95, 1.45, 0.06, 0.82, m.matDarkScreen);

      // Dining Area
      b.addBox(6.9, 1.55, 0.73, 1.8, 0.95, 0.05, m.matWoodLight);
      for (let i = -1; i <= 1; i++) {
        b.addBox(6.9 + i * 0.56, 0.9, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(6.9 + i * 0.56, 2.2, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Kitchen (South + West L-counter, Fridge SE)
      b.addBox(10.22, 0.62, 0.02, 0.8, 0.78, 1.95, m.matSteel); // Fridge
      b.addBox(12.1, 0.52, 0.02, 2.35, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(12.1, 0.52, 0.9, 2.35, 0.62, 0.04, m.matCounter);
      b.addBox(12.15, 0.52, 0.93, 0.6, 0.45, 0.03, m.matSteel); // Sink S
      b.addBox(12.98, 1.68, 0.02, 0.6, 2.25, 0.88, m.matWhiteGloss);
      b.addBox(12.98, 1.68, 0.9, 0.62, 2.25, 0.04, m.matCounter);
      b.addBox(12.98, 1.75, 0.945, 0.5, 0.65, 0.015, m.matDarkScreen); // Cooktop E

      // Master Bedroom (head North under window)
      b.addBed(5.55, 11.15, 1.6, 2.0, 'north');
      b.addBox(4.45, 11.88, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(6.65, 11.88, 0.02, 0.45, 0.45, 0.48, m.matWoodLight);
      b.addBox(7.15, 8.3, 0.02, 0.58, 1.9, 2.35, m.matWhiteGloss); // Dressing wardrobe
      b.addBox(5.05, 9.24, 0.95, 1.2, 0.06, 0.7, m.matDarkScreen); // TV S

      // Master Bath
      b.addBox(4.55, 8.5, 0.02, 0.95, 0.9, 0.05, m.matWhiteGloss);
      b.addVanity(5.45, 8.75, 0.78, 0.42, 0);
      b.addToilet(4.35, 7.65, Math.PI / 2);

      // Guest WC
      b.addToilet(8.05, 8.65, 0);
      b.addVanity(7.72, 7.8, 0.48, 0.3, Math.PI / 2);

      // Mamad (Bed 2)
      b.addBed(12.2, 3.9, 1.2, 2.0, 'east');
      b.addDesk(12.6, 5.25, 1.0, 0.55, -Math.PI / 2);
      b.addBox(11.15, 5.72, 0.02, 1.75, 0.58, 2.25, m.matWhiteGloss);

      // Main Bath, Service, AC Niche
      b.addBox(10.8, 6.68, 0.02, 1.7, 0.75, 0.52, m.matWhiteGloss);
      b.addVanity(10.45, 8.25, 0.85, 0.45, 0);
      b.addToilet(11.35, 8.15, 0);
      b.addBox(12.2, 6.65, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(12.88, 6.65, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(12.25, 9.65, 0.05, 0.9, 0.45, 0.75, m.matSteel);

      // Bed 4 & Bed 3
      b.addBed(9.05, 12.65, 1.2, 2.0, 'east');
      b.addDesk(8.0, 12.9, 1.0, 0.55, 0);
      b.addBox(7.52, 11.45, 0.02, 0.58, 1.9, 2.3, m.matWhiteGloss);

      b.addBed(12.45, 12.75, 1.2, 2.0, 'east');
      b.addDesk(10.65, 12.9, 1.0, 0.55, 0);
      b.addBox(12.15, 11.05, 0.02, 2.1, 0.58, 2.3, m.matWhiteGloss);

      // Huge East Balcony Outdoor Lounge + Dining
      b.addBox(1.85, 5.2, 0.02, 0.85, 2.4, 0.42, m.matFabricBeige);
      b.addBox(2.95, 5.2, 0.02, 0.7, 1.2, 0.36, m.matWoodDark);
      b.addBox(1.85, 8.9, 0.73, 1.0, 1.8, 0.05, m.matWoodLight); // Outdoor dining
      b.addPlanter(0.55, 3.6);
      b.addPlanter(0.55, 11.75);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 4: T-T3H (3 rooms · 80.9 m² + 14.5 m² covered sun balcony)
  // Authored from blueprints/site/…-211-2B-T-T3H-2-4-50.pdf (building 2B, north-up sheet).
  // Reference layout: entry West, kitchen NW, living + balcony SW, Mamad East,
  // master + ensuite South/SE, bath + laundry + service ledge along the North.
  // x = 0 at the West exterior face, yp = 0 at the balcony's South edge.
  // Other buildings use the same plan mirrored and/or rotated -> `variants`.
  // -----------------------------------------------------------------------,

  'T-T5.5F': {
    title: 'Apt T-T5.5F · 5.5 Rooms',
    subtitle: '138.2 m² Interior + 35.5 m² Balcony',
    transform: { mirrorX: false, axisW: 15.37, northDeg: 0 },
    balconyDir: 270, // balcony is plan-West (West in building 2B)
    blueprint: { url: 'blueprints/site/637-ALL_M211_מכר-637-211-2B-T-T5.5F-2-4-50.pdf', page: 1 },
    variants: [
      {
        id: '2B-0',
        label: '2B · ground floor',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F0-F-50-1.pdf',
        transform: {},
      },
      {
        id: '2B-1',
        label: '2B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F1-F-50.pdf',
        transform: {},
      },
      {
        id: '2B-2-4',
        label: '2B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-2B-T-T5.5F-2-4-50.pdf',
        transform: {},
      },
      {
        id: '4B-1',
        label: '4B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F1-F-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '4B-2-3',
        label: '4B · floors 2–3',
        file: '637-ALL_M211_מכר-637-211-4B-T-T5.5F-2-3-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '5B-1',
        label: '5B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F1-F-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: '5B-2-4',
        label: '5B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-5B-T-T5.5F-2-4-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: '6B-1',
        label: '6B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F1-F-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '6B-2-4',
        label: '6B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-6B-T-T5.5F-2-4-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '8B-1',
        label: '8B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F1-T-T5.5F-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: '8B-2-4',
        label: '8B · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-8B-T-T5.5F-2-4-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: '9B-0',
        label: '9B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F00-T-T5.5F-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '9B-1',
        label: '9B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F1-T-T5.5F-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '9B-2-3',
        label: '9B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-9B-T-T5.5F-2-3-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '10B-0',
        label: '10B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F00-T-T5.5F-50.pdf',
        transform: {},
      },
      {
        id: '10B-1',
        label: '10B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F1-T-T5.5F-50.pdf',
        transform: {},
      },
      {
        id: '10B-2-4',
        label: '10B · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-10B-T-T5.5F-2-4-50.pdf',
        transform: {},
      },
      {
        id: '12B-0',
        label: '12B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F00-T-T5.5F-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '12B-1',
        label: '12B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F1-T-T5.5F-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '12B-2-3',
        label: '12B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-12B-T-T5.5F-2-3-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      // Marketing sheet (north = page-left): mirror image, terrace East, ≈120 m² garden + pool. Building not stated.
      {
        id: 'G5.5F',
        label: 'T-G5.5F · ground floor (garden, marketing sheet)',
        file: 'Shmurat-Almogim-Haifa-T-G5.5F-Apartment.pdf',
        transform: { mirrorX: true },
      },
    ],
    center: { x: 7.7, yp: 7.6 },
    dollhouseCam: [20.0, 17.0, 2.0],
    topdownY: 24,
    fpsStart: [5.6, 1.6, -9.0],
    rooms: [
      {
        id: 'living',
        name: 'Living & Dining (6)',
        dim: '4.97–5.77 × 6.80 m',
        x: 5.6,
        yp: 11.0,
        cam: [5.6, 1.6, -8.9],
        look: [5.6, 1.2, -12.5],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen + Island',
        dim: '3.50 m run',
        x: 5.4,
        yp: 14.2,
        cam: [6.0, 1.6, -11.6],
        look: [5.2, 1.1, -14.6],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Covered Sun Balcony',
        dim: '3.18 × 9.60 m',
        x: 1.65,
        yp: 10.3,
        cam: [2.6, 1.6, -6.5],
        look: [1.6, 1.0, -12.0],
        quick: true,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '3.87 × 3.25 m',
        x: 5.0,
        yp: 6.9,
        cam: [6.8, 1.6, -5.4],
        look: [4.2, 1.0, -7.4],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bed (1)',
        dim: '3.75 × 3.55 m',
        x: 3.6,
        yp: 3.5,
        cam: [5.4, 1.6, -4.4],
        look: [2.6, 1.0, -3.0],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '3.35 × 1.45 m',
        x: 3.6,
        yp: 1.0,
        cam: [3.6, 1.6, -1.6],
        look: [2.4, 1.0, -1.0],
        quick: false,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '2.00 × 3.45 m',
        x: 6.4,
        yp: 2.0,
        cam: [6.4, 1.6, -3.3],
        look: [6.6, 1.0, -0.8],
        quick: true,
      },
      {
        id: 'bed4',
        name: 'Bedroom 4',
        dim: '2.80 × 3.45 m',
        x: 8.95,
        yp: 2.0,
        cam: [9.2, 1.6, -3.3],
        look: [8.6, 1.0, -0.8],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom (5)',
        dim: '2.75 × 3.20 m',
        x: 12.0,
        yp: 2.0,
        cam: [11.7, 1.6, -3.2],
        look: [12.4, 1.0, -0.8],
        quick: true,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.15 × 1.82 m',
        x: 9.18,
        yp: 5.9,
        cam: [9.18, 1.6, -5.3],
        look: [9.18, 1.0, -6.6],
        quick: false,
      },
      {
        id: 'mainbath',
        name: 'Main Bath',
        dim: '2.70 × 1.82 m',
        x: 11.2,
        yp: 5.9,
        cam: [11.1, 1.6, -5.2],
        look: [11.0, 1.0, -6.6],
        quick: true,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '2.65 × 1.30 m',
        x: 14.0,
        yp: 4.3,
        cam: [13.2, 1.6, -4.3],
        look: [15.0, 1.0, -4.3],
        quick: false,
      },
      {
        id: 'ledge',
        name: 'Service Ledge',
        dim: '≈1.65 × 3.30 m',
        x: 14.5,
        yp: 1.9,
        cam: [14.5, 1.6, -3.0],
        look: [14.5, 1.0, -1.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors (non-overlapping rects)
      b.addFloorRect(0.06, 5.56, 3.29, 15.17, m.matDeck, 0.0); // Sun balcony
      b.addFloorRect(3.52, 10.16, 9.28, 15.11, m.matPorcelain, 0.015); // Kitchen + dining
      b.addFloorRect(3.52, 8.38, 8.5, 10.16, m.matPorcelain, 0.015); // Living
      b.addFloorRect(7.52, 5.0, 8.5, 8.38, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(5.84, 3.77, 12.58, 4.9, m.matPorcelain, 0.015); // Bedroom corridor
      b.addFloorRect(3.57, 5.53, 7.42, 8.28, m.matOak, 0.016); // Bed 2
      b.addFloorRect(5.84, 5.0, 7.42, 5.53, m.matOak, 0.016); // Bed 2 door nook
      b.addFloorRect(1.95, 1.82, 5.32, 5.43, m.matOak, 0.016); // Master
      b.addFloorRect(5.32, 3.77, 5.74, 5.43, m.matOak, 0.016); // Master door nook
      b.addFloorRect(5.42, 0.22, 7.46, 3.67, m.matOak, 0.016); // Bed 3
      b.addFloorRect(7.56, 0.22, 10.34, 3.67, m.matOak, 0.016); // Bed 4
      b.addFloorRect(10.62, 0.41, 13.36, 3.56, m.matOak, 0.016); // Mamad
      b.addFloorRect(1.95, 0.22, 5.32, 1.72, m.matBathTile, 0.017); // Ensuite
      b.addFloorRect(8.6, 5.0, 9.76, 6.83, m.matBathTile, 0.017); // Guest WC
      b.addFloorRect(9.86, 5.0, 12.58, 6.83, m.matBathTile, 0.017); // Main bath
      b.addFloorRect(12.68, 3.84, 15.28, 4.95, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(13.64, 0.15, 15.3, 3.55, m.matBathTile, 0.005); // Service ledge (lowered)

      // Balcony: railing West + open South end, party wall North
      b.addRailing(0.06, 5.6, 0.06, 15.17, 1.05);
      b.addRailing(0.06, 5.6, 1.73, 5.6, 1.05);
      b.addWall(0.0, 15.28, 3.29, 15.28, 0.15);

      // Exterior walls
      b.addWall(3.4, 5.48, 3.4, 15.22, 0.22, {
        // West: living + Bed 2 -> balcony
        openings: [
          { offset: 0.92, width: 1.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Bed 2
          { offset: 3.2, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 7.34, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen sink
        ],
      });
      b.addWall(3.29, 15.22, 9.5, 15.22, 0.22); // North
      b.addWall(9.39, 10.05, 9.39, 15.22, 0.22, {
        // East: entry
        openings: [{ offset: 3.33, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(8.49, 10.05, 9.5, 10.05, 0.22); // Step
      b.addWall(8.61, 6.9, 8.61, 10.05, 0.22); // East of hall
      b.addWall(8.5, 6.9, 12.67, 6.9, 0.15); // North of WC + bath
      b.addWall(12.63, 4.95, 12.63, 6.96, 0.15); // East of bath
      b.addWall(12.63, 5.02, 15.37, 5.02, 0.15); // North of laundry
      b.addWall(15.33, 3.57, 15.33, 5.02, 0.15); // East of laundry
      b.addLouverWall(15.33, 0.15, 15.33, 3.57); // Ledge screen East
      b.addLouverWall(13.64, 0.15, 15.37, 0.15); // Ledge screen South
      b.addWall(1.73, 5.48, 3.4, 5.48, 0.22); // Master North (under balcony)
      b.addWall(1.84, 0.0, 1.84, 5.59, 0.22, {
        // West: master + ensuite
        openings: [
          { offset: 0.92, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Ensuite
          { offset: 1.87, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 4.15, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
        ],
      });
      b.addWall(1.73, 0.11, 10.34, 0.11, 0.22, {
        // South: Bed 3, Bed 4
        openings: [
          { offset: 4.15, width: 1.2, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 6.65, width: 1.2, sill: 1.05, height: 1.15, type: 'window' },
        ],
      });

      // Mamad / Bedroom 5 (0.28)
      b.addWall(10.34, 0.27, 13.64, 0.27, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.09, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(10.34, 3.7, 13.64, 3.7, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.98, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(10.48, 0.13, 10.48, 3.84, 0.28, { isMamad: true });
      b.addWall(13.5, 0.13, 13.5, 3.84, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(3.52, 8.33, 7.47, 8.33, 0.1); // Living | Bed 2
      b.addWall(7.47, 4.95, 7.47, 8.33, 0.1); // Bed 2 | hall
      b.addWall(5.79, 4.95, 7.47, 4.95, 0.1, {
        // Bed 2 door
        openings: [{ offset: 0.15, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(3.4, 5.48, 5.79, 5.48, 0.1); // Master | Bed 2
      b.addWall(5.79, 3.72, 5.79, 5.48, 0.1, {
        // Master door
        openings: [{ offset: 0.2, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(1.95, 1.77, 5.37, 1.77, 0.1, {
        // Master | ensuite
        openings: [{ offset: 1.48, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(5.37, 0.22, 5.37, 3.72, 0.1); // Ensuite+master | Bed 3
      b.addWall(5.37, 3.72, 10.34, 3.72, 0.1, {
        // Corridor South: Bed 3, Bed 4 doors
        openings: [
          { offset: 1.18, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 },
          { offset: 3.52, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 },
        ],
      });
      b.addWall(7.51, 0.22, 7.51, 3.72, 0.1); // Bed 3 | Bed 4
      b.addWall(8.54, 4.95, 12.63, 4.95, 0.1, {
        // Corridor North: main bath door
        openings: [{ offset: 2.16, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(8.54, 4.95, 8.54, 6.9, 0.1, {
        // Guest WC door (from hall)
        openings: [{ offset: 0.2, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(9.81, 4.95, 9.81, 6.9, 0.1); // Guest WC | bath
      b.addWall(12.63, 3.72, 12.63, 4.95, 0.1, {
        // Laundry door (corridor end)
        openings: [{ offset: 0.24, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(13.64, 3.57, 15.33, 3.57, 0.1, {
        // Laundry | ledge
        openings: [{ offset: 0.2, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(7.05, 14.54, 7.23, 14.54, 0.57); // Column by the fridge

      // Ceiling (balcony is covered)
      b.addCeilingRect(1.73, 0.0, 15.37, 5.02);
      b.addCeilingRect(3.29, 5.02, 12.67, 6.96);
      b.addCeilingRect(3.29, 6.96, 8.61, 10.05);
      b.addCeilingRect(3.29, 10.05, 9.5, 15.33);
      b.addCeilingRect(0.0, 5.56, 3.29, 15.33);

      // Furniture — Kitchen (North run, sink run on the West window, island, fridge, pantry)
      b.addBox(5.24, 14.81, 0.02, 3.44, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(5.24, 14.81, 0.9, 3.46, 0.62, 0.04, m.matCounter);
      b.addBox(4.98, 14.82, 0.945, 0.6, 0.5, 0.015, m.matDarkScreen); // Cooktop
      b.addBox(3.82, 13.65, 0.02, 0.6, 1.78, 0.88, m.matWhiteGloss);
      b.addBox(3.82, 13.65, 0.9, 0.62, 1.78, 0.04, m.matCounter);
      b.addBox(3.82, 13.66, 0.93, 0.45, 0.6, 0.03, m.matSteel); // Sink
      b.addBox(6.55, 14.78, 0.02, 0.8, 0.66, 1.95, m.matSteel); // Fridge
      b.addBox(8.25, 14.82, 0.02, 2.05, 0.58, 2.3, m.matWhiteGloss); // Pantry wall
      b.addBox(5.98, 12.76, 0.02, 1.9, 0.78, 0.9, m.matWhiteGloss); // Island
      b.addBox(5.98, 12.76, 0.92, 1.94, 0.82, 0.04, m.matCounter);

      // Dining (N–S table by the East wall)
      b.addBox(8.5, 11.65, 0.73, 0.8, 1.85, 0.05, m.matWoodLight);
      for (const cyp of [11.05, 11.65, 12.25]) {
        b.addBox(7.9, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(9.05, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Living (sofa facing South to the TV wall, side sofa facing West)
      b.addBox(5.4, 10.1, 0.018, 2.6, 2.5, 0.012, m.matFabricBeige);
      b.addBox(5.27, 11.7, 0.02, 1.86, 0.8, 0.4, m.matFabricGrey);
      b.addBox(5.27, 12.0, 0.4, 1.86, 0.2, 0.42, m.matFabricGrey);
      b.addBox(6.64, 10.4, 0.02, 0.82, 1.35, 0.4, m.matFabricGrey);
      b.addBox(5.32, 10.38, 0.02, 0.99, 0.78, 0.36, m.matWoodDark);
      b.addBox(5.3, 8.6, 0.02, 2.47, 0.42, 0.45, m.matWoodLight);
      b.addBox(5.3, 8.45, 0.95, 1.45, 0.06, 0.82, m.matDarkScreen);

      // Bed 2 (single bed by the North wall, wardrobe East, desk South)
      b.addBed(4.5, 7.83, 0.9, 1.9, 'west');
      b.addBox(7.12, 7.1, 0.02, 0.58, 2.2, 2.25, m.matWhiteGloss);
      b.addDesk(4.25, 5.85, 1.2, 0.6, Math.PI);

      // Master (bed head West, wardrobe along the North wall)
      b.addBed(2.95, 3.25, 1.6, 2.0, 'west');
      b.addBox(2.25, 4.3, 0.02, 0.45, 0.4, 0.48, m.matWoodLight);
      b.addBox(2.25, 2.2, 0.02, 0.45, 0.4, 0.48, m.matWoodLight);
      b.addBox(3.85, 5.07, 0.02, 3.7, 0.58, 2.3, m.matWhiteGloss);
      b.addBox(5.27, 3.0, 0.95, 0.06, 1.2, 0.7, m.matDarkScreen); // TV

      // Ensuite (WC West, vanity South, shower East)
      b.addToilet(2.35, 1.0, Math.PI / 2);
      b.addVanity(4.08, 0.5, 0.7, 0.45, Math.PI);
      b.addBox(4.88, 0.99, 0.02, 0.85, 1.3, 0.05, m.matWhiteGloss);

      // Bed 3, Bed 4, Mamad
      b.addBed(7.02, 1.25, 0.9, 1.9, 'south');
      b.addBed(8.02, 1.25, 0.9, 1.9, 'south');
      b.addBox(10.05, 2.62, 0.02, 0.58, 2.1, 2.25, m.matWhiteGloss);
      b.addDesk(9.95, 0.95, 0.9, 0.55, -Math.PI / 2);
      b.addBed(12.92, 1.45, 0.9, 1.9, 'south');
      b.addBox(10.91, 2.55, 0.02, 0.55, 2.0, 2.25, m.matWhiteGloss);
      b.addDesk(11.75, 0.8, 0.9, 0.55, Math.PI);

      // Guest WC, main bath, laundry, ledge
      b.addToilet(9.15, 6.55, 0);
      b.addVanity(9.55, 5.55, 0.45, 0.3, -Math.PI / 2);
      b.addBox(10.25, 5.95, 0.02, 0.7, 1.7, 0.52, m.matWhiteGloss); // Tub
      b.addVanity(11.05, 6.6, 0.75, 0.45, 0);
      b.addToilet(12.05, 6.55, 0);
      b.addBox(14.95, 4.55, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(14.35, 4.55, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(14.8, 2.2, 0.3, 0.5, 0.5, 1.0, m.matSteel); // Water heater
      b.addBox(14.3, 0.6, 0.05, 0.8, 0.4, 0.7, m.matSteel); // AC condenser

      // Balcony lounge + dining
      b.addBox(1.65, 11.0, 0.02, 0.85, 2.4, 0.42, m.matFabricBeige);
      b.addBox(2.45, 11.0, 0.02, 0.6, 1.1, 0.36, m.matWoodDark);
      b.addBox(1.7, 8.0, 0.73, 1.0, 1.8, 0.05, m.matWoodLight);
      b.addPlanter(0.5, 14.7);
      b.addPlanter(0.5, 6.05);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 6: T-T6D (6 rooms · 157 m² + 57.6 m² covered balcony) — towers A1 / A7
  // Authored from blueprints/site/…-211-A1-T-T6D-2-4-50.pdf (north-up, 1:50).
  // 19.2 m balcony along the whole West side; TWO master suites (1 = North, 4 = SW);
  // 8.90 m living/kitchen; Bed 2 + Bed 3 on the West; Mamad South; baths + ledge East.
  // All four sheets (A1 2–4, 5–7; A7 2–4, 5–7) are drawn in the same orientation.
  // x = 0 at the balcony's West edge, yp = 0 at the South exterior face.
  // -----------------------------------------------------------------------,

  'T-T5.5J': {
    title: 'Apartment T-T5.5J · 5.5 Rooms',
    subtitle: '133.4 m² + 34.8 m² covered balcony (11.05 × 2.65)',
    transform: { mirrorX: false, axisW: 11.24, northDeg: 0 },
    balconyDir: 180,
    variants: [
      {
        id: '3C-1',
        label: '3C · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-3C-F1-J-50.pdf',
        transform: {},
      },
      {
        id: '3C-2-3',
        label: '3C · floors 2–3',
        file: '637-ALL_M211_מכר-637-211-3C-T-T5.5J-2-3-50.pdf',
        transform: {},
      },
      {
        id: 'C14-1',
        label: 'C14 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-C14-T-T5.5J-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'C14-2-4',
        label: 'C14 · floors 2–4',
        file: '637-ALL_M215_מכר-637-215-C14-2-3-4-T-T5.5J-50-haifa.pdf',
        transform: {},
      },
      {
        id: '11C-0',
        label: '11C · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-11C-F00-T-T5.5J-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: '11C-1',
        label: '11C · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-11C-F1-T-T5.5J-50.pdf',
        transform: { northDeg: 270 },
      },
      {
        id: '11C-2',
        label: '11C · floor 2',
        file: '637-ALL_M214_מכר-637-214-11C-T-T5.5J-2-50.pdf',
        transform: { northDeg: 270 },
      },
    ],
    center: { x: 5.4, yp: 5.2 },
    dollhouseCam: [13.0, 18.0, 6.0],
    topdownY: 22,
    fpsStart: [2.0, 1.6, -5.5],
    rooms: [
      {
        id: 'living',
        name: 'Living',
        dim: '4.15 × 4.25 m',
        x: 2.1,
        yp: 1.8,
        cam: [2.0, 1.6, -4.2],
        look: [2.0, 1.2, 0.5],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen / Dining',
        dim: '5.00 × 1.95 m',
        x: 2.1,
        yp: 6.6,
        cam: [2.0, 1.6, -4.5],
        look: [2.0, 1.2, -8.0],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '11.05 × 2.65 m',
        x: 5.6,
        yp: -1.5,
        cam: [1.0, 1.6, -0.6],
        look: [9.0, 1.0, 1.6],
        quick: true,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '2.80 × 3.25 m',
        x: 5.7,
        yp: 1.7,
        cam: [5.7, 1.6, -3.0],
        look: [5.7, 1.0, -0.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.90 × 3.20 m',
        x: 9.3,
        yp: 1.6,
        cam: [8.0, 1.6, -3.0],
        look: [10.0, 1.0, -0.5],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.85 × 1.85 m',
        x: 10.3,
        yp: 4.3,
        cam: [9.8, 1.6, -3.8],
        look: [10.8, 1.0, -4.6],
        quick: false,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.30 × 2.80 m',
        x: 9.5,
        yp: 6.7,
        cam: [8.3, 1.6, -6.4],
        look: [10.8, 1.0, -7.0],
        quick: true,
      },
      {
        id: 'bed4',
        name: 'Bedroom 4',
        dim: '3.20 × 2.00 m',
        x: 9.5,
        yp: 9.3,
        cam: [8.3, 1.6, -9.0],
        look: [10.8, 1.0, -9.6],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.25 × 2.77 m',
        x: 8.3,
        yp: 12.0,
        cam: [7.3, 1.6, -11.2],
        look: [9.4, 1.0, -12.6],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.75 × 2.65 m',
        x: 5.6,
        yp: 7.2,
        cam: [6.0, 1.6, -7.2],
        look: [5.0, 1.0, -7.2],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.75 × 1.15 m',
        x: 5.6,
        yp: 5.1,
        cam: [5.6, 1.6, -4.3],
        look: [5.6, 1.0, -5.4],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.70 × 1.60 m',
        x: 5.6,
        yp: 9.5,
        cam: [6.0, 1.6, -9.5],
        look: [5.0, 1.0, -9.5],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-0.22, -2.87, 11.46, -0.22, m.matDeck, 0.0); // Sun balcony
      b.addFloorRect(0.0, 0.0, 4.22, 3.4, m.matPorcelain, 0.015); // Living
      b.addFloorRect(0.0, 3.4, 7.79, 4.5, m.matPorcelain, 0.015); // Living + hall
      b.addFloorRect(-0.44, 4.5, 4.66, 7.86, m.matPorcelain, 0.015); // Kitchen / dining
      b.addFloorRect(-0.8, 4.5, -0.44, 5.7, m.matPorcelain, 0.015); // Entry niche
      b.addFloorRect(1.13, 7.86, 4.66, 8.52, m.matPorcelain, 0.015); // Kitchen (North run)
      b.addFloorRect(6.51, 4.5, 7.79, 10.4, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(4.27, 0.0, 7.19, 3.35, m.matOak, 0.016); // Bed 2
      b.addFloorRect(7.29, 0.0, 11.24, 3.25, m.matOak, 0.016); // Master
      b.addFloorRect(7.84, 3.35, 9.2, 5.21, m.matOak, 0.016); // Master dressing
      b.addFloorRect(7.84, 5.31, 11.24, 8.21, m.matOak, 0.016); // Bed 3
      b.addFloorRect(7.84, 8.31, 11.24, 10.39, m.matOak, 0.016); // Bed 4
      b.addFloorRect(6.7, 10.65, 9.95, 13.42, m.matOak, 0.016); // Mamad
      b.addFloorRect(9.3, 3.35, 11.24, 5.21, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(4.71, 4.55, 6.46, 5.82, m.matBathTile, 0.017); // Guest WC
      b.addFloorRect(4.71, 5.92, 6.46, 8.6, m.matBathTile, 0.017); // Bath
      b.addFloorRect(4.71, 8.7, 6.46, 10.39, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(4.66, 10.5, 6.34, 13.55, m.matBathTile, 0.005); // Technical ledge

      // Balcony edge
      b.addRailing(-0.2, -2.85, 11.44, -2.85, 1.05);
      b.addWall(-0.22, -2.9, -0.22, -0.11, 0.22);
      b.addWall(11.46, -2.9, 11.46, -0.11, 0.22);

      // Exterior walls
      b.addWall(-0.11, -0.22, 11.46, -0.22, 0.22, {
        // South (balcony)
        openings: [
          { offset: 0.67, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 5.3, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 2
          { offset: 7.99, width: 1.8, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Master
        ],
      });
      b.addWall(-0.11, -0.22, -0.11, 4.4, 0.22); // West (living)
      b.addWall(-0.11, 4.4, -0.91, 4.4, 0.22);
      b.addWall(-0.91, 4.4, -0.91, 5.81, 0.22, {
        // Entry
        openings: [{ offset: 0.15, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });
      b.addWall(-0.91, 5.81, -0.55, 5.81, 0.22);
      b.addWall(-0.55, 5.7, -0.55, 7.97, 0.22); // West (kitchen)
      b.addWall(-0.66, 7.97, 1.24, 7.97, 0.22);
      b.addWall(1.24, 7.86, 1.24, 8.63, 0.22);
      b.addWall(1.13, 8.63, 4.66, 8.63, 0.22, {
        // Kitchen North
        openings: [{ offset: 1.68, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(4.55, 8.63, 4.55, 13.66, 0.22); // Ledge West
      b.addWall(4.44, 13.66, 6.45, 13.66, 0.22); // Ledge North (railing side)
      b.addWall(11.35, -0.22, 11.35, 10.55, 0.22, {
        // East
        openings: [
          { offset: 0.48, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 2.74, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 3.88, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
          { offset: 6.4, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3
          { offset: 9.16, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 4
        ],
      });
      b.addWall(10.09, 10.44, 11.46, 10.44, 0.22); // North of Bed 4

      // Mamad (0.28)
      b.addWall(6.42, 10.51, 10.23, 10.51, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.4, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(6.42, 13.56, 10.23, 13.56, 0.28, { isMamad: true });
      b.addWall(6.56, 10.37, 6.56, 13.7, 0.28, { isMamad: true });
      b.addWall(10.09, 10.37, 10.09, 13.7, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.06, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });

      // Interior partitions
      b.addWall(4.66, 4.5, 4.66, 8.63, 0.1); // Kitchen | bath column
      b.addWall(6.51, 4.5, 6.51, 10.44, 0.1, {
        // Bath column East: doors
        openings: [
          { offset: 2.3, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }, // Bath
          { offset: 4.2, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }, // Laundry
        ],
      });
      b.addWall(4.66, 4.5, 6.51, 4.5, 0.1, {
        // Guest WC door
        openings: [{ offset: 0.97, width: 0.62, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(4.66, 5.87, 6.51, 5.87, 0.1);
      b.addWall(4.66, 8.65, 6.51, 8.65, 0.1);
      b.addWall(4.55, 10.44, 6.42, 10.44, 0.1, {
        // Laundry -> ledge
        openings: [{ offset: 0.5, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(7.79, 3.35, 7.79, 10.44, 0.1, {
        // Corridor East: doors
        openings: [
          { offset: 0.45, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Dressing
          { offset: 2.74, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 3
          { offset: 5.08, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 4
        ],
      });
      b.addWall(7.79, 8.26, 11.35, 8.26, 0.1);
      b.addWall(7.79, 5.26, 11.35, 5.26, 0.1);
      b.addWall(4.22, 3.4, 7.79, 3.4, 0.1, {
        // Bed 2 door
        openings: [{ offset: 1.46, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(4.22, 0.0, 4.22, 3.4, 0.1);
      b.addWall(7.24, 0.0, 7.24, 3.4, 0.1);
      b.addWall(9.25, 3.3, 9.25, 5.26, 0.1);
      b.addWall(9.25, 3.3, 11.35, 3.3, 0.1, {
        // Master bath door
        openings: [{ offset: 0.18, width: 0.62, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });

      // Ceilings
      b.addCeilingRect(-0.91, -0.22, 11.46, 8.63);
      b.addCeilingRect(4.55, 8.63, 11.46, 10.55);
      b.addCeilingRect(6.42, 10.55, 10.23, 13.7);
      b.addCeilingRect(-0.22, -2.87, 11.46, -0.22); // Covered balcony

      // Kitchen: North run + West tall units, dining table
      b.addBox(2.9, 8.22, 0.02, 3.5, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(2.9, 8.22, 0.9, 3.52, 0.62, 0.04, m.matCounter);
      b.addBox(1.9, 8.23, 0.945, 0.6, 0.5, 0.015, m.matDarkScreen);
      b.addBox(3.4, 8.23, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(-0.14, 6.8, 0.02, 0.6, 1.6, 2.1, m.matWhiteGloss);
      b.addBox(3.4, 5.3, 0.73, 2.0, 0.9, 0.05, m.matWoodLight);
      for (const cx of [2.8, 3.4, 4.0]) {
        b.addBox(cx, 4.65, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 5.95, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Living
      b.addBox(3.6, 1.4, 0.02, 0.85, 2.1, 0.4, m.matFabricGrey);
      b.addBox(2.2, 2.95, 0.02, 1.5, 0.8, 0.4, m.matFabricGrey);
      b.addBox(2.2, 1.4, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(0.2, 1.4, 0.02, 0.4, 1.8, 0.45, m.matWoodLight);
      b.addBox(0.1, 1.4, 0.95, 0.06, 1.4, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(5.2, 1.1, 0.9, 1.9, 'west');
      b.addBox(6.9, 1.7, 0.02, 0.55, 2.4, 2.25, m.matWhiteGloss);
      b.addBed(10.2, 1.7, 1.6, 2.0, 'east');
      b.addBox(7.55, 1.7, 0.02, 0.55, 2.4, 2.25, m.matWhiteGloss);
      b.addBed(10.4, 7.3, 0.9, 1.9, 'east');
      b.addBox(9.0, 5.6, 0.02, 2.0, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(10.3, 9.4, 0.9, 1.9, 'east');
      b.addBed(9.0, 12.8, 1.6, 1.1, 'north');
      b.addBox(8.3, 10.95, 0.02, 2.0, 0.55, 2.1, m.matWhiteGloss);
      b.addDesk(7.1, 12.4, 1.2, 0.6, Math.PI / 2);

      // Baths + laundry
      b.addToilet(10.8, 4.3, -Math.PI / 2);
      b.addBox(10.75, 4.8, 0.02, 0.85, 0.8, 0.05, m.matGlass);
      b.addBox(5.6, 6.3, 0.02, 1.65, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(5.1, 8.1, Math.PI / 2);
      b.addToilet(5.1, 5.3, Math.PI / 2);
      b.addBox(5.1, 9.2, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(5.1, 9.85, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(5.4, 12.8, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(3.5, -1.5, 0.73, 1.8, 0.9, 0.05, m.matWoodLight);
      b.addBox(8.8, -1.4, 0.02, 2.0, 0.85, 0.42, m.matFabricBeige);
      b.addPlanter(0.3, -2.4);
      b.addPlanter(10.9, -2.4);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 11: T-T5.5A — 5.5 rooms, 136.1 m² + 38.4 m² covered South balcony (12.23 × 2.63)
  // Source: D15 floors 2–5 sales sheet 1:50 (north-up). x = 0 at the kitchen's West inner face,
  // yp = 0 at the South inner face. SW living/kitchen (entry from the North), dining + guest WC,
  // master suite S-centre; long corridor North to the bath; East column: half-room Bed 5, Bed 4,
  // Bed 3, Mamad; laundry + technical ledge in the NE. D13 = mirror image.
  // -----------------------------------------------------------------------,

  'T-T5.5A': {
    title: 'Apartment T-T5.5A · 5.5 Rooms',
    subtitle: '136.1 m² + 38.4 m² covered balcony (12.23 × 2.63)',
    transform: { mirrorX: false, axisW: 13.41, northDeg: 0 },
    balconyDir: 180,
    variants: [
      {
        id: 'D15-2-5',
        label: 'D15 · floors 2–5',
        file: '637-ALL_M215_מכר-637-215-D15-2-3-4-5-T-T5.5A-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'D13-0',
        label: 'D13 · ground floor',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-T5.5A-50-haifa.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'D13-1',
        label: 'D13 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-F1-T-T5.5A-50-haifa.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'D13-2-4',
        label: 'D13 · floors 2–4',
        file: '637-ALL_M215_מכר-637-215-D13-2-3-4-T-T5.5A-50-haifa.pdf',
        transform: { mirrorX: true },
      },
      // Lower ground floor of D13 with a 107.2 m² garden (sheet is laid out rotated on the page).
      {
        id: 'G5.5A-D13',
        label: 'T-G5.5A · D13 lower ground (garden 107.2 m²)',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-G5.5A-50-haifa.pdf',
        transform: { mirrorX: true },
      },
    ],
    center: { x: 6.7, yp: 6.5 },
    dollhouseCam: [16.0, 22.0, 8.0],
    topdownY: 26,
    fpsStart: [3.3, 1.6, -3.8],
    rooms: [
      {
        id: 'living',
        name: 'Living / Kitchen',
        dim: '6.63 × 4.87 m',
        x: 3.6,
        yp: 2.2,
        cam: [5.8, 1.6, -4.2],
        look: [1.5, 1.2, -1.0],
        quick: true,
      },
      {
        id: 'dining',
        name: 'Dining',
        dim: '2.34 × 1.85 m',
        x: 6.1,
        yp: 5.8,
        cam: [5.6, 1.6, -4.4],
        look: [6.2, 1.0, -6.2],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '12.23 × 2.63 m',
        x: 6.2,
        yp: -1.5,
        cam: [0.8, 1.6, -0.6],
        look: [10.0, 1.0, 1.6],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.60 × 3.30 m',
        x: 8.5,
        yp: 1.6,
        cam: [9.4, 1.6, -3.0],
        look: [8.0, 1.0, -0.5],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.80 × 2.25 m',
        x: 11.4,
        yp: 1.1,
        cam: [11.0, 1.6, -1.8],
        look: [11.9, 1.0, -0.6],
        quick: false,
      },
      {
        id: 'bed5',
        name: 'Bedroom 5 (half room)',
        dim: '2.92 × 2.00 m',
        x: 12.0,
        yp: 3.4,
        cam: [10.6, 1.6, -3.9],
        look: [12.8, 1.0, -3.2],
        quick: true,
      },
      {
        id: 'bed4',
        name: 'Bedroom 4',
        dim: '3.45 × 2.80 m',
        x: 11.8,
        yp: 6.0,
        cam: [10.5, 1.6, -6.0],
        look: [12.8, 1.0, -6.0],
        quick: true,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.45 × 2.81 m',
        x: 11.8,
        yp: 8.9,
        cam: [10.5, 1.6, -8.9],
        look: [12.8, 1.0, -8.9],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.18 × 2.75 m',
        x: 11.8,
        yp: 12.1,
        cam: [10.8, 1.6, -11.4],
        look: [12.6, 1.0, -12.6],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.70 × 2.97 m',
        x: 8.9,
        yp: 14.0,
        cam: [8.9, 1.6, -12.9],
        look: [8.9, 1.0, -15.0],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.45 × 1.76 m',
        x: 10.7,
        yp: 14.7,
        cam: [10.5, 1.6, -14.2],
        look: [10.9, 1.0, -15.2],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.10 × 1.75 m',
        x: 8.0,
        yp: 5.6,
        cam: [8.0, 1.6, -4.0],
        look: [8.0, 1.0, -5.8],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-0.22, -2.86, 12.63, -0.22, m.matDeck, 0.0); // Sun balcony
      b.addFloorRect(0.0, 0.0, 6.64, 5.02, m.matPorcelain, 0.015); // Living / kitchen
      b.addFloorRect(4.98, 5.02, 7.33, 6.51, m.matPorcelain, 0.015); // Dining
      b.addFloorRect(6.64, 3.45, 9.88, 4.55, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(6.64, 4.55, 7.33, 5.02, m.matPorcelain, 0.015);
      b.addFloorRect(8.79, 4.55, 9.88, 6.62, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(7.95, 6.62, 9.88, 12.43, m.matPorcelain, 0.015); // Corridor (long)
      b.addFloorRect(6.69, 0.0, 10.37, 3.35, m.matOak, 0.016); // Master
      b.addFloorRect(10.47, 2.4, 13.52, 4.42, m.matOak, 0.016); // Bed 5
      b.addFloorRect(9.98, 3.45, 10.47, 4.42, m.matOak, 0.016);
      b.addFloorRect(9.98, 4.52, 13.52, 7.38, m.matOak, 0.016); // Bed 4
      b.addFloorRect(9.98, 7.48, 13.52, 10.37, m.matOak, 0.016); // Bed 3
      b.addFloorRect(10.2, 10.7, 13.38, 13.45, m.matOak, 0.016); // Mamad
      b.addFloorRect(10.47, 0.0, 12.41, 2.3, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(7.43, 4.65, 8.69, 6.51, m.matBathTile, 0.017); // Guest WC
      b.addFloorRect(7.95, 12.53, 9.88, 15.58, m.matBathTile, 0.017); // Bath
      b.addFloorRect(9.98, 13.73, 11.51, 15.58, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(11.61, 13.73, 13.58, 15.58, m.matBathTile, 0.005); // Technical ledge

      // Balcony edge
      b.addRailing(-0.2, -2.84, 12.61, -2.84, 1.05);
      b.addWall(-0.22, -2.9, -0.22, -0.11, 0.22);
      b.addWall(12.63, -2.9, 12.63, -0.11, 0.22);

      // Exterior walls
      b.addWall(-0.22, -0.11, 12.63, -0.11, 0.22, {
        // South (balcony)
        openings: [
          { offset: 0.71, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 3.19, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 7.72, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 10.02, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 11.07, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
        ],
      });
      b.addWall(-0.11, -0.11, -0.11, 5.13, 0.22); // West
      b.addWall(-0.22, 5.13, 4.98, 5.13, 0.22, {
        // Kitchen North: entry
        openings: [{ offset: 1.6, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(4.87, 5.02, 4.87, 6.62, 0.22);
      b.addWall(4.87, 6.62, 7.95, 6.62, 0.22);
      b.addWall(7.84, 6.62, 7.84, 15.69, 0.22); // Corridor West
      b.addWall(7.73, 15.69, 13.74, 15.69, 0.22); // North
      b.addWall(13.63, 2.27, 13.63, 15.69, 0.22, {
        // East
        openings: [
          { offset: 0.6, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 5
          { offset: 2.97, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 4
          { offset: 6.12, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3
        ],
      });
      b.addWall(12.52, 2.27, 13.74, 2.27, 0.22);
      b.addWall(12.52, -0.11, 12.52, 2.27, 0.22);

      // Mamad (0.28)
      b.addWall(9.92, 10.56, 13.52, 10.56, 0.28, { isMamad: true });
      b.addWall(9.92, 13.59, 13.52, 13.59, 0.28, { isMamad: true });
      b.addWall(10.06, 10.42, 10.06, 13.73, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.85, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });
      b.addWall(13.52, 10.42, 13.52, 13.73, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.08, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });

      // Interior partitions
      b.addWall(6.64, 0.0, 6.64, 3.4, 0.1); // Living | master
      b.addWall(6.64, 3.4, 10.42, 3.4, 0.1, {
        // Master door
        openings: [{ offset: 2.42, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(10.42, 0.0, 10.42, 3.4, 0.1, {
        // Master bath door
        openings: [{ offset: 1.45, width: 0.62, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(10.42, 2.35, 12.52, 2.35, 0.1);
      b.addWall(9.93, 3.4, 9.93, 10.42, 0.1, {
        // Corridor East: doors
        openings: [
          { offset: 0.1, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 5
          { offset: 2.5, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 4
          { offset: 4.5, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 3
        ],
      });
      b.addWall(9.93, 4.47, 13.52, 4.47, 0.1);
      b.addWall(9.93, 7.43, 13.52, 7.43, 0.1);
      b.addWall(7.38, 4.6, 7.38, 6.62, 0.1); // Guest WC
      b.addWall(7.38, 4.6, 8.74, 4.6, 0.1, {
        openings: [{ offset: 0.35, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(8.74, 4.6, 8.74, 6.62, 0.1);
      b.addWall(7.84, 12.48, 9.93, 12.48, 0.1, {
        // Bath door
        openings: [{ offset: 1.05, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(9.93, 12.48, 9.93, 15.69, 0.1, {
        // Bath | laundry
        openings: [{ offset: 1.6, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(11.56, 13.73, 11.56, 15.69, 0.1, {
        // Laundry | ledge
        openings: [{ offset: 0.3, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Ceilings
      b.addCeilingRect(-0.22, -0.22, 13.74, 5.13);
      b.addCeilingRect(4.87, 5.13, 13.74, 6.62);
      b.addCeilingRect(7.84, 6.62, 13.74, 15.69);
      b.addCeilingRect(-0.22, -2.86, 12.63, -0.22); // Covered balcony

      // Kitchen: West run + South return, tall units
      b.addBox(0.3, 2.3, 0.02, 0.6, 3.4, 0.88, m.matWhiteGloss);
      b.addBox(0.3, 2.3, 0.9, 0.62, 3.42, 0.04, m.matCounter);
      b.addBox(0.31, 2.2, 0.93, 0.45, 0.5, 0.03, m.matSteel);
      b.addBox(1.1, 0.3, 0.02, 1.0, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(1.1, 0.3, 0.9, 1.02, 0.62, 0.04, m.matCounter);
      b.addBox(1.1, 0.31, 0.945, 0.6, 0.5, 0.015, m.matDarkScreen);
      b.addBox(0.3, 4.3, 0.02, 0.6, 1.2, 2.1, m.matWhiteGloss);

      // Dining + living
      b.addBox(6.1, 5.7, 0.73, 0.9, 1.8, 0.05, m.matWoodLight);
      for (const cyp of [5.2, 5.8, 6.3]) {
        b.addBox(5.4, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(6.8, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(4.4, 3.1, 0.02, 1.7, 0.85, 0.4, m.matFabricGrey);
      b.addBox(3.0, 1.9, 0.02, 0.85, 1.7, 0.4, m.matFabricGrey);
      b.addBox(4.4, 1.8, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(6.3, 1.8, 0.02, 0.4, 1.8, 0.45, m.matWoodLight);
      b.addBox(6.45, 1.8, 0.95, 0.06, 1.4, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(8.6, 1.2, 1.6, 2.0, 'north');
      b.addBox(7.0, 1.7, 0.02, 0.55, 2.4, 2.25, m.matWhiteGloss);
      b.addBed(12.6, 3.4, 0.9, 1.9, 'east');
      b.addBed(12.5, 5.2, 0.9, 1.9, 'east');
      b.addBox(10.8, 7.1, 0.02, 1.6, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(12.5, 9.7, 0.9, 1.9, 'east');
      b.addBox(10.8, 7.8, 0.02, 1.6, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(12.5, 12.9, 0.9, 1.9, 'east');
      b.addBox(10.8, 11.0, 0.02, 1.4, 0.55, 2.1, m.matWhiteGloss);
      b.addBox(8.2, 9.5, 0.02, 0.5, 5.0, 2.25, m.matWhiteGloss); // Corridor wardrobes

      // Baths + laundry
      b.addToilet(11.0, 0.4, Math.PI);
      b.addBox(11.9, 0.55, 0.02, 0.9, 0.9, 0.05, m.matGlass);
      b.addToilet(8.0, 5.1, Math.PI);
      b.addBox(8.9, 15.2, 0.02, 1.65, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(9.5, 13.9, -Math.PI / 2);
      b.addBox(10.4, 15.2, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(11.05, 15.2, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(12.9, 15.1, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(4.5, -1.5, 0.73, 1.8, 0.9, 0.05, m.matWoodLight);
      b.addBox(9.5, -1.4, 0.02, 2.0, 0.85, 0.42, m.matFabricBeige);
      b.addPlanter(0.3, -2.4);
      b.addPlanter(12.1, -2.4);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 12: T-T5A — 5 rooms, 125.9 m² + 30.1 m² covered North balcony (9.63 × 2.60)
  // Source: A1 floors 2–4 sales sheet 1:50 (north-up); A1/A7 floors 2–16 are the same plan.
  // x = 0 at the kitchen's West inner face, yp = 0 at the living room's South inner face.
  // Row along the North: kitchen, living, Bed 3, Bed 2, master suite (NE); Mamad SE; bath strip
  // (guest WC, bath, laundry, technical ledge) along the South; entry from the South.
  // -----------------------------------------------------------------------,

  'T-T5A': {
    title: 'Apartment T-T5A · 5 Rooms',
    subtitle: '125.9 m² + 30.1 m² covered balcony (9.63 × 2.60)',
    transform: { mirrorX: false, axisW: 17.86, northDeg: 0 },
    balconyDir: 0,
    variants: [
      {
        id: 'A1-1',
        label: 'A1 · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-A1-F1-A-50.pdf',
        transform: {},
      },
      {
        id: 'A1-2-4',
        label: 'A1 · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-A1-T-T5A-2-4-50.pdf',
        transform: {},
      },
      {
        id: 'A1-5-7',
        label: 'A1 · floors 5–7',
        file: '637-ALL_M211_מכר-637-211-A1-T-T5A-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A1-8-16',
        label: 'A1 · floors 8–16',
        file: '637-ALL_M211_מכר-637-211-A1-T-T5A-8-16-50.pdf',
        transform: {},
      },
      {
        id: 'A7-1',
        label: 'A7 · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-A7-F1-T-T5A-50.pdf',
        transform: {},
      },
      {
        id: 'A7-2-4',
        label: 'A7 · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-A7-T-T5A-2-4-50.pdf',
        transform: {},
      },
      {
        id: 'A7-5-7',
        label: 'A7 · floors 5–7',
        file: '637-ALL_M214_מכר-637-214-A7-T-T5A-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A7-8-15',
        label: 'A7 · floors 8–15',
        file: '637-ALL_M214_מכר-637-214-A7-T-T5A-8-15-50.pdf',
        transform: {},
      },
    ],
    center: { x: 8.9, yp: 3.4 },
    dollhouseCam: [20.0, 18.0, 6.0],
    topdownY: 24,
    fpsStart: [7.3, 1.6, -0.6],
    rooms: [
      {
        id: 'living',
        name: 'Living / Dining',
        dim: '4.40 × 5.60 m',
        x: 4.3,
        yp: 2.8,
        cam: [5.8, 1.6, -0.6],
        look: [3.5, 1.2, -5.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '1.95 × 3.97 m',
        x: 1.0,
        yp: 3.6,
        cam: [2.6, 1.6, -2.5],
        look: [0.6, 1.1, -4.2],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '9.63 × 2.60 m',
        x: 7.4,
        yp: 7.2,
        cam: [3.2, 1.6, -6.4],
        look: [10.0, 1.0, -8.0],
        quick: true,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '2.80 × 3.45 m',
        x: 8.0,
        yp: 3.8,
        cam: [8.0, 1.6, -2.5],
        look: [8.0, 1.0, -5.0],
        quick: true,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '2.80 × 3.45 m',
        x: 11.0,
        yp: 3.8,
        cam: [11.0, 1.6, -2.5],
        look: [11.0, 1.0, -5.0],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.65 × 3.30 m',
        x: 14.4,
        yp: 6.0,
        cam: [13.6, 1.6, -4.6],
        look: [15.3, 1.0, -6.8],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.45 × 3.40 m',
        x: 17.0,
        yp: 6.0,
        cam: [16.9, 1.6, -4.8],
        look: [17.0, 1.0, -7.2],
        quick: false,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.30 × 2.90 m',
        x: 16.0,
        yp: 2.5,
        cam: [15.0, 1.6, -1.6],
        look: [17.0, 1.0, -3.2],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '2.61 × 1.70 m',
        x: 11.0,
        yp: -0.1,
        cam: [11.0, 1.6, 0.3],
        look: [11.0, 1.0, 0.9],
        quick: false,
      },
      {
        id: 'guestwc',
        name: 'Guest WC',
        dim: '1.37 × 1.70 m',
        x: 8.9,
        yp: -0.1,
        cam: [8.9, 1.6, 0.3],
        look: [8.9, 1.0, 0.9],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.50 × 1.70 m',
        x: 13.3,
        yp: -0.1,
        cam: [13.3, 1.6, 0.3],
        look: [13.3, 1.0, 0.9],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(2.57, 5.86, 12.29, 8.5, m.matDeck, 0.0); // Sun balcony
      b.addFloorRect(0.0, 1.62, 2.04, 5.64, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(2.04, 0.0, 6.55, 5.64, m.matPorcelain, 0.015); // Living / dining
      b.addFloorRect(6.55, 0.0, 8.07, 0.88, m.matPorcelain, 0.015); // Entry
      b.addFloorRect(6.55, 0.88, 14.2, 2.04, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(12.53, 2.04, 14.2, 2.38, m.matPorcelain, 0.015);
      b.addFloorRect(6.62, 2.09, 9.48, 5.64, m.matOak, 0.016); // Bed 3
      b.addFloorRect(9.58, 2.09, 12.43, 5.64, m.matOak, 0.016); // Bed 2
      b.addFloorRect(12.53, 2.38, 14.19, 7.75, m.matOak, 0.016); // Master
      b.addFloorRect(14.19, 4.25, 16.22, 7.75, m.matOak, 0.016);
      b.addFloorRect(14.38, 1.02, 17.68, 3.92, m.matOak, 0.016); // Mamad
      b.addFloorRect(16.32, 4.31, 17.86, 7.75, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(8.12, -1.03, 9.65, 0.83, m.matBathTile, 0.017); // Guest WC
      b.addFloorRect(9.75, -1.03, 12.38, 0.83, m.matBathTile, 0.017); // Bath
      b.addFloorRect(12.48, -1.03, 14.15, 0.83, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(14.25, -1.03, 17.86, 0.74, m.matBathTile, 0.005); // Technical ledge

      // Balcony edge
      b.addRailing(2.57, 8.55, 12.29, 8.55, 1.05);
      b.addWall(2.45, 5.75, 2.45, 8.7, 0.24);
      b.addWall(12.4, 5.75, 12.4, 8.7, 0.22);

      // Exterior walls
      b.addWall(-0.22, 5.75, 12.51, 5.75, 0.22, {
        // North (balcony side)
        openings: [
          { offset: 0.69, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 3.39, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 7.7, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3
          { offset: 10.64, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 2
        ],
      });
      b.addWall(-0.11, 1.51, -0.11, 5.75, 0.22); // West (kitchen)
      b.addWall(-0.22, 1.51, 2.09, 1.51, 0.22);
      b.addWall(1.98, -0.11, 1.98, 1.51, 0.22); // Dining West
      b.addWall(1.87, -0.11, 8.07, -0.11, 0.22, {
        // South: entry
        openings: [{ offset: 4.9, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });
      b.addWall(8.07, -1.25, 8.07, -0.11, 0.22);
      b.addWall(7.96, -1.14, 18.08, -1.14, 0.22); // South (service strip)
      b.addWall(17.97, -1.14, 17.97, 0.74, 0.22);
      b.addWall(17.97, 4.2, 17.97, 7.98, 0.22); // East (master bath)
      b.addWall(12.29, 7.87, 18.08, 7.87, 0.22, {
        // North (master)
        openings: [
          { offset: 0.93, width: 0.6, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 3.28, width: 0.6, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 4.31, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
        ],
      });
      b.addWall(12.4, 5.75, 12.4, 7.98, 0.22);

      // Mamad (0.28)
      b.addWall(14.1, 0.88, 17.96, 0.88, 0.28, { isMamad: true });
      b.addWall(14.1, 4.06, 17.96, 4.06, 0.28, { isMamad: true });
      b.addWall(14.24, 0.74, 14.24, 4.2, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.3, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });
      b.addWall(17.82, 0.74, 17.82, 4.2, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.31, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });

      // Interior partitions
      b.addWall(2.04, 3.36, 2.04, 5.7, 0.08); // Kitchen | living stub
      b.addWall(6.57, 2.04, 6.57, 5.7, 0.1);
      b.addWall(9.53, 2.04, 9.53, 5.7, 0.1);
      b.addWall(12.48, 2.33, 12.48, 7.8, 0.1);
      b.addWall(6.57, 2.04, 12.48, 2.04, 0.1, {
        // Bed 3 / Bed 2 doors
        openings: [
          { offset: 1.5, width: 0.73, sill: 0.0, height: 2.1, type: 'door', swing: -1 },
          { offset: 3.75, width: 0.73, sill: 0.0, height: 2.1, type: 'door', swing: -1 },
        ],
      });
      b.addWall(12.48, 2.33, 14.24, 2.33, 0.1, {
        // Master door
        openings: [{ offset: 0.88, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(16.27, 4.2, 16.27, 7.8, 0.1, {
        // Master | bath
        openings: [{ offset: 1.29, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(16.27, 4.26, 17.97, 4.26, 0.1);
      b.addWall(8.07, 0.88, 14.1, 0.88, 0.1, {
        // Service strip doors
        openings: [
          { offset: 0.25, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: -1 }, // WC
          { offset: 2.6, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }, // Bath
          { offset: 4.46, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: -1 }, // Laundry
        ],
      });
      b.addWall(9.7, -1.14, 9.7, 0.88, 0.1);
      b.addWall(12.43, -1.14, 12.43, 0.88, 0.1);
      b.addWall(14.2, -1.14, 14.2, 0.74, 0.1, {
        // Laundry | ledge
        openings: [{ offset: 0.2, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Ceilings
      b.addCeilingRect(-0.22, -0.11, 12.51, 5.75);
      b.addCeilingRect(8.07, -1.14, 18.08, 0.74);
      b.addCeilingRect(12.4, 0.74, 18.08, 7.98);
      b.addCeilingRect(2.57, 5.86, 12.29, 8.5); // Covered balcony

      // Kitchen
      b.addBox(0.3, 3.9, 0.02, 0.6, 3.2, 0.88, m.matWhiteGloss);
      b.addBox(0.3, 3.9, 0.9, 0.62, 3.22, 0.04, m.matCounter);
      b.addBox(0.31, 4.2, 0.93, 0.45, 0.5, 0.03, m.matSteel);
      b.addBox(1.15, 5.34, 0.02, 1.1, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(1.15, 5.34, 0.9, 1.12, 0.62, 0.04, m.matCounter);
      b.addBox(1.3, 5.34, 0.945, 0.55, 0.5, 0.015, m.matDarkScreen);
      b.addBox(0.45, 2.0, 0.02, 0.8, 0.7, 1.9, m.matSteel); // Fridge

      // Dining + living
      b.addBox(3.1, 0.65, 0.73, 1.85, 0.75, 0.05, m.matWoodLight);
      for (const cx of [2.5, 3.1, 3.7]) {
        b.addBox(cx, 0.05, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 1.25, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(6.1, 4.3, 0.02, 0.8, 1.7, 0.4, m.matFabricGrey);
      b.addBox(4.7, 3.1, 0.02, 1.4, 0.5, 0.4, m.matFabricGrey);
      b.addBox(4.7, 4.4, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(2.3, 4.4, 0.02, 0.4, 1.8, 0.45, m.matWoodLight);
      b.addBox(2.18, 4.4, 0.95, 0.06, 1.4, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(7.1, 4.6, 0.9, 1.9, 'north');
      b.addBox(9.1, 3.0, 0.02, 0.55, 1.8, 2.25, m.matWhiteGloss);
      b.addBed(12.0, 4.6, 0.9, 1.9, 'north');
      b.addBox(9.95, 3.0, 0.02, 0.55, 1.8, 2.25, m.matWhiteGloss);
      b.addBed(15.2, 6.7, 1.6, 2.0, 'north');
      b.addBox(12.85, 5.0, 0.02, 0.55, 3.4, 2.25, m.matWhiteGloss);
      b.addBed(16.8, 3.3, 0.9, 1.9, 'east');
      b.addBox(14.8, 3.4, 0.02, 0.55, 1.5, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(16.9, 7.35, 0);
      b.addBox(17.1, 4.75, 0.02, 1.3, 0.8, 0.05, m.matGlass);
      b.addToilet(8.8, -0.65, Math.PI);
      b.addBox(10.4, -0.15, 0.02, 0.7, 1.65, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(12.0, -0.65, Math.PI);
      b.addBox(12.95, -0.7, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(13.6, -0.7, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(16.2, -0.4, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(5.0, 7.2, 0.73, 1.8, 0.9, 0.05, m.matWoodLight);
      b.addBox(9.8, 7.2, 0.02, 2.0, 0.85, 0.42, m.matFabricBeige);
      b.addPlanter(2.95, 8.1);
      b.addPlanter(11.9, 8.1);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 13: T-P5E — penthouse, 5 rooms
  // Source: blueprints/site/Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf (MARKETING sheet, north-up,
  // ≈61 px/m at 1600 px). ±10 cm. ≈58.7 m² West terrace with pool; living/dining/kitchen
  // 7.20 × 6.62; bedroom wing to the East: Bed 3.03 × 2.80 + guest WC, en-suite Bed 3.27 × 2.95,
  // Mamad, master 4.00 × 3.30 + bath (N), main bath, laundry, technical ledge (NE).
  // -----------------------------------------------------------------------
};
