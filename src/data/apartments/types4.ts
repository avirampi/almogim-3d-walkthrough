import type { ApartmentDef } from '../../types/apartment';

export const APARTMENTS_4: Record<string, ApartmentDef> = {
  'T-T4.5C': {
    title: 'Apartment T-T4.5C · 4.5 Rooms',
    subtitle: '114.5 m² + 23.4 m² covered balcony (2.90 × 6.75)',
    transform: { mirrorX: false, axisW: 5.85, northDeg: 0 },
    balconyDir: 270,
    variants: [
      {
        id: 'A1-5-7',
        label: 'A1 · floors 5–7',
        file: '637-ALL_M211_מכר-637-211-A1-T-T4.5C-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A1-8-16',
        label: 'A1 · floors 8–16',
        file: '637-ALL_M211_מכר-637-211-A1-T-T4.5C-8-16-50.pdf',
        transform: {},
      },
      {
        id: 'A7-5-7',
        label: 'A7 · floors 5–7',
        file: '637-ALL_M214_מכר-637-214-A7-T-T4.5C-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A7-8-15',
        label: 'A7 · floors 8–15',
        file: '637-ALL_M214_מכר-637-214-A7-T-T4.5C-8-15-50.pdf',
        transform: {},
      },
    ],
    center: { x: 2.9, yp: 6.2 },
    dollhouseCam: [11.0, 18.0, 6.0],
    topdownY: 22,
    fpsStart: [5.5, 1.6, -1.5],
    rooms: [
      {
        id: 'living',
        name: 'Living / Kitchen',
        dim: '8.90 × 3.95 m',
        x: 3.6,
        yp: 1.9,
        cam: [7.5, 1.6, -1.5],
        look: [1.0, 1.2, -2.2],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '2.90 × 6.75 m',
        x: -1.7,
        yp: 3.4,
        cam: [-1.7, 1.6, -0.6],
        look: [-1.7, 1.0, -6.5],
        quick: true,
      },
      {
        id: 'bed4',
        name: 'Bedroom 4',
        dim: '3.45 × 2.80 m',
        x: 1.7,
        yp: 5.5,
        cam: [3.0, 1.6, -5.0],
        look: [0.5, 1.0, -5.8],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.10 × 3.68 m',
        x: -0.4,
        yp: 9.0,
        cam: [1.6, 1.6, -8.3],
        look: [-1.0, 1.0, -9.6],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '3.10 × 1.40 m',
        x: -0.4,
        yp: 11.7,
        cam: [-0.4, 1.6, -11.2],
        look: [-0.4, 1.0, -12.2],
        quick: false,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2 (half room)',
        dim: '2.00 × 3.55 m',
        x: 2.4,
        yp: 10.6,
        cam: [2.4, 1.6, -9.3],
        look: [2.4, 1.0, -12.0],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '2.82 × 3.24 m',
        x: 5.1,
        yp: 10.6,
        cam: [5.1, 1.6, -9.4],
        look: [5.1, 1.0, -12.0],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.60 × 2.65 m',
        x: 5.7,
        yp: 7.3,
        cam: [5.2, 1.6, -7.3],
        look: [6.3, 1.0, -7.3],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.75 × 1.67 m',
        x: 5.7,
        yp: 5.0,
        cam: [5.2, 1.6, -5.0],
        look: [6.3, 1.0, -5.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-3.25, 0.0, -0.22, 6.8, m.matDeck, 0.0); // Balcony
      b.addFloorRect(0.0, 0.0, 8.96, 3.99, m.matPorcelain, 0.015); // Living / kitchen
      b.addFloorRect(3.59, 3.99, 4.75, 8.79, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(2.26, 7.13, 3.59, 8.79, m.matPorcelain, 0.015);
      b.addFloorRect(0.0, 4.09, 3.49, 6.89, m.matOak, 0.016); // Bed 4
      b.addFloorRect(-1.97, 7.08, 2.16, 8.84, m.matOak, 0.016); // Master
      b.addFloorRect(-1.97, 8.84, 1.23, 10.89, m.matOak, 0.016);
      b.addFloorRect(1.33, 8.84, 3.4, 12.43, m.matOak, 0.016); // Bed 2
      b.addFloorRect(3.71, 9.04, 6.55, 12.31, m.matOak, 0.016); // Mamad
      b.addFloorRect(-1.97, 10.99, 1.23, 12.43, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(4.86, 5.91, 6.64, 8.73, m.matBathTile, 0.017); // Bath
      b.addFloorRect(4.86, 4.22, 6.64, 5.81, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(6.84, 4.22, 9.0, 8.12, m.matBathTile, 0.005); // Technical ledge

      // Balcony edges
      b.addRailing(-3.23, 0.0, -3.23, 6.8, 1.05);
      b.addWall(-3.36, -0.16, -0.11, -0.16, 0.3); // South parapet
      b.addWall(-3.25, 6.94, -2.07, 6.94, 0.22);

      // Exterior walls
      b.addWall(-0.11, -0.16, -0.11, 7.05, 0.22, {
        // West glass (balcony)
        openings: [
          { offset: 0.55, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 5.08, width: 1.2, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Bed 4
        ],
      });
      b.addWall(-2.18, 6.94, 0.0, 6.94, 0.22); // Under the master (balcony roof edge)
      b.addWall(-2.07, 6.94, -2.07, 12.7, 0.22, {
        // West (master)
        openings: [
          { offset: 1.0, width: 0.6, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 3.3, width: 0.6, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 4.43, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
        ],
      });
      b.addWall(-2.18, 12.57, 3.41, 12.57, 0.22, {
        // North (master bath, Bed 2)
        openings: [{ offset: 3.9, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(-0.22, -0.16, 9.21, -0.16, 0.22, {
        // South: entry
        openings: [{ offset: 7.49, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });
      b.addWall(9.1, -0.16, 9.1, 8.17, 0.22); // East (living + ledge)
      b.addWall(6.74, 8.17, 9.21, 8.17, 0.15); // Ledge North parapet

      // Mamad (0.28)
      b.addWall(3.41, 12.52, 6.82, 12.52, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.17, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(3.41, 8.87, 6.82, 8.87, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.38, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(3.55, 8.73, 3.55, 12.66, 0.28, { isMamad: true });
      b.addWall(6.68, 8.73, 6.68, 12.66, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(0.0, 4.04, 3.54, 4.04, 0.1); // Bed 4 | living
      b.addWall(3.54, 4.04, 3.54, 6.99, 0.1, {
        // Bed 4 door
        openings: [{ offset: 1.4, width: 0.78, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(-0.11, 6.99, 3.54, 6.99, 0.1); // Master | Bed 4
      b.addWall(2.21, 6.99, 2.21, 8.84, 0.1, {
        // Master door
        openings: [{ offset: 0.99, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(1.28, 8.79, 1.28, 12.57, 0.1); // Master | Bed 2
      b.addWall(1.28, 8.79, 3.41, 8.79, 0.1, {
        // Bed 2 door
        openings: [{ offset: 1.28, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(1.23, 8.84, 2.21, 8.84, 0.1);
      b.addWall(-2.07, 10.94, 1.28, 10.94, 0.1, {
        // Master bath door
        openings: [{ offset: 1.1, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(4.8, 4.12, 4.8, 8.73, 0.1, {
        // Bath column West: doors
        openings: [
          { offset: 1.0, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Laundry
          { offset: 2.75, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bath
        ],
      });
      b.addWall(4.8, 5.86, 6.74, 5.86, 0.1);
      b.addWall(4.8, 4.12, 9.1, 4.12, 0.2); // Bath column + ledge South
      b.addWall(6.74, 4.12, 6.74, 8.87, 0.2, {
        openings: [
          { offset: 0.15, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Laundry -> ledge
          { offset: 2.92, width: 0.5, sill: 1.05, height: 1.15, type: 'window' }, // Bath window
        ],
      });

      // Ceilings
      b.addCeilingRect(-0.22, -0.16, 9.21, 4.12);
      b.addCeilingRect(-2.18, 4.12, 6.82, 12.66);
      b.addCeilingRect(-3.25, 0.0, -0.22, 6.8); // Covered balcony

      // Kitchen: North counter + East run, tall units
      b.addBox(7.48, 3.7, 0.02, 2.96, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(7.48, 3.7, 0.9, 2.98, 0.62, 0.04, m.matCounter);
      b.addBox(7.2, 3.71, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(8.66, 2.7, 0.02, 0.6, 1.4, 0.88, m.matWhiteGloss);
      b.addBox(8.66, 2.7, 0.9, 0.62, 1.42, 0.04, m.matCounter);
      b.addBox(8.66, 2.5, 0.945, 0.5, 0.6, 0.015, m.matDarkScreen);
      b.addBox(8.5, 1.5, 0.02, 0.8, 0.7, 1.9, m.matSteel); // Fridge
      b.addBox(8.66, 0.5, 0.02, 0.55, 1.0, 2.1, m.matWhiteGloss);

      // Dining + living
      b.addBox(5.1, 1.06, 0.73, 1.9, 0.9, 0.05, m.matWoodLight);
      for (const cx of [4.5, 5.1, 5.7]) {
        b.addBox(cx, 0.4, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 1.72, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(1.65, 0.55, 0.02, 1.9, 0.65, 0.4, m.matFabricGrey);
      b.addBox(3.05, 1.8, 0.02, 0.7, 1.4, 0.4, m.matFabricGrey);
      b.addBox(1.7, 1.9, 0.02, 1.0, 0.6, 0.36, m.matWoodDark);
      b.addBox(1.8, 3.72, 0.02, 2.4, 0.4, 0.45, m.matWoodLight);
      b.addBox(1.8, 3.86, 0.95, 1.4, 0.06, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(0.6, 4.9, 0.9, 1.9, 'west');
      b.addBox(1.2, 6.6, 0.02, 1.6, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(-0.4, 9.7, 1.6, 2.0, 'west');
      b.addBox(0.0, 7.4, 0.02, 3.9, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(1.95, 11.4, 0.9, 1.9, 'north');
      b.addBed(5.8, 11.3, 0.9, 1.9, 'north');
      b.addBox(4.4, 9.4, 0.02, 1.3, 0.55, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(-0.4, 12.1, 0);
      b.addBox(-1.5, 12.1, 0.02, 0.6, 0.5, 0.85, m.matWhiteGloss);
      b.addBox(0.8, 11.7, 0.02, 0.8, 1.3, 0.05, m.matGlass);
      b.addBox(5.7, 6.3, 0.02, 1.55, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(6.3, 7.5, -Math.PI / 2);
      b.addBox(5.4, 4.55, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(6.05, 4.55, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(7.9, 6.2, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(-1.7, 4.2, 0.73, 0.9, 1.6, 0.05, m.matWoodLight);
      b.addBox(-2.7, 1.6, 0.02, 0.85, 2.0, 0.42, m.matFabricBeige);
      b.addPlanter(-2.8, 6.4);
      b.addPlanter(-2.8, 0.4);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 15: T-T4K — 4 rooms, ground floor with a private garden: 107.2 m² + 24.2 m² covered
  // L-balcony (West) + garden. Source: 10B ground-floor sheet 1:50 (north-up). x = 0 at the
  // living room's West inner face, yp = 0 at its South inner face. Bedroom row along the North
  // (master bath, master, Bed 2, Mamad, ledge) facing the garden; kitchen NW; living SW; bath,
  // laundry and the entry on the East. 9B = rotated 90°, 12B = flipped N↔S; T-G4K (9B, lower
  // ground floor, 184.6 m² garden) is the same plan.
  // -----------------------------------------------------------------------,

  'T-T4K': {
    title: 'Apartment T-T4K · 4 Rooms (garden)',
    subtitle: '107.2 m² + 24.2 m² covered balcony + private garden',
    transform: { mirrorX: false, axisW: 10.0, northDeg: 0 },
    balconyDir: 270,
    variants: [
      {
        id: '2B-0',
        label: '2B · ground floor',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F0-K-50-1.pdf',
        transform: {},
      },
      {
        id: '9B-0',
        label: '9B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F00-T-T4K-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '10B-0',
        label: '10B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F00-T-T4K-50.pdf',
        transform: {},
      },
      {
        id: '12B-0',
        label: '12B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F00-T-T4K-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: 'G4K-2B',
        label: 'T-G4K · 2B lower ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F00-k-50.pdf',
        transform: {},
      },
      {
        id: 'G4K-4B',
        label: 'T-G4K · 4B ground (garden)',
        file: 'Shmurat-Almogim-Haifa-T-G4K-Apartment.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: 'G4K-5B',
        label: 'T-G4K · 5B ground (garden)',
        file: 'Shmurat-Almogim-Haifa-T-G4K-Apartment.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: 'G4K-6B',
        label: 'T-G4K · 6B ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F0-K-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: 'G4K-8B',
        label: 'T-G4K · 8B ground (garden)',
        file: 'Shmurat-Almogim-Haifa-T-G4K-Apartment.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'G4K-9B',
        label: 'T-G4K · 9B lower ground (garden 184.6 m²)',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F0T-T-G4K-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: 'G4K-10B',
        label: 'T-G4K · 10B lower ground (garden)',
        file: 'Shmurat-Almogim-Haifa-T-G4K-Apartment.pdf',
        transform: {},
      },
      {
        id: 'G4K-12B',
        label: 'T-G4K · 12B lower ground (garden)',
        file: 'Shmurat-Almogim-Haifa-T-G4K-Apartment.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
    ],
    center: { x: 4.6, yp: 6.0 },
    dollhouseCam: [14.0, 20.0, 6.0],
    topdownY: 26,
    fpsStart: [4.0, 1.6, -1.5],
    rooms: [
      {
        id: 'living',
        name: 'Living / Dining',
        dim: '5.75 × 5.25 m',
        x: 2.8,
        yp: 1.8,
        cam: [5.2, 1.6, -1.0],
        look: [1.0, 1.2, -3.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '2.70 × 3.30 m',
        x: -0.2,
        yp: 5.6,
        cam: [1.0, 1.6, -4.6],
        look: [-1.0, 1.1, -6.0],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Covered Balcony',
        dim: '3.18 × 3.94 + 1.60 × 4.95 m',
        x: -2.1,
        yp: 2.8,
        cam: [-1.2, 1.6, -1.0],
        look: [-2.6, 1.0, -7.0],
        quick: true,
      },
      {
        id: 'garden',
        name: 'Private Garden',
        dim: 'ground floor',
        x: 4.6,
        yp: 12.0,
        cam: [4.6, 1.6, -10.0],
        look: [4.6, 1.0, -14.0],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.75 × 3.45 m',
        x: 3.1,
        yp: 7.2,
        cam: [3.1, 1.6, -5.9],
        look: [3.1, 1.0, -8.5],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '2.70 × 1.75 m',
        x: -0.2,
        yp: 8.1,
        cam: [0.4, 1.6, -7.9],
        look: [-0.8, 1.0, -8.4],
        quick: false,
      },
      {
        id: 'bed2',
        name: 'Bedroom 2',
        dim: '2.80 × 3.45 m',
        x: 6.6,
        yp: 7.2,
        cam: [6.6, 1.6, -5.9],
        look: [6.6, 1.0, -8.5],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '2.93 × 3.20 m',
        x: 9.8,
        yp: 7.2,
        cam: [9.3, 1.6, -5.9],
        look: [10.3, 1.0, -8.5],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '2.30 × 2.33 m',
        x: 12.3,
        yp: 4.5,
        cam: [11.6, 1.6, -4.6],
        look: [12.9, 1.0, -4.4],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.80 × 1.40 m',
        x: 12.5,
        yp: 6.6,
        cam: [12.0, 1.6, -6.0],
        look: [12.8, 1.0, -7.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-4.31, 9.16, 13.52, 15.0, m.matGrass, 0.0); // Private garden (North)
      b.addFloorRect(-4.31, -0.22, -3.54, 9.16, m.matGrass, 0.0); // Garden strip (West)
      b.addFloorRect(-3.54, -0.22, -0.22, 3.94, m.matDeck, 0.0); // Balcony (South leg)
      b.addFloorRect(-3.54, 3.94, -1.78, 8.92, m.matDeck, 0.0); // Balcony (North leg)
      b.addFloorRect(0.0, 0.0, 5.87, 3.94, m.matPorcelain, 0.015); // Living / dining
      b.addFloorRect(-1.56, 3.94, 1.19, 7.26, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(1.19, 3.94, 11.0, 5.3, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(-1.56, 7.36, 1.17, 8.92, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(1.27, 5.4, 5.07, 8.92, m.matOak, 0.016); // Master
      b.addFloorRect(5.17, 5.4, 8.0, 8.92, m.matOak, 0.016); // Bed 2
      b.addFloorRect(8.28, 5.53, 11.34, 8.87, m.matOak, 0.016); // Mamad
      b.addFloorRect(11.05, 3.42, 13.45, 5.7, m.matBathTile, 0.017); // Bath
      b.addFloorRect(11.59, 5.84, 13.45, 7.45, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(11.59, 7.55, 13.45, 8.95, m.matBathTile, 0.005); // Technical ledge

      // Balcony + garden edges
      b.addRailing(-3.56, -0.2, -3.56, 8.92, 1.05);
      b.addWall(-3.65, -0.11, -0.11, -0.11, 0.22); // South parapet (balcony)
      b.addRailing(-4.31, 15.0, 13.52, 15.0, 1.1); // Garden fence

      // Exterior walls
      b.addWall(-1.78, 9.05, 13.71, 9.05, 0.22, {
        // North (garden side)
        openings: [
          { offset: 1.41, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
          { offset: 3.27, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 5.57, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 7.8, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Bed 2
        ],
      });
      b.addWall(-1.67, 3.94, -1.67, 9.16, 0.22, {
        // West (kitchen)
        openings: [{ offset: 1.16, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(-1.78, 3.94, -0.11, 3.94, 0.22);
      b.addWall(-0.11, -0.22, -0.11, 4.05, 0.22, {
        // West glass (living)
        openings: [{ offset: 0.56, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }],
      });
      b.addWall(-0.22, -0.11, 6.09, -0.11, 0.22); // South
      b.addWall(5.98, -0.22, 5.98, 4.08, 0.22, {
        // East of living: entry
        openings: [{ offset: 2.93, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(5.87, 3.97, 11.1, 3.97, 0.22); // Hall South
      b.addWall(11.0, 3.31, 11.0, 4.08, 0.15);
      b.addWall(10.89, 3.31, 13.71, 3.31, 0.22); // Bath South
      b.addWall(13.6, 3.2, 13.6, 9.16, 0.22, {
        // East
        openings: [{ offset: 1.82, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }],
      });

      // Mamad (0.28)
      b.addWall(8.0, 9.01, 11.62, 9.01, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.14, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(8.0, 5.39, 11.62, 5.39, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.92, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(8.14, 5.25, 8.14, 9.15, 0.28, { isMamad: true });
      b.addWall(11.48, 5.25, 11.48, 9.15, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(1.22, 6.02, 1.22, 9.05, 0.1, {
        // Kitchen/mbath | master
        openings: [{ offset: 1.38, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(-1.67, 7.31, 1.22, 7.31, 0.1); // Kitchen | master bath
      b.addWall(1.22, 5.35, 8.0, 5.35, 0.1, {
        // Bedroom row South: doors
        openings: [
          { offset: 2.42, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Master
          { offset: 4.72, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bed 2
        ],
      });
      b.addWall(5.12, 5.35, 5.12, 9.05, 0.1);
      b.addWall(11.0, 3.31, 11.0, 5.75, 0.1, {
        // Bath door
        openings: [{ offset: 0.92, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(11.0, 5.75, 13.6, 5.75, 0.1, {
        // Bath | laundry
        openings: [{ offset: 0.1, width: 0.55, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(11.62, 7.5, 13.6, 7.5, 0.1, {
        // Laundry | ledge
        openings: [{ offset: 0.3, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Ceilings
      b.addCeilingRect(-1.78, -0.22, 13.71, 9.16);
      b.addCeilingRect(-3.54, -0.22, -1.78, 8.92); // Covered balcony

      // Kitchen: West run + South counter
      b.addBox(-1.26, 5.6, 0.02, 0.6, 3.1, 0.88, m.matWhiteGloss);
      b.addBox(-1.26, 5.6, 0.9, 0.62, 3.12, 0.04, m.matCounter);
      b.addBox(-1.25, 5.2, 0.93, 0.45, 0.5, 0.03, m.matSteel);
      b.addBox(-1.25, 6.6, 0.945, 0.5, 0.55, 0.015, m.matDarkScreen);
      b.addBox(0.8, 6.9, 0.02, 0.8, 0.7, 1.9, m.matSteel); // Fridge
      b.addBox(-0.2, 4.24, 0.02, 2.2, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(-0.2, 4.24, 0.9, 2.22, 0.62, 0.04, m.matCounter);

      // Living + dining
      b.addBox(1.4, 3.5, 0.02, 2.4, 0.6, 0.4, m.matFabricGrey);
      b.addBox(2.8, 1.8, 0.02, 0.8, 1.8, 0.4, m.matFabricGrey);
      b.addBox(1.4, 1.9, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(1.4, 0.25, 0.02, 2.4, 0.4, 0.45, m.matWoodLight);
      b.addBox(1.4, 0.12, 0.95, 1.4, 0.06, 0.8, m.matDarkScreen);
      b.addBox(4.75, 1.1, 0.73, 1.8, 0.9, 0.05, m.matWoodLight);
      for (const cx of [4.15, 4.75, 5.35]) {
        b.addBox(cx, 0.45, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 1.75, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(2.9, 7.8, 1.6, 2.0, 'north');
      b.addBox(4.75, 7.0, 0.02, 0.55, 3.0, 2.25, m.matWhiteGloss);
      b.addBed(7.4, 7.9, 0.9, 1.9, 'north');
      b.addBox(5.45, 7.0, 0.02, 0.55, 3.0, 2.25, m.matWhiteGloss);
      b.addBed(10.7, 7.9, 0.9, 1.9, 'north');
      b.addBox(8.55, 7.0, 0.02, 0.55, 2.0, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(-0.3, 8.6, 0);
      b.addBox(-1.1, 8.2, 0.02, 0.85, 1.0, 0.05, m.matGlass);
      b.addBox(0.7, 8.6, 0.02, 0.7, 0.5, 0.85, m.matWhiteGloss);
      b.addBox(12.4, 3.75, 0.02, 1.65, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(13.0, 5.2, -Math.PI / 2);
      b.addBox(12.9, 6.3, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(12.9, 6.95, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(12.5, 8.4, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony + garden
      b.addBox(-2.0, 1.8, 0.73, 0.9, 1.6, 0.05, m.matWoodLight);
      b.addBox(-2.65, 6.2, 0.02, 0.85, 2.0, 0.42, m.matFabricBeige);
      b.addBox(4.0, 12.5, 0.73, 1.8, 0.9, 0.05, m.matWoodLight);
      b.addPlanter(-3.9, 14.4);
      b.addPlanter(13.0, 14.4);
      b.addPlanter(-3.9, 0.3);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 16: T-T4C — 4 rooms, ground floor: 102.5 m² + 43.7 m² covered West balcony
  // (≈4.1 × 9.5) + private garden. Source: D13 ground-floor sheet 1:50 (north-up).
  // x = 0 at the living room's West inner face, yp = 0 at its South inner face.
  // West: living 4.45 × 4.15, kitchen 4.75 × 1.75, master 3.75 × 3.05 (+ bath NE of it);
  // East: Bed 3 (NE), ledge, bath + laundry, Mamad (SE); entry from the South.
  // T-G4C (D15 floor 1, garden 128.3 m²) is the mirror image.
  // -----------------------------------------------------------------------,

  'T-T4C': {
    title: 'Apartment T-T4C · 4 Rooms (garden)',
    subtitle: '102.5 m² + 43.7 m² covered balcony + private garden',
    transform: { mirrorX: false, axisW: 4.45, northDeg: 0 },
    balconyDir: 270,
    variants: [
      {
        id: 'D13-0',
        label: 'D13 · ground floor',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-T4C-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'G4C-D15-1',
        label: 'T-G4C · D15 floor 1 (garden 128.3 m²)',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D15-T-G4C-50-haifa.pdf',
        transform: { mirrorX: true },
      },
    ],
    center: { x: 2.4, yp: 5.4 },
    dollhouseCam: [12.0, 18.0, 6.0],
    topdownY: 24,
    fpsStart: [3.8, 1.6, -1.2],
    rooms: [
      {
        id: 'living',
        name: 'Living / Dining',
        dim: '4.45 × 4.15 m',
        x: 2.2,
        yp: 2.0,
        cam: [4.0, 1.6, -1.0],
        look: [0.5, 1.2, -2.6],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '4.75 × 1.75 m',
        x: 2.0,
        yp: 5.2,
        cam: [3.8, 1.6, -4.4],
        look: [1.0, 1.1, -5.6],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Covered Balcony',
        dim: '≈4.1 × 9.5 m',
        x: -2.6,
        yp: 4.8,
        cam: [-1.2, 1.6, -1.0],
        look: [-3.0, 1.0, -8.0],
        quick: true,
      },
      {
        id: 'garden',
        name: 'Private Garden',
        dim: 'ground floor',
        x: 4.0,
        yp: 11.8,
        cam: [1.0, 1.6, -11.2],
        look: [8.0, 1.0, -12.0],
        quick: false,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.75 × 3.05 m',
        x: 1.5,
        yp: 7.9,
        cam: [3.0, 1.6, -7.0],
        look: [0.5, 1.0, -8.6],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '2.80 × 1.45 m',
        x: 4.3,
        yp: 10.0,
        cam: [4.3, 1.6, -9.5],
        look: [4.3, 1.0, -10.5],
        quick: false,
      },
      {
        id: 'bed3',
        name: 'Bedroom 3',
        dim: '3.45 × 2.80 m',
        x: 7.6,
        yp: 9.3,
        cam: [6.6, 1.6, -8.3],
        look: [8.4, 1.0, -9.8],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.20 × 2.75 m',
        x: 7.6,
        yp: 1.7,
        cam: [6.6, 1.6, -2.4],
        look: [8.5, 1.0, -1.2],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.80 × 2.27 m',
        x: 6.8,
        yp: 4.5,
        cam: [6.3, 1.6, -4.5],
        look: [7.2, 1.0, -4.0],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.50 × 2.27 m',
        x: 8.6,
        yp: 4.5,
        cam: [8.2, 1.6, -4.8],
        look: [8.9, 1.0, -4.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-5.3, 9.51, 2.79, 12.7, m.matGrass, 0.0); // Garden (North)
      b.addFloorRect(2.79, 10.92, 10.77, 12.7, m.matGrass, 0.0);
      b.addFloorRect(9.58, -0.2, 10.77, 10.92, m.matGrass, 0.0); // Garden (East)
      b.addFloorRect(-5.3, -0.2, -4.6, 9.51, m.matGrass, 0.0); // Garden (West strip)
      b.addFloorRect(-4.6, -0.2, -0.52, 9.51, m.matDeck, 0.0); // Covered balcony
      b.addFloorRect(0.0, 0.0, 4.53, 4.23, m.matPorcelain, 0.015); // Living
      b.addFloorRect(-0.3, 4.23, 4.53, 6.24, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(4.53, 1.19, 5.79, 7.36, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(5.79, 5.79, 6.88, 7.83, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(-0.3, 6.31, 3.49, 9.44, m.matOak, 0.016); // Master
      b.addFloorRect(3.49, 7.41, 5.7, 9.16, m.matOak, 0.016); // Master dressing
      b.addFloorRect(5.85, 7.88, 9.36, 10.7, m.matOak, 0.016); // Bed 3
      b.addFloorRect(6.02, 0.3, 9.21, 3.05, m.matOak, 0.016); // Mamad
      b.addFloorRect(2.9, 9.26, 5.7, 10.7, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(5.84, 3.33, 7.68, 5.68, m.matBathTile, 0.017); // Bath
      b.addFloorRect(7.78, 3.33, 9.36, 5.68, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(6.98, 5.92, 9.36, 7.78, m.matBathTile, 0.005); // Technical ledge

      // Balcony + garden edges
      b.addRailing(-4.62, -0.2, -4.62, 9.51, 1.05);
      b.addWall(-4.7, 9.62, -0.42, 9.62, 0.22); // Balcony North end
      b.addRailing(-5.3, 12.7, 10.77, 12.7, 1.1); // Garden fence
      b.addRailing(10.77, -0.2, 10.77, 12.7, 1.1);

      // Exterior walls
      b.addWall(-0.42, 4.12, -0.42, 9.62, 0.22, {
        // West (kitchen + master)
        openings: [
          { offset: 0.48, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 2.79, width: 2.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Master
        ],
      });
      b.addWall(-0.53, 4.23, 0.0, 4.23, 0.22);
      b.addWall(-0.11, -0.18, -0.11, 4.23, 0.22, {
        // West glass (living)
        openings: [{ offset: 0.78, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }],
      });
      b.addWall(-0.53, 9.55, 2.9, 9.55, 0.22, {
        // North (master)
        openings: [{ offset: 1.2, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(2.79, 9.44, 2.79, 10.92, 0.22, {
        // Master bath West
        openings: [{ offset: 0.15, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(2.68, 10.81, 9.58, 10.81, 0.22, {
        // North (mbath, Bed 3)
        openings: [{ offset: 4.38, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(9.47, 3.05, 9.47, 10.92, 0.22, {
        // East
        openings: [{ offset: 5.64, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(-0.22, -0.18, 6.02, -0.18, 0.22, {
        // South: entry
        openings: [{ offset: 3.71, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });

      // Mamad (0.28)
      b.addWall(5.74, 0.16, 9.49, 0.16, 0.28, { isMamad: true });
      b.addWall(5.74, 3.19, 9.49, 3.19, 0.28, { isMamad: true });
      b.addWall(5.88, 0.02, 5.88, 3.33, 0.28, {
        isMamad: true,
        openings: [{ offset: 2.06, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(9.35, 0.02, 9.35, 3.33, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.72, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });

      // Interior partitions
      b.addWall(-0.42, 6.27, 4.53, 6.27, 0.1); // Kitchen | master
      b.addWall(4.53, 6.27, 4.53, 7.36, 0.1, {
        // Master door
        openings: [{ offset: 0.15, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(3.49, 7.36, 5.75, 7.36, 0.1);
      b.addWall(2.79, 9.21, 5.75, 9.21, 0.1, {
        // Master bath door
        openings: [{ offset: 0.9, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(5.75, 7.36, 5.75, 10.81, 0.1);
      b.addWall(5.75, 7.83, 9.47, 7.83, 0.1, {
        // Bed 3 door
        openings: [{ offset: 0.12, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(6.93, 5.73, 6.93, 7.83, 0.1, {
        // Ledge West
        openings: [{ offset: 0.5, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(5.79, 5.73, 9.47, 5.73, 0.1);
      b.addWall(5.79, 3.33, 5.79, 5.73, 0.1, {
        // Bath door
        openings: [{ offset: 0.97, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(7.73, 3.33, 7.73, 5.73, 0.1, {
        // Bath | laundry
        openings: [{ offset: 1.0, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addBox(5.16, 0.55, 0.0, 1.0, 0.6, 2.75, m.matWallCap); // Shaft by the entry

      // Ceilings
      b.addCeilingRect(-0.53, -0.18, 9.58, 9.62);
      b.addCeilingRect(2.79, 9.62, 9.58, 10.92);
      b.addCeilingRect(-4.6, -0.2, -0.52, 9.51); // Covered balcony

      // Kitchen: North counter + West run, kitchen/living divider counter
      b.addBox(2.1, 5.94, 0.02, 4.2, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(2.1, 5.94, 0.9, 4.22, 0.62, 0.04, m.matCounter);
      b.addBox(1.5, 5.95, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(0.0, 4.95, 0.02, 0.6, 1.4, 0.88, m.matWhiteGloss);
      b.addBox(0.0, 4.95, 0.945, 0.5, 0.55, 0.015, m.matDarkScreen);
      b.addBox(3.6, 5.95, 0.02, 0.8, 0.65, 1.9, m.matSteel); // Fridge
      b.addBox(1.4, 4.15, 0.02, 2.75, 0.2, 1.1, m.matWallCap); // Half wall

      // Living + dining
      b.addBox(3.4, 3.1, 0.73, 1.4, 0.9, 0.05, m.matWoodLight);
      for (const cx of [3.0, 3.8]) {
        b.addBox(cx, 2.45, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 3.75, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(1.8, 1.8, 0.02, 0.8, 1.9, 0.4, m.matFabricGrey);
      b.addBox(0.8, 3.1, 0.02, 1.4, 0.7, 0.4, m.matFabricGrey);
      b.addBox(0.8, 1.8, 0.02, 0.8, 0.8, 0.36, m.matWoodDark);
      b.addBox(1.5, 0.2, 0.02, 2.0, 0.4, 0.45, m.matWoodLight);
      b.addBox(1.5, 0.08, 0.95, 1.4, 0.06, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(1.5, 8.4, 1.6, 2.0, 'north');
      b.addBox(4.6, 8.5, 0.02, 2.2, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(8.6, 9.7, 0.9, 1.9, 'north');
      b.addBox(7.6, 8.1, 0.02, 2.4, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(8.4, 0.9, 1.4, 1.9, 'east');
      b.addBox(6.3, 1.5, 0.02, 0.55, 1.6, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(3.25, 10.2, Math.PI / 2);
      b.addBox(5.0, 10.1, 0.02, 1.1, 1.0, 0.05, m.matGlass);
      b.addBox(6.8, 3.7, 0.02, 1.6, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(7.35, 5.3, -Math.PI / 2);
      b.addBox(8.2, 3.7, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(8.85, 3.7, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(7.5, 7.3, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony + garden
      b.addBox(-2.6, 3.0, 0.73, 0.9, 1.8, 0.05, m.matWoodLight);
      b.addBox(-3.7, 7.0, 0.02, 0.85, 2.0, 0.42, m.matFabricBeige);
      b.addPlanter(-4.9, 12.2);
      b.addPlanter(10.3, 12.2);
      b.addPlanter(10.3, 0.3);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 17: T-T3B — 3 rooms (towers A1/A7), 80.9 m² + 16.0 m² covered East balcony
  // Source: A1 floors 2–4 sales sheet 1:50 (north-up). x = 0 at the living room's West inner face,
  // yp = 0 at the kitchen's South inner face. Living/kitchen South (entry West); Mamad centre-East;
  // master bedroom North (+ bath NW); main bath West; laundry + ledge between master and Mamad.
  // The tower-type P3B (floor 17) is the same plan with a larger terrace.
  // NOTE: the living depth is drawn 5.37 m although labelled 512 — modelled as drawn.
  // -----------------------------------------------------------------------
};
