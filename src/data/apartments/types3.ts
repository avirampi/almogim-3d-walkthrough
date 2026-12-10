import type { ApartmentDef } from '../../types/apartment';

export const APARTMENTS_3: Record<string, ApartmentDef> = {
  'T-T3H': {
    title: 'Apt T-T3H · 3 Rooms',
    subtitle: '80.9 m² Interior + 14.5 m² Balcony',
    transform: { mirrorX: false, axisW: 9.44, northDeg: 0 },
    balconyDir: 180, // balcony is plan-down (South in building 2B)
    blueprint: { url: 'blueprints/site/637-ALL_M211_מכר-637-211-2B-T-T3H-2-4-50.pdf', page: 1 },
    // Each sheet is drawn north-up. northDeg = where true North lies, clockwise from the
    // model's plan-up (the kitchen side); mirrorX when the sheet is the mirror image.
    variants: [
      {
        id: '2B-0',
        label: '2B · ground floor',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F0-H-50-1.pdf',
        transform: {},
      },
      {
        id: '2B-1',
        label: '2B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F1-H-50.pdf',
        transform: {},
      },
      {
        id: '2B-2-4',
        label: '2B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-2B-T-T3H-2-4-50.pdf',
        transform: {},
      },
      { id: '2B-5', label: '2B · floor 5', file: '637-ALL_M211_מכר-637-211-2B-T-T3H5-50.pdf', transform: {} },
      {
        id: '4B-1',
        label: '4B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F1-H-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '4B-2-3',
        label: '4B · floors 2–3',
        file: '637-ALL_M211_מכר-637-211-4B-T-T3H-2-3-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '4B-4-5',
        label: '4B · floors 4–5',
        file: '637-ALL_M211_מכר-637-211-4B-T-T3H-4-5-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '5B-1',
        label: '5B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F1-H-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: '5B-2-4',
        label: '5B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-5B-T-T3H-2-4-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: '5B-5',
        label: '5B · floor 5',
        file: '637-ALL_M211_מכר-637-211-5B-T-T3H-5-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: '6B-1',
        label: '6B · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F1-H-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '6B-2-4',
        label: '6B · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-6B-T-T3H-2-4-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '6B-5',
        label: '6B · floor 5',
        file: '637-ALL_M211_מכר-637-211-6B-T-T3H-5-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: '8B-1',
        label: '8B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F1-T-T3H-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: '8B-2-5',
        label: '8B · floors 2–5',
        file: '637-ALL_M214_מכר-637-214-8B-T-T3H-2-5-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: '8B-5',
        label: '8B · floor 5',
        file: '637-ALL_M214_מכר-637-214-8B-T-T3H-5-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: '9B-1',
        label: '9B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F1-T-T3H-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '9B-2-3',
        label: '9B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-9B-T-T3H-2-3-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '9B-4-5',
        label: '9B · floors 4–5',
        file: '637-ALL_M214_מכר-637-214-9B-T-T3H-4-5-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: '10B-0',
        label: '10B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F00-T-T3H-50.pdf',
        transform: {},
      },
      {
        id: '10B-1',
        label: '10B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F1-T-T3H-50.pdf',
        transform: {},
      },
      {
        id: '10B-2-4',
        label: '10B · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-10B-T-T3H-2-4-50.pdf',
        transform: {},
      },
      {
        id: '10B-5',
        label: '10B · floor 5',
        file: '637-ALL_M214_מכר-637-214-10B-T-T3H-5-50.pdf',
        transform: {},
      },
      {
        id: '12B-0',
        label: '12B · ground floor',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F00-T-T3H-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '12B-1',
        label: '12B · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F1-T-T3H-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '12B-2-3',
        label: '12B · floors 2–3',
        file: '637-ALL_M214_מכר-637-214-12B-T-T3H-2-3-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      {
        id: '12B-4-5',
        label: '12B · floors 4–5',
        file: '637-ALL_M214_מכר-637-214-12B-T-T3H-4-5-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
      // T-G3H: the same plan on the ground / lower-ground floor with a private garden.
      {
        id: 'G3H-2B',
        label: 'T-G3H · 2B lower ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F00-H-50.pdf',
        transform: {},
      },
      {
        id: 'G3H-4B',
        label: 'T-G3H · 4B ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F0-H-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: 'G3H-5B',
        label: 'T-G3H · 5B ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F0-H-50.pdf',
        transform: { northDeg: 180 },
      },
      {
        id: 'G3H-6B',
        label: 'T-G3H · 6B ground (garden)',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F0-H-50.pdf',
        transform: { mirrorX: true, northDeg: 90 },
      },
      {
        id: 'G3H-10B',
        label: 'T-G3H · 10B lower ground (garden 90.4 m²)',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F0T-T-G3H-50.pdf',
        transform: {},
      },
      {
        id: 'G3H-8B',
        label: 'T-G3H · 8B ground (garden 44.5 m²)',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F00-T-G3H-50.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'G3H-9B',
        label: 'T-G3H · 9B ground (garden)',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F00-T-G3H-50.pdf',
        transform: { northDeg: 90 },
      },
      {
        id: 'G3H-12B',
        label: 'T-G3H · 12B lower ground (garden 148.4 m²)',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F0T-T-G3H-50.pdf',
        transform: { mirrorX: true, northDeg: 180 },
      },
    ],
    center: { x: 4.7, yp: 5.6 },
    dollhouseCam: [13.0, 12.5, 3.0],
    topdownY: 18,
    fpsStart: [2.2, 1.6, -4.2],
    rooms: [
      {
        id: 'living',
        name: 'Living & Dining (3)',
        dim: '4.00 × 7.70 m',
        x: 2.2,
        yp: 5.0,
        cam: [2.2, 1.6, -8.6],
        look: [2.2, 1.2, -4.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '3.20 × 2.65 m',
        x: 1.8,
        yp: 10.0,
        cam: [2.6, 1.6, -7.8],
        look: [1.6, 1.1, -10.8],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Covered Sun Balcony',
        dim: '4.17 × 3.17 m',
        x: 2.1,
        yp: 1.6,
        cam: [2.2, 1.6, -4.6],
        look: [2.2, 1.0, -0.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bed (1)',
        dim: '3.25 × 3.35 m',
        x: 6.0,
        yp: 4.4,
        cam: [4.9, 1.6, -6.5],
        look: [6.4, 1.0, -3.6],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.50 × 3.30 m',
        x: 8.45,
        yp: 4.0,
        cam: [8.45, 1.6, -5.6],
        look: [8.45, 1.0, -3.0],
        quick: false,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom (2)',
        dim: '3.35 × 2.77 m',
        x: 7.3,
        yp: 7.7,
        cam: [6.0, 1.6, -7.8],
        look: [8.5, 1.0, -7.2],
        quick: true,
      },
      {
        id: 'mainbath',
        name: 'Main Bath',
        dim: '2.30 × 1.65 m',
        x: 4.75,
        yp: 10.2,
        cam: [4.8, 1.6, -9.6],
        look: [4.6, 1.0, -10.8],
        quick: true,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.43 × 1.65 m',
        x: 6.75,
        yp: 10.2,
        cam: [6.75, 1.6, -9.7],
        look: [6.75, 1.0, -10.9],
        quick: false,
      },
      {
        id: 'ledge',
        name: 'Service Ledge',
        dim: '≈1.65 × 1.70 m',
        x: 8.45,
        yp: 10.25,
        cam: [8.0, 1.6, -9.7],
        look: [8.8, 1.0, -10.8],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors (non-overlapping rects)
      b.addFloorRect(0.0, 0.0, 4.22, 3.21, m.matDeck, 0.0); // Sun balcony
      b.addFloorRect(0.22, 3.43, 4.22, 9.3, m.matPorcelain, 0.015); // Living + dining
      b.addFloorRect(0.22, 9.3, 3.42, 11.09, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(4.22, 6.96, 5.37, 9.3, m.matPorcelain, 0.015); // Hall to Mamad / baths
      b.addFloorRect(4.42, 2.74, 7.62, 6.07, m.matOak, 0.016); // Master
      b.addFloorRect(4.42, 6.07, 5.37, 6.86, m.matOak, 0.016); // Master entry nook
      b.addFloorRect(5.65, 6.35, 9.0, 9.12, m.matOak, 0.016); // Mamad
      b.addFloorRect(7.72, 2.74, 9.22, 6.07, m.matBathTile, 0.017); // Ensuite
      b.addFloorRect(3.62, 9.4, 5.93, 11.09, m.matBathTile, 0.017); // Main bath
      b.addFloorRect(6.03, 9.4, 7.52, 11.09, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(7.62, 9.4, 9.3, 11.09, m.matBathTile, 0.005); // Service ledge (lowered)

      // Balcony: railing South, solid party wall West, pier East
      b.addRailing(0.04, 0.04, 4.22, 0.04, 1.05);
      b.addWall(0.11, 0.0, 0.11, 3.32, 0.22);
      b.addWall(4.32, 0.0, 4.32, 2.63, 0.2);

      // Exterior walls (0.22)
      b.addWall(0.0, 3.32, 4.22, 3.32, 0.22, {
        // Living South -> balcony
        openings: [{ offset: 0.76, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }],
      });
      b.addWall(0.11, 3.32, 0.11, 11.31, 0.22, {
        // West (stair side)
        openings: [{ offset: 3.13, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(0.0, 11.2, 9.44, 11.2, 0.22, {
        // North
        openings: [
          { offset: 2.05, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 5.28, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Main bath
        ],
      });
      b.addWall(4.32, 2.63, 9.44, 2.63, 0.22, {
        // South of master + ensuite
        openings: [
          { offset: 1.1, width: 1.4, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 3.7, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Ensuite
        ],
      });
      b.addWall(9.33, 2.63, 9.33, 6.21, 0.22); // East of ensuite
      b.addLouverWall(9.33, 9.4, 9.33, 11.09); // Laundry screen (מסתור כביסה)

      // Mamad / Bedroom 2 (0.28)
      b.addWall(9.14, 6.07, 9.14, 9.4, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.2, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(5.37, 6.21, 9.28, 6.21, 0.28, { isMamad: true });
      b.addWall(5.37, 9.26, 9.28, 9.26, 0.28, { isMamad: true });
      b.addWall(5.51, 6.07, 5.51, 9.4, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.45, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });

      // Interior partitions
      b.addWall(4.32, 3.32, 4.32, 6.91, 0.2); // Living | master (structural)
      b.addWall(4.22, 6.91, 5.37, 6.91, 0.1, {
        // Master entry door
        openings: [{ offset: 0.2, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(7.67, 2.74, 7.67, 6.07, 0.1, {
        // Master | ensuite
        openings: [{ offset: 1.51, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(3.52, 9.3, 3.52, 11.09, 0.2); // Kitchen | main bath
      b.addWall(3.62, 9.35, 5.37, 9.35, 0.1, {
        // Main bath door from hall
        openings: [{ offset: 0.77, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(5.98, 9.4, 5.98, 11.09, 0.1, {
        // Main bath | laundry
        openings: [{ offset: 0.55, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(7.57, 9.4, 7.57, 11.09, 0.1, {
        // Laundry | service ledge
        openings: [{ offset: 0.25, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(0.22, 8.33, 1.11, 8.33, 0.2); // Shaft stub by the fridge

      // Ceiling (balcony is covered)
      b.addCeilingRect(0.0, 2.63, 9.44, 11.31);
      b.addCeilingRect(0.0, 0.0, 4.32, 2.63);

      // Furniture — Living (TV on West wall, sofa facing West)
      b.addBox(2.4, 4.8, 0.018, 2.4, 2.8, 0.012, m.matFabricBeige);
      b.addBox(3.55, 4.8, 0.02, 0.9, 2.2, 0.4, m.matFabricGrey);
      b.addBox(3.95, 4.8, 0.4, 0.2, 2.2, 0.42, m.matFabricGrey);
      b.addBox(2.3, 6.05, 0.02, 1.6, 0.85, 0.4, m.matFabricGrey);
      b.addBox(2.35, 4.8, 0.02, 0.75, 1.05, 0.36, m.matWoodDark);
      b.addBox(0.45, 4.8, 0.02, 0.42, 1.8, 0.45, m.matWoodLight);
      b.addBox(0.28, 4.8, 0.95, 0.06, 1.45, 0.82, m.matDarkScreen);

      // Dining (N–S table under the kitchen)
      b.addBox(3.0, 8.55, 0.73, 0.8, 1.4, 0.05, m.matWoodLight);
      for (const cyp of [8.2, 8.9]) {
        b.addBox(2.4, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(3.6, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Kitchen (L: North run + short West run, fridge by the shaft)
      b.addBox(1.82, 10.79, 0.02, 3.2, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(1.82, 10.79, 0.9, 3.22, 0.62, 0.04, m.matCounter);
      b.addBox(1.3, 10.8, 0.93, 0.6, 0.45, 0.03, m.matSteel); // Sink
      b.addBox(2.7, 10.8, 0.945, 0.6, 0.5, 0.015, m.matDarkScreen); // Cooktop
      b.addBox(0.52, 9.85, 0.02, 0.6, 1.29, 0.88, m.matWhiteGloss);
      b.addBox(0.52, 9.85, 0.9, 0.62, 1.29, 0.04, m.matCounter);
      b.addBox(0.57, 8.82, 0.02, 0.7, 0.75, 1.95, m.matSteel); // Fridge

      // Master (bed head North against the wardrobe wall)
      b.addBed(6.1, 4.45, 1.6, 2.0, 'north');
      b.addBox(5.05, 5.2, 0.02, 0.45, 0.4, 0.48, m.matWoodLight);
      b.addBox(7.15, 5.2, 0.02, 0.45, 0.4, 0.48, m.matWoodLight);
      b.addBox(6.59, 5.78, 0.02, 2.05, 0.58, 2.3, m.matWhiteGloss); // Wardrobe

      // Ensuite (shower North, vanity East, WC South)
      b.addBox(8.47, 5.65, 0.02, 1.4, 0.8, 0.05, m.matWhiteGloss);
      b.addVanity(8.97, 4.55, 0.75, 0.45, -Math.PI / 2);
      b.addToilet(8.25, 3.05, Math.PI);

      // Mamad (single bed head East, wardrobe North, desk NE)
      b.addBed(8.0, 6.8, 0.9, 2.0, 'east');
      b.addBox(6.65, 8.82, 0.02, 2.0, 0.58, 2.25, m.matWhiteGloss);
      b.addDesk(8.45, 8.8, 0.9, 0.55, 0);

      // Main bath (tub West, vanity + WC North), laundry, service ledge
      b.addBox(3.97, 10.25, 0.02, 0.7, 1.65, 0.52, m.matWhiteGloss);
      b.addVanity(4.75, 10.85, 0.7, 0.45, 0);
      b.addToilet(5.45, 10.8, 0);
      b.addBox(6.45, 10.75, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(7.1, 10.75, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(8.1, 10.75, 0.3, 0.5, 0.5, 1.0, m.matSteel); // Water heater
      b.addBox(8.9, 9.75, 0.05, 0.4, 0.8, 0.7, m.matSteel); // AC condenser

      // Balcony lounge
      b.addBox(2.1, 1.4, 0.02, 2.0, 0.85, 0.42, m.matFabricBeige);
      b.addBox(2.1, 2.3, 0.02, 1.0, 0.6, 0.36, m.matWoodDark);
      b.addPlanter(0.55, 0.5);
      b.addPlanter(3.75, 0.5);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 5: T-T5.5F (5.5 rooms · 138.2 m² + 35.5 m² covered sun balcony)
  // Authored from blueprints/site/…-211-2B-T-T5.5F-2-4-50.pdf (building 2B, north-up).
  // Reference layout: 9.60 m balcony along the West; living/kitchen (+island) North;
  // Bed 2 below it (own balcony door); master + ensuite SW (stick out under the balcony);
  // Bed 3, Bed 4, Mamad along the South; guest WC + bath centre; laundry + ledge SE.
  // x = 0 at the balcony's West edge, yp = 0 at the South exterior face.
  // Building copies follow the same pattern as T-T3H -> `variants`.
  // -----------------------------------------------------------------------,

  'T-T3B': {
    title: 'Apartment T-T3B · 3 Rooms (towers)',
    subtitle: '80.9 m² + 16.0 m² covered balcony (East)',
    transform: { mirrorX: false, axisW: 6.62, northDeg: 0 },
    balconyDir: 90,
    variants: [
      {
        id: 'A1-2-4',
        label: 'A1 · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-A1-T-T3B-2-4-50.pdf',
        transform: {},
      },
      {
        id: 'A1-5-7',
        label: 'A1 · floors 5–7',
        file: '637-ALL_M211_מכר-637-211-A1-T-T3B-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A1-8-16',
        label: 'A1 · floors 8–16',
        file: '637-ALL_M211_מכר-637-211-A1-T-T3B-8-16-50.pdf',
        transform: {},
      },
      {
        id: 'A7-2-4',
        label: 'A7 · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-A7-T-T3B-2-4-50.pdf',
        transform: {},
      },
      {
        id: 'A7-5-7',
        label: 'A7 · floors 5–7',
        file: '637-ALL_M214_מכר-637-214-A7-T-T3B-5-7-50.pdf',
        transform: {},
      },
      {
        id: 'A7-8-15',
        label: 'A7 · floors 8–15',
        file: '637-ALL_M214_מכר-637-214-A7-T-T3B-8-15-50.pdf',
        transform: {},
      },
      {
        id: 'P3B-A1',
        label: 'T-P3B · A1 floor 17 (terrace)',
        file: '637-ALL_M211_מכר-637-211-A1-T-P3B-50.pdf',
        transform: {},
      },
      {
        id: 'P3B-A7',
        label: 'T-P3B · A7 top floor (terrace)',
        file: '637-ALL_M214_מכר-637-214-A7-T-P3B-50.pdf',
        transform: {},
      },
    ],
    center: { x: 3.6, yp: 6.6 },
    dollhouseCam: [12.0, 17.0, 4.0],
    topdownY: 21,
    fpsStart: [3.0, 1.6, -3.2],
    rooms: [
      {
        id: 'living',
        name: 'Living / Kitchen',
        dim: '6.61 × 5.12 m',
        x: 3.4,
        yp: 3.2,
        cam: [1.0, 1.6, -4.5],
        look: [6.0, 1.2, -2.5],
        quick: true,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '2.47 × 5.18 m',
        x: 8.3,
        yp: 2.8,
        cam: [7.4, 1.6, -0.6],
        look: [8.6, 1.0, -5.0],
        quick: true,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.22 × 2.85 m',
        x: 4.9,
        yp: 6.9,
        cam: [3.8, 1.6, -7.0],
        look: [5.8, 1.0, -6.6],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.15 × 3.08 m',
        x: 3.3,
        yp: 11.6,
        cam: [2.4, 1.6, -10.5],
        look: [4.0, 1.0, -12.4],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.75 × 1.63 m',
        x: 0.9,
        yp: 10.2,
        cam: [1.4, 1.6, -10.2],
        look: [0.4, 1.0, -10.2],
        quick: false,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.75 × 2.20 m',
        x: 0.9,
        yp: 6.2,
        cam: [1.4, 1.6, -6.0],
        look: [0.4, 1.0, -6.4],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.90 × 1.30 m',
        x: 4.1,
        yp: 9.2,
        cam: [3.5, 1.6, -9.2],
        look: [4.6, 1.0, -9.2],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(6.89, 0.11, 9.7, 5.45, m.matDeck, 0.0); // Balcony
      b.addFloorRect(0.0, 2.24, 6.62, 5.37, m.matPorcelain, 0.015); // Living / dining
      b.addFloorRect(1.72, 0.0, 6.62, 2.24, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(1.85, 5.37, 3.0, 9.95, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(3.24, 5.47, 6.51, 8.3, m.matOak, 0.016); // Mamad
      b.addFloorRect(1.31, 10.04, 5.09, 13.16, m.matOak, 0.016); // Master
      b.addFloorRect(0.0, 9.42, 1.75, 11.07, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(0.0, 5.28, 1.75, 6.85, m.matBathTile, 0.017); // Main bath
      b.addFloorRect(0.84, 6.85, 1.75, 7.48, m.matBathTile, 0.017);
      b.addFloorRect(3.11, 8.64, 5.09, 9.95, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(5.35, 8.67, 6.89, 11.04, m.matBathTile, 0.005); // Technical ledge

      // Balcony edges
      b.addRailing(9.7, 0.11, 9.7, 5.45, 1.05);
      b.addWall(6.89, -0.16, 9.85, -0.16, 0.22);
      b.addWall(6.89, 5.55, 9.85, 5.55, 0.22);

      // Exterior walls
      b.addWall(1.61, -0.16, 6.89, -0.16, 0.22); // South (kitchen)
      b.addWall(1.72, -0.16, 1.72, 2.35, 0.22); // Kitchen notch
      b.addWall(-0.22, 2.24, 1.83, 2.24, 0.22);
      b.addWall(-0.11, 2.13, -0.11, 5.3, 0.22, {
        // West: entry
        openings: [{ offset: 1.92, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: 1 }],
      });
      b.addWall(6.7, -0.16, 6.7, 5.4, 0.22, {
        // East glass (balcony)
        openings: [
          { offset: 0.31, width: 1.0, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 1.76, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
        ],
      });
      b.addWall(-0.15, 5.2, -0.15, 6.85, 0.22); // West (bath)
      b.addWall(-0.26, 6.85, 0.79, 6.85, 0.22);
      b.addWall(0.79, 6.85, 0.79, 7.55, 0.22);
      b.addWall(0.68, 7.55, 1.8, 7.55, 0.22);
      b.addWall(1.7, 7.55, 1.7, 9.37, 0.22); // West (corridor)
      b.addWall(-0.26, 9.37, 1.8, 9.37, 0.22);
      b.addWall(-0.15, 9.37, -0.15, 11.18, 0.22); // West (master bath)
      b.addWall(-0.26, 11.18, 1.31, 11.18, 0.22);
      b.addWall(1.2, 11.07, 1.2, 13.42, 0.22); // West (master wardrobe)
      b.addWall(1.09, 13.31, 5.33, 13.31, 0.22); // North
      b.addWall(5.22, 9.99, 5.22, 13.42, 0.22, {
        // East (master)
        openings: [{ offset: 1.38, width: 1.4, sill: 1.05, height: 1.15, type: 'window' }],
      });
      b.addWall(5.22, 11.1, 7.04, 11.1, 0.15); // Ledge North
      b.addWall(6.93, 8.45, 6.93, 11.1, 0.15); // Ledge East

      // Mamad (0.28)
      b.addWall(3.0, 5.33, 6.84, 5.33, 0.28, { isMamad: true });
      b.addWall(3.0, 8.45, 6.84, 8.45, 0.28, { isMamad: true });
      b.addWall(3.14, 5.19, 3.14, 8.59, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.56, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }],
      });
      b.addWall(6.7, 5.19, 6.7, 8.59, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.31, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });

      // Interior partitions
      b.addWall(-0.15, 5.23, 1.8, 5.23, 0.1); // Bath | living
      b.addWall(1.8, 5.23, 1.8, 7.55, 0.1, {
        // Bath door
        openings: [{ offset: 0.7, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(1.8, 9.37, 1.8, 11.18, 0.1, {
        // Master bath door
        openings: [{ offset: 0.9, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(1.2, 9.99, 5.22, 9.99, 0.1, {
        // Master South: door
        openings: [{ offset: 0.85, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(3.07, 8.45, 3.07, 9.99, 0.1, {
        // Laundry door
        openings: [{ offset: 0.3, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(5.22, 8.45, 5.22, 9.99, 0.1, {
        // Laundry | ledge
        openings: [{ offset: 0.3, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });

      // Ceilings
      b.addCeilingRect(-0.26, -0.16, 6.84, 9.99);
      b.addCeilingRect(-0.26, 9.37, 5.33, 13.42);
      b.addCeilingRect(6.89, 0.11, 9.7, 5.45); // Covered balcony

      // Kitchen (South run + West tall units)
      b.addBox(3.6, 0.3, 0.02, 3.4, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(3.6, 0.3, 0.9, 3.42, 0.62, 0.04, m.matCounter);
      b.addBox(2.7, 0.31, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(4.2, 0.31, 0.945, 0.55, 0.5, 0.015, m.matDarkScreen);
      b.addBox(2.1, 1.7, 0.02, 0.75, 0.75, 1.9, m.matSteel); // Fridge

      // Dining + living
      b.addBox(1.0, 3.3, 0.73, 1.0, 1.0, 0.05, m.matWoodLight); // Round-ish dining
      for (const [cx, cyp] of [
        [0.45, 3.3],
        [1.55, 3.3],
        [1.0, 2.75],
        [1.0, 3.85],
      ]) {
        b.addBox(cx, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(3.2, 3.3, 0.02, 0.8, 1.8, 0.4, m.matFabricGrey);
      b.addBox(4.4, 2.0, 0.02, 1.8, 0.8, 0.4, m.matFabricGrey);
      b.addBox(4.4, 3.3, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(4.4, 5.1, 0.02, 2.2, 0.4, 0.45, m.matWoodLight);
      b.addBox(4.4, 5.22, 0.95, 1.4, 0.06, 0.8, m.matDarkScreen);

      // Bedrooms
      b.addBed(3.3, 12.1, 1.6, 2.0, 'north');
      b.addBox(1.6, 11.6, 0.02, 0.55, 2.6, 2.25, m.matWhiteGloss);
      b.addBed(5.7, 6.3, 0.9, 1.9, 'east');
      b.addBox(4.4, 8.0, 0.02, 2.4, 0.55, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.4, 10.7, Math.PI / 2);
      b.addBox(0.6, 9.85, 0.02, 0.9, 0.8, 0.05, m.matGlass);
      b.addBox(0.85, 5.6, 0.02, 1.65, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(1.25, 7.15, 0);
      b.addBox(3.6, 9.5, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(4.25, 9.5, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(6.4, 10.3, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(8.3, 3.0, 0.73, 0.8, 1.4, 0.05, m.matWoodLight);
      b.addBox(9.2, 1.2, 0.02, 0.8, 1.6, 0.42, m.matFabricBeige);
      b.addPlanter(9.3, 5.1);
      b.addPlanter(9.3, 0.5);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 18: T-T3C — 3 rooms (towers A1/A7), 84.9 m² + 23.8 m² covered West balcony (2.90 × 6.75)
  // Source: A1 floors 2–4 sales sheet 1:50 (north-up). x = 0 at the living room's West inner face,
  // yp = 0 at its South inner face. Living + kitchen along the balcony (entry East); master suite
  // NW; Mamad NE (100/100 window); bath + laundry column and technical ledge on the East.
  // -----------------------------------------------------------------------,

  'T-T3C': {
    title: 'Apartment T-T3C · 3 Rooms',
    subtitle: '84.9 m² + 23.8 m² covered balcony (2.90 × 6.75)',
    transform: { mirrorX: false, axisW: 4.74, northDeg: 0 },
    balconyDir: 270,
    variants: [
      {
        id: 'A1-1',
        label: 'A1 · floor 1',
        file: '637-ALL_M211_מכר-BS-2-F01-637-211-A1-F1-C-50.pdf',
        transform: {},
      },
      {
        id: 'A1-2-4',
        label: 'A1 · floors 2–4',
        file: '637-ALL_M211_מכר-637-211-A1-T-T3C-2-4-50.pdf',
        transform: {},
      },
      {
        id: 'A7-1',
        label: 'A7 · floor 1',
        file: '637-ALL_M214_מכר-BS-2-F01-637-214-A7-F1-T-T3C-50.pdf',
        transform: {},
      },
      {
        id: 'A7-2-4',
        label: 'A7 · floors 2–4',
        file: '637-ALL_M214_מכר-637-214-A7-T-T3C-2-4-50.pdf',
        transform: {},
      },
    ],
    center: { x: 2.4, yp: 6.2 },
    dollhouseCam: [10.0, 17.0, 5.0],
    topdownY: 20,
    fpsStart: [3.8, 1.6, -2.0],
    rooms: [
      {
        id: 'living',
        name: 'Living / Dining',
        dim: '4.69 × 4.35 m',
        x: 2.0,
        yp: 2.0,
        cam: [4.0, 1.6, -1.0],
        look: [0.5, 1.2, -3.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '3.35 × 2.50 m',
        x: 1.6,
        yp: 5.6,
        cam: [3.0, 1.6, -4.4],
        look: [1.0, 1.1, -6.2],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '2.90 × 6.75 m',
        x: -1.8,
        yp: 3.4,
        cam: [-1.8, 1.6, -0.6],
        look: [-1.8, 1.0, -6.5],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.36 × 3.65 m',
        x: 1.7,
        yp: 8.9,
        cam: [2.8, 1.6, -7.8],
        look: [1.0, 1.0, -9.8],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '3.36 × 1.45 m',
        x: 1.7,
        yp: 11.7,
        cam: [1.7, 1.6, -11.2],
        look: [1.7, 1.0, -12.2],
        quick: false,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '2.82 × 3.23 m',
        x: 5.1,
        yp: 10.7,
        cam: [4.4, 1.6, -9.5],
        look: [5.6, 1.0, -11.8],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.70 × 2.65 m',
        x: 5.7,
        yp: 7.3,
        cam: [5.2, 1.6, -7.3],
        look: [6.3, 1.0, -7.3],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '1.70 × 1.67 m',
        x: 5.7,
        yp: 5.0,
        cam: [5.2, 1.6, -5.0],
        look: [6.3, 1.0, -5.0],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-3.3, 0.0, -0.29, 6.88, m.matDeck, 0.0); // Balcony
      b.addFloorRect(0.0, 0.0, 4.74, 3.92, m.matPorcelain, 0.015); // Living
      b.addFloorRect(0.0, 3.92, 3.59, 6.99, m.matPorcelain, 0.015); // Kitchen
      b.addFloorRect(3.59, 3.92, 4.78, 8.77, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(0.0, 7.1, 3.44, 10.83, m.matOak, 0.016); // Master
      b.addFloorRect(3.7, 9.03, 6.61, 12.36, m.matOak, 0.016); // Mamad
      b.addFloorRect(0.0, 11.0, 3.44, 12.41, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(4.92, 6.01, 6.61, 8.7, m.matBathTile, 0.017); // Bath
      b.addFloorRect(4.92, 4.23, 6.61, 5.91, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(6.91, 4.23, 9.0, 8.21, m.matBathTile, 0.005); // Technical ledge

      // Balcony edges
      b.addRailing(-3.28, 0.0, -3.28, 6.88, 1.05);
      b.addWall(-3.4, -0.16, -0.14, -0.16, 0.3);
      b.addWall(-3.4, 7.0, -0.14, 7.0, 0.22);

      // Exterior walls
      b.addWall(-0.14, -0.31, -0.14, 12.68, 0.28, {
        // West (balcony + master)
        openings: [
          { offset: 0.71, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
          { offset: 5.2, width: 1.2, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Kitchen
          { offset: 8.21, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 10.46, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 11.41, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
        ],
      });
      b.addWall(-0.28, 12.57, 3.49, 12.57, 0.3); // North (master bath)
      b.addWall(-0.28, -0.16, 4.94, -0.16, 0.3); // South
      b.addWall(4.83, -0.31, 4.83, 4.17, 0.22, {
        // East of living: entry
        openings: [{ offset: 3.06, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(4.72, 4.17, 9.27, 4.17, 0.2); // Laundry + ledge South
      b.addWall(6.8, 4.17, 6.8, 8.86, 0.25, {
        // Bath column East
        openings: [
          { offset: 0.2, width: 0.6, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Laundry -> ledge
          { offset: 2.86, width: 0.5, sill: 1.05, height: 1.15, type: 'window' }, // Bath window
        ],
      });
      b.addWall(9.16, 4.07, 9.16, 8.31, 0.2); // Ledge East
      b.addWall(6.8, 8.21, 9.27, 8.21, 0.15); // Ledge North parapet

      // Mamad (0.28)
      b.addWall(3.49, 12.55, 6.87, 12.55, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.12, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(3.49, 8.86, 6.87, 8.86, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.31, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(3.63, 8.72, 3.63, 12.69, 0.28, { isMamad: true });
      b.addWall(6.73, 8.72, 6.73, 12.69, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(-0.14, 10.93, 3.49, 10.93, 0.1, {
        // Master | master bath
        openings: [{ offset: 1.54, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(-0.14, 7.05, 3.59, 7.05, 0.2); // Master | kitchen
      b.addWall(3.55, 6.95, 3.55, 8.86, 0.15, {
        // Master door
        openings: [{ offset: 1.0, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(4.83, 4.17, 4.83, 8.86, 0.15, {
        // Bath column West: doors
        openings: [
          { offset: 0.87, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Laundry
          { offset: 2.71, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: 1 }, // Bath
        ],
      });
      b.addWall(4.83, 5.96, 6.8, 5.96, 0.1);

      // Ceilings
      b.addCeilingRect(-0.28, -0.31, 6.87, 12.69);
      b.addCeilingRect(-3.3, 0.0, -0.29, 6.88); // Covered balcony

      // Kitchen (North counter + West cooktop run), fridge
      b.addBox(1.7, 6.7, 0.02, 3.4, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(1.7, 6.7, 0.9, 3.42, 0.62, 0.04, m.matCounter);
      b.addBox(1.3, 6.71, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(0.3, 5.5, 0.02, 0.6, 1.4, 0.88, m.matWhiteGloss);
      b.addBox(0.3, 5.5, 0.945, 0.5, 0.55, 0.015, m.matDarkScreen);
      b.addBox(3.2, 6.6, 0.02, 0.75, 0.75, 1.9, m.matSteel);

      // Living + dining
      b.addBox(1.4, 3.4, 0.02, 1.4, 0.8, 0.4, m.matFabricGrey);
      b.addBox(2.25, 2.2, 0.02, 0.8, 1.4, 0.4, m.matFabricGrey);
      b.addBox(1.0, 2.1, 0.02, 1.0, 1.4, 0.36, m.matWoodDark);
      b.addBox(1.4, 0.25, 0.02, 2.0, 0.4, 0.45, m.matWoodLight);
      b.addBox(1.4, 0.12, 0.95, 1.4, 0.06, 0.8, m.matDarkScreen);
      b.addBox(4.0, 1.4, 0.73, 0.9, 1.4, 0.05, m.matWoodLight);
      for (const cyp of [1.0, 1.8]) {
        b.addBox(3.4, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(4.5, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(0.7, 9.0, 1.6, 2.0, 'west');
      b.addBox(1.8, 7.4, 0.02, 3.3, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(6.0, 11.4, 0.9, 1.9, 'north');
      b.addBox(5.7, 9.3, 0.02, 1.8, 0.55, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.4, 11.7, Math.PI / 2);
      b.addBox(2.9, 11.7, 0.02, 0.8, 1.3, 0.05, m.matGlass);
      b.addBox(5.7, 6.4, 0.02, 1.6, 0.7, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(6.3, 7.5, -Math.PI / 2);
      b.addBox(5.4, 4.6, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(6.05, 4.6, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(8.0, 6.0, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(-1.8, 4.2, 0.73, 0.9, 1.6, 0.05, m.matWoodLight);
      b.addBox(-2.7, 1.6, 0.02, 0.85, 2.0, 0.42, m.matFabricBeige);
      b.addPlanter(-2.85, 6.4);
      b.addPlanter(-2.85, 0.4);
    },
  },

  // -----------------------------------------------------------------------
  // APARTMENT 19: T-T3B (D buildings) — a different plan with the same type name as the tower T3B:
  // 80.7 m² + 19.4 m² covered South balcony (5.90 × 2.63). Source: D15 floors 2–5 sheet 1:50
  // (north-up). x = 0 at the West inner face, yp = 0 at the South inner face.
  // Kitchen SW + living S (balcony); master W; master bath + Mamad NW; bath, laundry, ledge NE;
  // entry East. D13 = mirror image. T-G3B (ground floor + garden) is the same plan.
  // -----------------------------------------------------------------------,

  'T-T3B-D': {
    title: 'Apartment T-T3B (D13/D15) · 3 Rooms',
    subtitle: '80.7 m² + 19.4 m² covered balcony (5.90 × 2.63)',
    transform: { mirrorX: false, axisW: 6.03, northDeg: 0 },
    balconyDir: 180,
    variants: [
      {
        id: 'D15-2-5',
        label: 'D15 · floors 2–5',
        file: '637-ALL_M215_מכר-637-215-D15-2-3-4-5-T-T3B-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'D15-1',
        label: 'D15 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D15-T-T3B-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'D13-2-4',
        label: 'D13 · floors 2–4',
        file: '637-ALL_M215_מכר-637-215-D13-2-3-4-T-T3B-50-haifa.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'D13-1',
        label: 'D13 · floor 1',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-T3B-50-haifa.pdf',
        transform: { mirrorX: true },
      },
      {
        id: 'G3B-D15',
        label: 'T-G3B · D15 ground (garden)',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D15-T-G3B-50-haifa.pdf',
        transform: {},
      },
      {
        id: 'G3B-D13',
        label: 'T-G3B · D13 ground (garden)',
        file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-G3B-50-haifa.pdf',
        transform: { mirrorX: true },
      },
    ],
    center: { x: 3.0, yp: 5.0 },
    dollhouseCam: [10.0, 17.0, 6.0],
    topdownY: 21,
    fpsStart: [4.6, 1.6, -5.0],
    rooms: [
      {
        id: 'living',
        name: 'Living / Dining',
        dim: '3.75 × 6.40 m',
        x: 4.2,
        yp: 2.2,
        cam: [5.0, 1.6, -5.5],
        look: [3.5, 1.2, -1.0],
        quick: true,
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        dim: '2.10 × 3.75 m',
        x: 1.1,
        yp: 1.8,
        cam: [2.6, 1.6, -2.4],
        look: [0.6, 1.1, -1.8],
        quick: false,
      },
      {
        id: 'balcony',
        name: 'Sun Balcony',
        dim: '5.90 × 2.63 m',
        x: 3.0,
        yp: -1.5,
        cam: [0.6, 1.6, 0.6],
        look: [5.0, 1.0, 2.0],
        quick: true,
      },
      {
        id: 'master',
        name: 'Master Bedroom',
        dim: '3.20 × 3.64 m',
        x: 1.6,
        yp: 5.7,
        cam: [2.6, 1.6, -7.0],
        look: [1.0, 1.0, -5.0],
        quick: true,
      },
      {
        id: 'mbath',
        name: 'Master Bath',
        dim: '1.90 × 1.52 m',
        x: 0.95,
        yp: 8.5,
        cam: [1.6, 1.6, -8.5],
        look: [0.6, 1.0, -8.5],
        quick: false,
      },
      {
        id: 'mamad',
        name: 'Mamad / Bedroom',
        dim: '3.10 × 2.81 m',
        x: 1.7,
        yp: 11.0,
        cam: [2.6, 1.6, -10.2],
        look: [1.0, 1.0, -11.6],
        quick: true,
      },
      {
        id: 'bath',
        name: 'Main Bath',
        dim: '1.55 × 2.62 m',
        x: 5.2,
        yp: 7.8,
        cam: [4.8, 1.6, -8.5],
        look: [5.6, 1.0, -7.5],
        quick: false,
      },
      {
        id: 'service',
        name: 'Laundry',
        dim: '2.05 × 1.30 m',
        x: 4.6,
        yp: 10.1,
        cam: [4.6, 1.6, -9.7],
        look: [4.6, 1.0, -10.5],
        quick: false,
      },
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.0, -2.69, 6.03, -0.27, m.matDeck, 0.0); // Balcony
      b.addFloorRect(0.0, 0.0, 6.03, 3.84, m.matPorcelain, 0.015); // Kitchen + living
      b.addFloorRect(3.32, 3.84, 6.03, 6.44, m.matPorcelain, 0.015); // Dining / entry
      b.addFloorRect(3.32, 6.44, 4.32, 8.18, m.matPorcelain, 0.015); // Corridor
      b.addFloorRect(2.05, 8.18, 4.32, 9.33, m.matPorcelain, 0.015); // Hall
      b.addFloorRect(0.0, 3.89, 3.25, 7.58, m.matOak, 0.016); // Master
      b.addFloorRect(0.12, 9.57, 3.32, 12.47, m.matOak, 0.016); // Mamad
      b.addFloorRect(0.0, 7.68, 1.95, 9.3, m.matBathTile, 0.017); // Master bath
      b.addFloorRect(4.42, 6.62, 6.06, 8.13, m.matBathTile, 0.017); // Bath (lower)
      b.addFloorRect(4.42, 8.13, 6.52, 9.28, m.matBathTile, 0.017); // Bath (upper)
      b.addFloorRect(3.59, 9.42, 5.56, 10.9, m.matBathTile, 0.017); // Laundry
      b.addFloorRect(3.59, 11.1, 5.74, 12.7, m.matBathTile, 0.005); // Technical ledge

      // Balcony edges
      b.addRailing(0.0, -2.67, 6.03, -2.67, 1.05);
      b.addWall(-0.15, -2.8, -0.15, -0.16, 0.22);
      b.addWall(6.15, -2.8, 6.15, -0.16, 0.22);

      // Exterior walls
      b.addWall(-0.25, -0.16, 6.26, -0.16, 0.22, {
        // South (balcony)
        openings: [
          { offset: 1.1, width: 1.2, sill: 1.05, height: 1.15, type: 'window' }, // Kitchen
          { offset: 2.79, width: 3.0, sill: 0.0, height: 2.21, type: 'sliding_door' }, // Living
        ],
      });
      b.addWall(-0.13, -0.27, -0.13, 9.5, 0.22, {
        // West
        openings: [
          { offset: 5.02, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 7.22, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master
          { offset: 8.22, width: 0.6, sill: 1.05, height: 1.15, type: 'window' }, // Master bath
        ],
      });
      b.addWall(3.59, 12.6, 5.96, 12.6, 0.22); // North (ledge)
      b.addWall(6.11, -0.27, 6.11, 8.1, 0.22, {
        // East: entry
        openings: [{ offset: 5.57, width: 1.0, sill: 0.0, height: 2.1, type: 'entry_door', swing: -1 }],
      });
      b.addWall(6.0, 8.1, 6.58, 8.1, 0.15);
      b.addWall(6.58, 8.03, 6.58, 9.42, 0.15);
      b.addWall(5.85, 9.35, 6.69, 9.35, 0.15);
      b.addWall(5.85, 9.35, 5.85, 12.71, 0.2); // East (laundry + ledge)

      // Mamad (0.28)
      b.addWall(-0.2, 12.6, 3.59, 12.6, 0.28, { isMamad: true });
      b.addWall(-0.2, 9.43, 3.59, 9.43, 0.28, {
        isMamad: true,
        openings: [{ offset: 2.38, width: 0.8, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }],
      });
      b.addWall(-0.06, 9.29, -0.06, 12.74, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.41, width: 1.0, sill: 1.1, height: 1.0, type: 'blast_window' }],
      });
      b.addWall(3.45, 9.29, 3.45, 12.74, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(-0.13, 3.84, 3.32, 3.84, 0.12); // Kitchen | master
      b.addWall(3.3, 3.84, 3.3, 8.18, 0.1, {
        // Master door
        openings: [{ offset: 3.02, width: 0.75, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(-0.13, 7.63, 3.3, 7.63, 0.1, {
        // Master | master bath
        openings: [{ offset: 1.12, width: 0.72, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(2.0, 7.63, 2.0, 9.43, 0.1);
      b.addWall(2.0, 8.18, 3.3, 8.18, 0.08);
      b.addWall(4.37, 6.55, 4.37, 9.43, 0.1, {
        // Bath door
        openings: [{ offset: 1.75, width: 0.65, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(4.37, 6.55, 6.11, 6.55, 0.12);
      b.addWall(3.45, 9.35, 5.85, 9.35, 0.1, {
        // Laundry door
        openings: [{ offset: 1.38, width: 0.7, sill: 0.0, height: 2.1, type: 'door', swing: -1 }],
      });
      b.addWall(3.45, 11.0, 5.85, 11.0, 0.15, {
        // Laundry | ledge
        openings: [{ offset: 0.8, width: 0.8, sill: 0.0, height: 2.1, type: 'door', swing: 1 }],
      });
      b.addWall(2.18, 0.0, 2.18, 1.98, 0.06); // Kitchen screen

      // Ceilings
      b.addCeilingRect(-0.24, -0.27, 6.22, 12.71);
      b.addCeilingRect(0.0, -2.69, 6.03, -0.27); // Covered balcony

      // Kitchen (West run + South sink run)
      b.addBox(0.3, 1.8, 0.02, 0.6, 3.4, 0.88, m.matWhiteGloss);
      b.addBox(0.3, 1.8, 0.9, 0.62, 3.42, 0.04, m.matCounter);
      b.addBox(0.31, 1.0, 0.945, 0.5, 0.55, 0.015, m.matDarkScreen);
      b.addBox(1.4, 0.3, 0.02, 1.6, 0.6, 0.88, m.matWhiteGloss);
      b.addBox(1.4, 0.3, 0.9, 1.62, 0.62, 0.04, m.matCounter);
      b.addBox(1.4, 0.31, 0.93, 0.5, 0.45, 0.03, m.matSteel);
      b.addBox(0.45, 3.4, 0.02, 0.8, 0.7, 1.9, m.matSteel); // Fridge

      // Living + dining
      b.addBox(4.4, 2.4, 0.02, 1.4, 0.7, 0.4, m.matFabricGrey);
      b.addBox(5.6, 1.3, 0.02, 0.75, 1.4, 0.4, m.matFabricGrey);
      b.addBox(4.4, 1.3, 0.02, 1.0, 0.7, 0.36, m.matWoodDark);
      b.addBox(5.2, 4.1, 0.73, 1.2, 0.9, 0.05, m.matWoodLight);
      for (const cx of [4.8, 5.6]) {
        b.addBox(cx, 3.5, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 4.7, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(1.0, 5.9, 1.6, 2.0, 'west');
      b.addBox(1.8, 4.15, 0.02, 3.2, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(0.7, 11.3, 0.9, 1.9, 'north');
      b.addBox(1.6, 9.85, 0.02, 2.4, 0.55, 2.1, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.4, 8.3, Math.PI / 2);
      b.addBox(1.3, 9.0, 0.02, 0.9, 0.6, 0.05, m.matGlass);
      b.addBox(4.75, 7.4, 0.02, 0.7, 1.6, 0.52, m.matWhiteGloss); // Tub
      b.addToilet(5.7, 6.95, Math.PI);
      b.addBox(4.0, 10.1, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(4.0, 10.75, 0.02, 0.6, 0.6, 0.85, m.matWhiteGloss);
      b.addBox(4.1, 12.0, 0.3, 0.55, 0.55, 1.0, m.matSteel); // Water heater

      // Balcony
      b.addBox(1.4, -1.5, 0.73, 1.4, 0.8, 0.05, m.matWoodLight);
      b.addBox(4.4, -1.4, 0.02, 1.8, 0.8, 0.42, m.matFabricBeige);
      b.addPlanter(0.4, -2.3);
      b.addPlanter(5.6, -2.3);
    },
  },
};
