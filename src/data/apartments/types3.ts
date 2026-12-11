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
      { id: '2B-0',    label: '2B · ground floor', file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F0-H-50-1.pdf', transform: {} },
      { id: '2B-1',    label: '2B · floor 1',      file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F1-H-50.pdf',   transform: {} },
      { id: '2B-2-4',  label: '2B · floors 2–4',   file: '637-ALL_M211_מכר-637-211-2B-T-T3H-2-4-50.pdf',      transform: {} },
      { id: '2B-5',    label: '2B · floor 5',      file: '637-ALL_M211_מכר-637-211-2B-T-T3H5-50.pdf',         transform: {} },
      { id: '4B-1',    label: '4B · floor 1',      file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F1-H-50.pdf',   transform: { northDeg: 90 } },
      { id: '4B-2-3',  label: '4B · floors 2–3',   file: '637-ALL_M211_מכר-637-211-4B-T-T3H-2-3-50.pdf',      transform: { northDeg: 90 } },
      { id: '4B-4-5',  label: '4B · floors 4–5',   file: '637-ALL_M211_מכר-637-211-4B-T-T3H-4-5-50.pdf',      transform: { northDeg: 90 } },
      { id: '5B-1',    label: '5B · floor 1',      file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F1-H-50.pdf',   transform: { northDeg: 180 } },
      { id: '5B-2-4',  label: '5B · floors 2–4',   file: '637-ALL_M211_מכר-637-211-5B-T-T3H-2-4-50.pdf',      transform: { northDeg: 180 } },
      { id: '5B-5',    label: '5B · floor 5',      file: '637-ALL_M211_מכר-637-211-5B-T-T3H-5-50.pdf',        transform: { northDeg: 180 } },
      { id: '6B-1',    label: '6B · floor 1',      file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F1-H-50.pdf',   transform: { mirrorX: true, northDeg: 90 } },
      { id: '6B-2-4',  label: '6B · floors 2–4',   file: '637-ALL_M211_מכר-637-211-6B-T-T3H-2-4-50.pdf',      transform: { mirrorX: true, northDeg: 90 } },
      { id: '6B-5',    label: '6B · floor 5',      file: '637-ALL_M211_מכר-637-211-6B-T-T3H-5-50.pdf',        transform: { mirrorX: true, northDeg: 90 } },
      { id: '8B-1',    label: '8B · floor 1',      file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F1-T-T3H-50.pdf',  transform: { mirrorX: true } },
      { id: '8B-2-5',  label: '8B · floors 2–5',   file: '637-ALL_M214_מכר-637-214-8B-T-T3H-2-5-50.pdf',      transform: { mirrorX: true } },
      { id: '8B-5',    label: '8B · floor 5',      file: '637-ALL_M214_מכר-637-214-8B-T-T3H-5-50.pdf',        transform: { mirrorX: true } },
      { id: '9B-1',    label: '9B · floor 1',      file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F1-T-T3H-50.pdf',  transform: { northDeg: 90 } },
      { id: '9B-2-3',  label: '9B · floors 2–3',   file: '637-ALL_M214_מכר-637-214-9B-T-T3H-2-3-50.pdf',      transform: { northDeg: 90 } },
      { id: '9B-4-5',  label: '9B · floors 4–5',   file: '637-ALL_M214_מכר-637-214-9B-T-T3H-4-5-50.pdf',      transform: { northDeg: 90 } },
      { id: '10B-0',   label: '10B · ground floor', file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F00-T-T3H-50.pdf', transform: {} },
      { id: '10B-1',   label: '10B · floor 1',     file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F1-T-T3H-50.pdf',  transform: {} },
      { id: '10B-2-4', label: '10B · floors 2–4',  file: '637-ALL_M214_מכר-637-214-10B-T-T3H-2-4-50.pdf',     transform: {} },
      { id: '10B-5',   label: '10B · floor 5',     file: '637-ALL_M214_מכר-637-214-10B-T-T3H-5-50.pdf',       transform: {} },
      { id: '12B-0',   label: '12B · ground floor', file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F00-T-T3H-50.pdf', transform: { mirrorX: true, northDeg: 180 } },
      { id: '12B-1',   label: '12B · floor 1',     file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F1-T-T3H-50.pdf',  transform: { mirrorX: true, northDeg: 180 } },
      { id: '12B-2-3', label: '12B · floors 2–3',  file: '637-ALL_M214_מכר-637-214-12B-T-T3H-2-3-50.pdf',     transform: { mirrorX: true, northDeg: 180 } },
      { id: '12B-4-5', label: '12B · floors 4–5',  file: '637-ALL_M214_מכר-637-214-12B-T-T3H-4-5-50.pdf',     transform: { mirrorX: true, northDeg: 180 } },
      // T-G3H: the same plan on the ground / lower-ground floor with a private garden.
      { id: 'G3H-2B',  label: 'T-G3H · 2B lower ground (garden)',          file: '637-ALL_M211_מכר-BS-2-F01-637-211-2B-F00-H-50.pdf',        transform: {} },
      { id: 'G3H-4B',  label: 'T-G3H · 4B ground (garden)',                file: '637-ALL_M211_מכר-BS-2-F01-637-211-4B-F0-H-50.pdf',         transform: { northDeg: 90 } },
      { id: 'G3H-5B',  label: 'T-G3H · 5B ground (garden)',                file: '637-ALL_M211_מכר-BS-2-F01-637-211-5B-F0-H-50.pdf',         transform: { northDeg: 180 } },
      { id: 'G3H-6B',  label: 'T-G3H · 6B ground (garden)',                file: '637-ALL_M211_מכר-BS-2-F01-637-211-6B-F0-H-50.pdf',         transform: { mirrorX: true, northDeg: 90 } },
      { id: 'G3H-10B', label: 'T-G3H · 10B lower ground (garden 90.4 m²)', file: '637-ALL_M214_מכר-BS-2-F01-637-214-10B-F0T-T-G3H-50.pdf',   transform: {} },
      { id: 'G3H-8B',  label: 'T-G3H · 8B ground (garden 44.5 m²)',        file: '637-ALL_M214_מכר-BS-2-F01-637-214-8B-F00-T-G3H-50.pdf',    transform: { mirrorX: true } },
      { id: 'G3H-9B',  label: 'T-G3H · 9B ground (garden)',                file: '637-ALL_M214_מכר-BS-2-F01-637-214-9B-F00-T-G3H-50.pdf',    transform: { northDeg: 90 } },
      { id: 'G3H-12B', label: 'T-G3H · 12B lower ground (garden 148.4 m²)', file: '637-ALL_M214_מכר-BS-2-F01-637-214-12B-F0T-T-G3H-50.pdf',  transform: { mirrorX: true, northDeg: 180 } }
    ],
    center: { x: 4.7, yp: 5.6 },
    dollhouseCam: [13.0, 12.5, 3.0],
    topdownY: 18,
    fpsStart: [2.2, 1.60, -4.2],
    rooms: [
      { id: 'living',   name: 'Living & Dining (3)',  dim: '4.00 × 7.70 m',  x: 2.20, yp: 5.00,  cam: [2.2, 1.6, -8.6],  look: [2.2, 1.2, -4.0],  quick: true },
      { id: 'kitchen',  name: 'Kitchen',              dim: '3.20 × 2.65 m',  x: 1.80, yp: 10.00, cam: [2.6, 1.6, -7.8],  look: [1.6, 1.1, -10.8], quick: true },
      { id: 'balcony',  name: 'Covered Sun Balcony',  dim: '4.17 × 3.17 m',  x: 2.10, yp: 1.60,  cam: [2.2, 1.6, -4.6],  look: [2.2, 1.0, -0.5],  quick: true },
      { id: 'master',   name: 'Master Bed (1)',       dim: '3.25 × 3.35 m',  x: 6.00, yp: 4.40,  cam: [4.9, 1.6, -6.5],  look: [6.4, 1.0, -3.6],  quick: true },
      { id: 'mbath',    name: 'Master Bath',          dim: '1.50 × 3.30 m',  x: 8.45, yp: 4.00,  cam: [8.45, 1.6, -5.6], look: [8.45, 1.0, -3.0], quick: false },
      { id: 'mamad',    name: 'Mamad / Bedroom (2)',  dim: '3.35 × 2.77 m',  x: 7.30, yp: 7.70,  cam: [6.0, 1.6, -7.8],  look: [8.5, 1.0, -7.2],  quick: true },
      { id: 'mainbath', name: 'Main Bath',            dim: '2.30 × 1.65 m',  x: 4.75, yp: 10.20, cam: [4.8, 1.6, -9.6],  look: [4.6, 1.0, -10.8], quick: true },
      { id: 'service',  name: 'Laundry',              dim: '1.43 × 1.65 m',  x: 6.75, yp: 10.20, cam: [6.75, 1.6, -9.7], look: [6.75, 1.0, -10.9], quick: false },
      { id: 'ledge',    name: 'Service Ledge',        dim: '≈1.65 × 1.70 m', x: 8.45, yp: 10.25, cam: [8.0, 1.6, -9.7],  look: [8.8, 1.0, -10.8], quick: false }
    ],
    build(b, m) {
      // Floors (non-overlapping rects)
      b.addFloorRect(0.00, 0.00, 4.22, 3.21, m.matDeck, 0.0);          // Sun balcony
      b.addFloorRect(0.22, 3.43, 4.22, 9.30, m.matPorcelain, 0.015);   // Living + dining
      b.addFloorRect(0.22, 9.30, 3.42, 11.09, m.matPorcelain, 0.015);  // Kitchen
      b.addFloorRect(4.22, 6.96, 5.37, 9.30, m.matPorcelain, 0.015);   // Hall to Mamad / baths
      b.addFloorRect(4.42, 2.74, 7.62, 6.07, m.matOak, 0.016);         // Master
      b.addFloorRect(4.42, 6.07, 5.37, 6.86, m.matOak, 0.016);         // Master entry nook
      b.addFloorRect(5.65, 6.35, 9.00, 9.12, m.matOak, 0.016);         // Mamad
      b.addFloorRect(7.72, 2.74, 9.22, 6.07, m.matBathTile, 0.017);    // Ensuite
      b.addFloorRect(3.62, 9.40, 5.93, 11.09, m.matBathTile, 0.017);   // Main bath
      b.addFloorRect(6.03, 9.40, 7.52, 11.09, m.matBathTile, 0.017);   // Laundry
      b.addFloorRect(7.62, 9.40, 9.30, 11.09, m.matBathTile, 0.005);   // Service ledge (lowered)

      // Balcony: railing South, solid party wall West, pier East
      b.addRailing(0.04, 0.04, 4.22, 0.04, 1.05);
      b.addWall(0.11, 0.00, 0.11, 3.32, 0.22);
      b.addWall(4.32, 0.00, 4.32, 2.63, 0.20);

      // Exterior walls (0.22)
      b.addWall(0.00, 3.32, 4.22, 3.32, 0.22, {                       // Living South -> balcony
        openings: [{ offset: 0.76, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' }]
      });
      b.addWall(0.11, 3.32, 0.11, 11.31, 0.22, {                      // West (stair side)
        openings: [{ offset: 3.13, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });
      b.addWall(0.00, 11.20, 9.44, 11.20, 0.22, {                     // North
        openings: [
          { offset: 2.05, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },  // Kitchen
          { offset: 5.28, width: 0.60, sill: 1.05, height: 1.15, type: 'window' }   // Main bath
        ]
      });
      b.addWall(4.32, 2.63, 9.44, 2.63, 0.22, {                       // South of master + ensuite
        openings: [
          { offset: 1.10, width: 1.40, sill: 1.05, height: 1.15, type: 'window' },  // Master
          { offset: 3.70, width: 0.60, sill: 1.05, height: 1.15, type: 'window' }   // Ensuite
        ]
      });
      b.addWall(9.33, 2.63, 9.33, 6.21, 0.22);                        // East of ensuite
      b.addLouverWall(9.33, 9.40, 9.33, 11.09);                       // Laundry screen (מסתור כביסה)

      // Mamad / Bedroom 2 (0.28)
      b.addWall(9.14, 6.07, 9.14, 9.40, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.20, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(5.37, 6.21, 9.28, 6.21, 0.28, { isMamad: true });
      b.addWall(5.37, 9.26, 9.28, 9.26, 0.28, { isMamad: true });
      b.addWall(5.51, 6.07, 5.51, 9.40, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.45, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }]
      });

      // Interior partitions
      b.addWall(4.32, 3.32, 4.32, 6.91, 0.20);                        // Living | master (structural)
      b.addWall(4.22, 6.91, 5.37, 6.91, 0.10, {                       // Master entry door
        openings: [{ offset: 0.20, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(7.67, 2.74, 7.67, 6.07, 0.10, {                       // Master | ensuite
        openings: [{ offset: 1.51, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(3.52, 9.30, 3.52, 11.09, 0.20);                       // Kitchen | main bath
      b.addWall(3.62, 9.35, 5.37, 9.35, 0.10, {                       // Main bath door from hall
        openings: [{ offset: 0.77, width: 0.72, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(5.98, 9.40, 5.98, 11.09, 0.10, {                      // Main bath | laundry
        openings: [{ offset: 0.55, width: 0.72, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(7.57, 9.40, 7.57, 11.09, 0.10, {                      // Laundry | service ledge
        openings: [{ offset: 0.25, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(0.22, 8.33, 1.11, 8.33, 0.20);                        // Shaft stub by the fridge

      // Ceiling (balcony is covered)
      b.addCeilingRect(0.00, 2.63, 9.44, 11.31);
      b.addCeilingRect(0.00, 0.00, 4.32, 2.63);

      // Furniture — Living (TV on West wall, sofa facing West)
      b.addBox(2.40, 4.80, 0.018, 2.40, 2.80, 0.012, m.matFabricBeige);
      b.addBox(3.55, 4.80, 0.02, 0.90, 2.20, 0.40, m.matFabricGrey);
      b.addBox(3.95, 4.80, 0.40, 0.20, 2.20, 0.42, m.matFabricGrey);
      b.addBox(2.30, 6.05, 0.02, 1.60, 0.85, 0.40, m.matFabricGrey);
      b.addBox(2.35, 4.80, 0.02, 0.75, 1.05, 0.36, m.matWoodDark);
      b.addBox(0.45, 4.80, 0.02, 0.42, 1.80, 0.45, m.matWoodLight);
      b.addBox(0.28, 4.80, 0.95, 0.06, 1.45, 0.82, m.matDarkScreen);

      // Dining (N–S table under the kitchen)
      b.addBox(3.00, 8.55, 0.73, 0.80, 1.40, 0.05, m.matWoodLight);
      for (const cyp of [8.20, 8.90]) {
        b.addBox(2.40, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(3.60, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Kitchen (L: North run + short West run, fridge by the shaft)
      b.addBox(1.82, 10.79, 0.02, 3.20, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(1.82, 10.79, 0.90, 3.22, 0.62, 0.04, m.matCounter);
      b.addBox(1.30, 10.80, 0.93, 0.60, 0.45, 0.03, m.matSteel);       // Sink
      b.addBox(2.70, 10.80, 0.945, 0.60, 0.50, 0.015, m.matDarkScreen); // Cooktop
      b.addBox(0.52, 9.85, 0.02, 0.60, 1.29, 0.88, m.matWhiteGloss);
      b.addBox(0.52, 9.85, 0.90, 0.62, 1.29, 0.04, m.matCounter);
      b.addBox(0.57, 8.82, 0.02, 0.70, 0.75, 1.95, m.matSteel);        // Fridge

      // Master (bed head North against the wardrobe wall)
      b.addBed(6.10, 4.45, 1.60, 2.00, 'north');
      b.addBox(5.05, 5.20, 0.02, 0.45, 0.40, 0.48, m.matWoodLight);
      b.addBox(7.15, 5.20, 0.02, 0.45, 0.40, 0.48, m.matWoodLight);
      b.addBox(6.59, 5.78, 0.02, 2.05, 0.58, 2.30, m.matWhiteGloss);   // Wardrobe

      // Ensuite (shower North, vanity East, WC South)
      b.addBox(8.47, 5.65, 0.02, 1.40, 0.80, 0.05, m.matWhiteGloss);
      b.addVanity(8.97, 4.55, 0.75, 0.45, -Math.PI / 2);
      b.addToilet(8.25, 3.05, Math.PI);

      // Mamad (single bed head East, wardrobe North, desk NE)
      b.addBed(8.00, 6.80, 0.90, 2.00, 'east');
      b.addBox(6.65, 8.82, 0.02, 2.00, 0.58, 2.25, m.matWhiteGloss);
      b.addDesk(8.45, 8.80, 0.90, 0.55, 0);

      // Main bath (tub West, vanity + WC North), laundry, service ledge
      b.addBox(3.97, 10.25, 0.02, 0.70, 1.65, 0.52, m.matWhiteGloss);
      b.addVanity(4.75, 10.85, 0.70, 0.45, 0);
      b.addToilet(5.45, 10.80, 0);
      b.addBox(6.45, 10.75, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(7.10, 10.75, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(8.10, 10.75, 0.30, 0.50, 0.50, 1.00, m.matSteel);       // Water heater
      b.addBox(8.90, 9.75, 0.05, 0.40, 0.80, 0.70, m.matSteel);        // AC condenser

      // Balcony lounge
      b.addBox(2.10, 1.40, 0.02, 2.00, 0.85, 0.42, m.matFabricBeige);
      b.addBox(2.10, 2.30, 0.02, 1.00, 0.60, 0.36, m.matWoodDark);
      b.addPlanter(0.55, 0.50);
      b.addPlanter(3.75, 0.50);
    }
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
      { id: 'A1-2-4',  label: 'A1 · floors 2–4',  file: '637-ALL_M211_מכר-637-211-A1-T-T3B-2-4-50.pdf',  transform: {} },
      { id: 'A1-5-7',  label: 'A1 · floors 5–7',  file: '637-ALL_M211_מכר-637-211-A1-T-T3B-5-7-50.pdf',  transform: {} },
      { id: 'A1-8-16', label: 'A1 · floors 8–16', file: '637-ALL_M211_מכר-637-211-A1-T-T3B-8-16-50.pdf', transform: {} },
      { id: 'A7-2-4',  label: 'A7 · floors 2–4',  file: '637-ALL_M214_מכר-637-214-A7-T-T3B-2-4-50.pdf',  transform: {} },
      { id: 'A7-5-7',  label: 'A7 · floors 5–7',  file: '637-ALL_M214_מכר-637-214-A7-T-T3B-5-7-50.pdf',  transform: {} },
      { id: 'A7-8-15', label: 'A7 · floors 8–15', file: '637-ALL_M214_מכר-637-214-A7-T-T3B-8-15-50.pdf', transform: {} },
      { id: 'P3B-A1',  label: 'T-P3B · A1 floor 17 (terrace)', file: '637-ALL_M211_מכר-637-211-A1-T-P3B-50.pdf', transform: {} },
      { id: 'P3B-A7',  label: 'T-P3B · A7 top floor (terrace)', file: '637-ALL_M214_מכר-637-214-A7-T-P3B-50.pdf', transform: {} }
    ],
    center: { x: 3.6, yp: 6.6 },
    dollhouseCam: [12.0, 17.0, 4.0],
    topdownY: 21,
    fpsStart: [3.0, 1.60, -3.2],
    rooms: [
      { id: 'living',  name: 'Living / Kitchen', dim: '6.61 × 5.12 m', x: 3.40, yp: 3.20,  cam: [1.0, 1.6, -4.5],  look: [6.0, 1.2, -2.5],  quick: true },
      { id: 'balcony', name: 'Sun Balcony',      dim: '2.47 × 5.18 m', x: 8.30, yp: 2.80,  cam: [7.4, 1.6, -0.6],  look: [8.6, 1.0, -5.0],  quick: true },
      { id: 'mamad',   name: 'Mamad / Bedroom',  dim: '3.22 × 2.85 m', x: 4.90, yp: 6.90,  cam: [3.8, 1.6, -7.0],  look: [5.8, 1.0, -6.6],  quick: true },
      { id: 'master',  name: 'Master Bedroom',   dim: '3.15 × 3.08 m', x: 3.30, yp: 11.60, cam: [2.4, 1.6, -10.5], look: [4.0, 1.0, -12.4], quick: true },
      { id: 'mbath',   name: 'Master Bath',      dim: '1.75 × 1.63 m', x: 0.90, yp: 10.20, cam: [1.4, 1.6, -10.2], look: [0.4, 1.0, -10.2], quick: false },
      { id: 'bath',    name: 'Main Bath',        dim: '1.75 × 2.20 m', x: 0.90, yp: 6.20,  cam: [1.4, 1.6, -6.0],  look: [0.4, 1.0, -6.4],  quick: false },
      { id: 'service', name: 'Laundry',          dim: '1.90 × 1.30 m', x: 4.10, yp: 9.20,  cam: [3.5, 1.6, -9.2],  look: [4.6, 1.0, -9.2],  quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(6.89, 0.11, 9.70, 5.45, m.matDeck, 0.0);            // Balcony
      b.addFloorRect(0.00, 2.24, 6.62, 5.37, m.matPorcelain, 0.015);     // Living / dining
      b.addFloorRect(1.72, 0.00, 6.62, 2.24, m.matPorcelain, 0.015);     // Kitchen
      b.addFloorRect(1.85, 5.37, 3.00, 9.95, m.matPorcelain, 0.015);     // Corridor
      b.addFloorRect(3.24, 5.47, 6.51, 8.30, m.matOak, 0.016);           // Mamad
      b.addFloorRect(1.31, 10.04, 5.09, 13.16, m.matOak, 0.016);         // Master
      b.addFloorRect(0.00, 9.42, 1.75, 11.07, m.matBathTile, 0.017);     // Master bath
      b.addFloorRect(0.00, 5.28, 1.75, 6.85, m.matBathTile, 0.017);      // Main bath
      b.addFloorRect(0.84, 6.85, 1.75, 7.48, m.matBathTile, 0.017);
      b.addFloorRect(3.11, 8.64, 5.09, 9.95, m.matBathTile, 0.017);      // Laundry
      b.addFloorRect(5.35, 8.67, 6.89, 11.04, m.matBathTile, 0.005);     // Technical ledge

      // Balcony edges
      b.addRailing(9.70, 0.11, 9.70, 5.45, 1.05);
      b.addWall(6.89, -0.16, 9.85, -0.16, 0.22);
      b.addWall(6.89, 5.55, 9.85, 5.55, 0.22);

      // Exterior walls
      b.addWall(1.61, -0.16, 6.89, -0.16, 0.22);                       // South (kitchen)
      b.addWall(1.72, -0.16, 1.72, 2.35, 0.22);                        // Kitchen notch
      b.addWall(-0.22, 2.24, 1.83, 2.24, 0.22);
      b.addWall(-0.11, 2.13, -0.11, 5.30, 0.22, {                      // West: entry
        openings: [{ offset: 1.92, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: 1 }]
      });
      b.addWall(6.70, -0.16, 6.70, 5.40, 0.22, {                       // East glass (balcony)
        openings: [
          { offset: 0.31, width: 1.00, sill: 1.05, height: 1.15, type: 'window' },       // Kitchen
          { offset: 1.76, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' }   // Living
        ]
      });
      b.addWall(-0.15, 5.20, -0.15, 6.85, 0.22);                       // West (bath)
      b.addWall(-0.26, 6.85, 0.79, 6.85, 0.22);
      b.addWall(0.79, 6.85, 0.79, 7.55, 0.22);
      b.addWall(0.68, 7.55, 1.80, 7.55, 0.22);
      b.addWall(1.70, 7.55, 1.70, 9.37, 0.22);                         // West (corridor)
      b.addWall(-0.26, 9.37, 1.80, 9.37, 0.22);
      b.addWall(-0.15, 9.37, -0.15, 11.18, 0.22);                      // West (master bath)
      b.addWall(-0.26, 11.18, 1.31, 11.18, 0.22);
      b.addWall(1.20, 11.07, 1.20, 13.42, 0.22);                       // West (master wardrobe)
      b.addWall(1.09, 13.31, 5.33, 13.31, 0.22);                       // North
      b.addWall(5.22, 9.99, 5.22, 13.42, 0.22, {                       // East (master)
        openings: [{ offset: 1.38, width: 1.40, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(5.22, 11.10, 7.04, 11.10, 0.15);                       // Ledge North
      b.addWall(6.93, 8.45, 6.93, 11.10, 0.15);                        // Ledge East

      // Mamad (0.28)
      b.addWall(3.00, 5.33, 6.84, 5.33, 0.28, { isMamad: true });
      b.addWall(3.00, 8.45, 6.84, 8.45, 0.28, { isMamad: true });
      b.addWall(3.14, 5.19, 3.14, 8.59, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.56, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }]
      });
      b.addWall(6.70, 5.19, 6.70, 8.59, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.31, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });

      // Interior partitions
      b.addWall(-0.15, 5.23, 1.80, 5.23, 0.10);                        // Bath | living
      b.addWall(1.80, 5.23, 1.80, 7.55, 0.10, {                        // Bath door
        openings: [{ offset: 0.70, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(1.80, 9.37, 1.80, 11.18, 0.10, {                       // Master bath door
        openings: [{ offset: 0.90, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(1.20, 9.99, 5.22, 9.99, 0.10, {                        // Master South: door
        openings: [{ offset: 0.85, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(3.07, 8.45, 3.07, 9.99, 0.10, {                        // Laundry door
        openings: [{ offset: 0.30, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(5.22, 8.45, 5.22, 9.99, 0.10, {                        // Laundry | ledge
        openings: [{ offset: 0.30, width: 0.60, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });

      // Ceilings
      b.addCeilingRect(-0.26, -0.16, 6.84, 9.99);
      b.addCeilingRect(-0.26, 9.37, 5.33, 13.42);
      b.addCeilingRect(6.89, 0.11, 9.70, 5.45);                        // Covered balcony

      // Kitchen (South run + West tall units)
      b.addBox(3.60, 0.30, 0.02, 3.40, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(3.60, 0.30, 0.90, 3.42, 0.62, 0.04, m.matCounter);
      b.addBox(2.70, 0.31, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(4.20, 0.31, 0.945, 0.55, 0.50, 0.015, m.matDarkScreen);
      b.addBox(2.10, 1.70, 0.02, 0.75, 0.75, 1.90, m.matSteel);          // Fridge

      // Dining + living
      b.addBox(1.00, 3.30, 0.73, 1.00, 1.00, 0.05, m.matWoodLight);       // Round-ish dining
      for (const [cx, cyp] of [[0.45, 3.30], [1.55, 3.30], [1.00, 2.75], [1.00, 3.85]]) {
        b.addBox(cx, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(3.20, 3.30, 0.02, 0.80, 1.80, 0.40, m.matFabricGrey);
      b.addBox(4.40, 2.00, 0.02, 1.80, 0.80, 0.40, m.matFabricGrey);
      b.addBox(4.40, 3.30, 0.02, 1.00, 0.70, 0.36, m.matWoodDark);
      b.addBox(4.40, 5.10, 0.02, 2.20, 0.40, 0.45, m.matWoodLight);
      b.addBox(4.40, 5.22, 0.95, 1.40, 0.06, 0.80, m.matDarkScreen);

      // Bedrooms
      b.addBed(3.30, 12.10, 1.60, 2.00, 'north');
      b.addBox(1.60, 11.60, 0.02, 0.55, 2.60, 2.25, m.matWhiteGloss);
      b.addBed(5.70, 6.30, 0.90, 1.90, 'east');
      b.addBox(4.40, 8.00, 0.02, 2.40, 0.55, 2.10, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.40, 10.70, Math.PI / 2);
      b.addBox(0.60, 9.85, 0.02, 0.90, 0.80, 0.05, m.matGlass);
      b.addBox(0.85, 5.60, 0.02, 1.65, 0.70, 0.52, m.matWhiteGloss);    // Tub
      b.addToilet(1.25, 7.15, 0);
      b.addBox(3.60, 9.50, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(4.25, 9.50, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(6.40, 10.30, 0.30, 0.55, 0.55, 1.00, m.matSteel);        // Water heater

      // Balcony
      b.addBox(8.30, 3.00, 0.73, 0.80, 1.40, 0.05, m.matWoodLight);
      b.addBox(9.20, 1.20, 0.02, 0.80, 1.60, 0.42, m.matFabricBeige);
      b.addPlanter(9.30, 5.10);
      b.addPlanter(9.30, 0.50);
    }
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
      { id: 'A1-1',   label: 'A1 · floor 1',    file: '637-ALL_M211_מכר-BS-2-F01-637-211-A1-F1-C-50.pdf',     transform: {} },
      { id: 'A1-2-4', label: 'A1 · floors 2–4', file: '637-ALL_M211_מכר-637-211-A1-T-T3C-2-4-50.pdf',         transform: {} },
      { id: 'A7-1',   label: 'A7 · floor 1',    file: '637-ALL_M214_מכר-BS-2-F01-637-214-A7-F1-T-T3C-50.pdf', transform: {} },
      { id: 'A7-2-4', label: 'A7 · floors 2–4', file: '637-ALL_M214_מכר-637-214-A7-T-T3C-2-4-50.pdf',         transform: {} }
    ],
    center: { x: 2.4, yp: 6.2 },
    dollhouseCam: [10.0, 17.0, 5.0],
    topdownY: 20,
    fpsStart: [3.8, 1.60, -2.0],
    rooms: [
      { id: 'living',  name: 'Living / Dining', dim: '4.69 × 4.35 m', x: 2.00, yp: 2.00,  cam: [4.0, 1.6, -1.0],  look: [0.5, 1.2, -3.0],  quick: true },
      { id: 'kitchen', name: 'Kitchen',         dim: '3.35 × 2.50 m', x: 1.60, yp: 5.60,  cam: [3.0, 1.6, -4.4],  look: [1.0, 1.1, -6.2],  quick: false },
      { id: 'balcony', name: 'Sun Balcony',     dim: '2.90 × 6.75 m', x: -1.80, yp: 3.40, cam: [-1.8, 1.6, -0.6], look: [-1.8, 1.0, -6.5], quick: true },
      { id: 'master',  name: 'Master Bedroom',  dim: '3.36 × 3.65 m', x: 1.70, yp: 8.90,  cam: [2.8, 1.6, -7.8],  look: [1.0, 1.0, -9.8],  quick: true },
      { id: 'mbath',   name: 'Master Bath',     dim: '3.36 × 1.45 m', x: 1.70, yp: 11.70, cam: [1.7, 1.6, -11.2], look: [1.7, 1.0, -12.2], quick: false },
      { id: 'mamad',   name: 'Mamad / Bedroom', dim: '2.82 × 3.23 m', x: 5.10, yp: 10.70, cam: [4.4, 1.6, -9.5],  look: [5.6, 1.0, -11.8], quick: true },
      { id: 'bath',    name: 'Main Bath',       dim: '1.70 × 2.65 m', x: 5.70, yp: 7.30,  cam: [5.2, 1.6, -7.3],  look: [6.3, 1.0, -7.3],  quick: false },
      { id: 'service', name: 'Laundry',         dim: '1.70 × 1.67 m', x: 5.70, yp: 5.00,  cam: [5.2, 1.6, -5.0],  look: [6.3, 1.0, -5.0],  quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(-3.30, 0.00, -0.29, 6.88, m.matDeck, 0.0);          // Balcony
      b.addFloorRect(0.00, 0.00, 4.74, 3.92, m.matPorcelain, 0.015);     // Living
      b.addFloorRect(0.00, 3.92, 3.59, 6.99, m.matPorcelain, 0.015);     // Kitchen
      b.addFloorRect(3.59, 3.92, 4.78, 8.77, m.matPorcelain, 0.015);     // Corridor
      b.addFloorRect(0.00, 7.10, 3.44, 10.83, m.matOak, 0.016);          // Master
      b.addFloorRect(3.70, 9.03, 6.61, 12.36, m.matOak, 0.016);          // Mamad
      b.addFloorRect(0.00, 11.00, 3.44, 12.41, m.matBathTile, 0.017);    // Master bath
      b.addFloorRect(4.92, 6.01, 6.61, 8.70, m.matBathTile, 0.017);      // Bath
      b.addFloorRect(4.92, 4.23, 6.61, 5.91, m.matBathTile, 0.017);      // Laundry
      b.addFloorRect(6.91, 4.23, 9.00, 8.21, m.matBathTile, 0.005);      // Technical ledge

      // Balcony edges
      b.addRailing(-3.28, 0.00, -3.28, 6.88, 1.05);
      b.addWall(-3.40, -0.16, -0.14, -0.16, 0.30);
      b.addWall(-3.40, 7.00, -0.14, 7.00, 0.22);

      // Exterior walls
      b.addWall(-0.14, -0.31, -0.14, 12.68, 0.28, {                    // West (balcony + master)
        openings: [
          { offset: 0.71, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Living
          { offset: 5.20, width: 1.20, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Kitchen
          { offset: 8.21, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },       // Master
          { offset: 10.46, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },      // Master
          { offset: 11.41, width: 0.60, sill: 1.05, height: 1.15, type: 'window' }       // Master bath
        ]
      });
      b.addWall(-0.28, 12.57, 3.49, 12.57, 0.30);                      // North (master bath)
      b.addWall(-0.28, -0.16, 4.94, -0.16, 0.30);                      // South
      b.addWall(4.83, -0.31, 4.83, 4.17, 0.22, {                       // East of living: entry
        openings: [{ offset: 3.06, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });
      b.addWall(4.72, 4.17, 9.27, 4.17, 0.20);                         // Laundry + ledge South
      b.addWall(6.80, 4.17, 6.80, 8.86, 0.25, {                        // Bath column East
        openings: [
          { offset: 0.20, width: 0.60, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Laundry -> ledge
          { offset: 2.86, width: 0.50, sill: 1.05, height: 1.15, type: 'window' }         // Bath window
        ]
      });
      b.addWall(9.16, 4.07, 9.16, 8.31, 0.20);                         // Ledge East
      b.addWall(6.80, 8.21, 9.27, 8.21, 0.15);                         // Ledge North parapet

      // Mamad (0.28)
      b.addWall(3.49, 12.55, 6.87, 12.55, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.12, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(3.49, 8.86, 6.87, 8.86, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.31, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }]
      });
      b.addWall(3.63, 8.72, 3.63, 12.69, 0.28, { isMamad: true });
      b.addWall(6.73, 8.72, 6.73, 12.69, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(-0.14, 10.93, 3.49, 10.93, 0.10, {                     // Master | master bath
        openings: [{ offset: 1.54, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(-0.14, 7.05, 3.59, 7.05, 0.20);                        // Master | kitchen
      b.addWall(3.55, 6.95, 3.55, 8.86, 0.15, {                        // Master door
        openings: [{ offset: 1.00, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(4.83, 4.17, 4.83, 8.86, 0.15, {                        // Bath column West: doors
        openings: [
          { offset: 0.87, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Laundry
          { offset: 2.71, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }   // Bath
        ]
      });
      b.addWall(4.83, 5.96, 6.80, 5.96, 0.10);

      // Ceilings
      b.addCeilingRect(-0.28, -0.31, 6.87, 12.69);
      b.addCeilingRect(-3.30, 0.00, -0.29, 6.88);                      // Covered balcony

      // Kitchen (North counter + West cooktop run), fridge
      b.addBox(1.70, 6.70, 0.02, 3.40, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(1.70, 6.70, 0.90, 3.42, 0.62, 0.04, m.matCounter);
      b.addBox(1.30, 6.71, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(0.30, 5.50, 0.02, 0.60, 1.40, 0.88, m.matWhiteGloss);
      b.addBox(0.30, 5.50, 0.945, 0.50, 0.55, 0.015, m.matDarkScreen);
      b.addBox(3.20, 6.60, 0.02, 0.75, 0.75, 1.90, m.matSteel);

      // Living + dining
      b.addBox(1.40, 3.40, 0.02, 1.40, 0.80, 0.40, m.matFabricGrey);
      b.addBox(2.25, 2.20, 0.02, 0.80, 1.40, 0.40, m.matFabricGrey);
      b.addBox(1.00, 2.10, 0.02, 1.00, 1.40, 0.36, m.matWoodDark);
      b.addBox(1.40, 0.25, 0.02, 2.00, 0.40, 0.45, m.matWoodLight);
      b.addBox(1.40, 0.12, 0.95, 1.40, 0.06, 0.80, m.matDarkScreen);
      b.addBox(4.00, 1.40, 0.73, 0.90, 1.40, 0.05, m.matWoodLight);
      for (const cyp of [1.00, 1.80]) {
        b.addBox(3.40, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(4.50, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(0.70, 9.00, 1.60, 2.00, 'west');
      b.addBox(1.80, 7.40, 0.02, 3.30, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(6.00, 11.40, 0.90, 1.90, 'north');
      b.addBox(5.70, 9.30, 0.02, 1.80, 0.55, 2.10, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.40, 11.70, Math.PI / 2);
      b.addBox(2.90, 11.70, 0.02, 0.80, 1.30, 0.05, m.matGlass);
      b.addBox(5.70, 6.40, 0.02, 1.60, 0.70, 0.52, m.matWhiteGloss);    // Tub
      b.addToilet(6.30, 7.50, -Math.PI / 2);
      b.addBox(5.40, 4.60, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(6.05, 4.60, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(8.00, 6.00, 0.30, 0.55, 0.55, 1.00, m.matSteel);         // Water heater

      // Balcony
      b.addBox(-1.80, 4.20, 0.73, 0.90, 1.60, 0.05, m.matWoodLight);
      b.addBox(-2.70, 1.60, 0.02, 0.85, 2.00, 0.42, m.matFabricBeige);
      b.addPlanter(-2.85, 6.40);
      b.addPlanter(-2.85, 0.40);
    }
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
      { id: 'D15-2-5', label: 'D15 · floors 2–5', file: '637-ALL_M215_מכר-637-215-D15-2-3-4-5-T-T3B-50-haifa.pdf', transform: {} },
      { id: 'D15-1',   label: 'D15 · floor 1',    file: '637-ALL_M215_מכר-BS-2-F01-637-215-D15-T-T3B-50-haifa.pdf', transform: {} },
      { id: 'D13-2-4', label: 'D13 · floors 2–4', file: '637-ALL_M215_מכר-637-215-D13-2-3-4-T-T3B-50-haifa.pdf', transform: { mirrorX: true } },
      { id: 'D13-1',   label: 'D13 · floor 1',    file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-T3B-50-haifa.pdf', transform: { mirrorX: true } },
      { id: 'G3B-D15', label: 'T-G3B · D15 ground (garden)', file: '637-ALL_M215_מכר-BS-2-F01-637-215-D15-T-G3B-50-haifa.pdf', transform: {} },
      { id: 'G3B-D13', label: 'T-G3B · D13 ground (garden)', file: '637-ALL_M215_מכר-BS-2-F01-637-215-D13-T-G3B-50-haifa.pdf', transform: { mirrorX: true } }
    ],
    center: { x: 3.0, yp: 5.0 },
    dollhouseCam: [10.0, 17.0, 6.0],
    topdownY: 21,
    fpsStart: [4.6, 1.60, -5.0],
    rooms: [
      { id: 'living',  name: 'Living / Dining', dim: '3.75 × 6.40 m', x: 4.20, yp: 2.20,  cam: [5.0, 1.6, -5.5],  look: [3.5, 1.2, -1.0],  quick: true },
      { id: 'kitchen', name: 'Kitchen',         dim: '2.10 × 3.75 m', x: 1.10, yp: 1.80,  cam: [2.6, 1.6, -2.4],  look: [0.6, 1.1, -1.8],  quick: false },
      { id: 'balcony', name: 'Sun Balcony',     dim: '5.90 × 2.63 m', x: 3.00, yp: -1.50, cam: [0.6, 1.6, 0.6],   look: [5.0, 1.0, 2.0],   quick: true },
      { id: 'master',  name: 'Master Bedroom',  dim: '3.20 × 3.64 m', x: 1.60, yp: 5.70,  cam: [2.6, 1.6, -7.0],  look: [1.0, 1.0, -5.0],  quick: true },
      { id: 'mbath',   name: 'Master Bath',     dim: '1.90 × 1.52 m', x: 0.95, yp: 8.50,  cam: [1.6, 1.6, -8.5],  look: [0.6, 1.0, -8.5],  quick: false },
      { id: 'mamad',   name: 'Mamad / Bedroom', dim: '3.10 × 2.81 m', x: 1.70, yp: 11.00, cam: [2.6, 1.6, -10.2], look: [1.0, 1.0, -11.6], quick: true },
      { id: 'bath',    name: 'Main Bath',       dim: '1.55 × 2.62 m', x: 5.20, yp: 7.80,  cam: [4.8, 1.6, -8.5],  look: [5.6, 1.0, -7.5],  quick: false },
      { id: 'service', name: 'Laundry',         dim: '2.05 × 1.30 m', x: 4.60, yp: 10.10, cam: [4.6, 1.6, -9.7],  look: [4.6, 1.0, -10.5], quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.00, -2.69, 6.03, -0.27, m.matDeck, 0.0);          // Balcony
      b.addFloorRect(0.00, 0.00, 6.03, 3.84, m.matPorcelain, 0.015);     // Kitchen + living
      b.addFloorRect(3.32, 3.84, 6.03, 6.44, m.matPorcelain, 0.015);     // Dining / entry
      b.addFloorRect(3.32, 6.44, 4.32, 8.18, m.matPorcelain, 0.015);     // Corridor
      b.addFloorRect(2.05, 8.18, 4.32, 9.33, m.matPorcelain, 0.015);     // Hall
      b.addFloorRect(0.00, 3.89, 3.25, 7.58, m.matOak, 0.016);           // Master
      b.addFloorRect(0.12, 9.57, 3.32, 12.47, m.matOak, 0.016);          // Mamad
      b.addFloorRect(0.00, 7.68, 1.95, 9.30, m.matBathTile, 0.017);      // Master bath
      b.addFloorRect(4.42, 6.62, 6.06, 8.13, m.matBathTile, 0.017);      // Bath (lower)
      b.addFloorRect(4.42, 8.13, 6.52, 9.28, m.matBathTile, 0.017);      // Bath (upper)
      b.addFloorRect(3.59, 9.42, 5.56, 10.90, m.matBathTile, 0.017);     // Laundry
      b.addFloorRect(3.59, 11.10, 5.74, 12.70, m.matBathTile, 0.005);    // Technical ledge

      // Balcony edges
      b.addRailing(0.00, -2.67, 6.03, -2.67, 1.05);
      b.addWall(-0.15, -2.80, -0.15, -0.16, 0.22);
      b.addWall(6.15, -2.80, 6.15, -0.16, 0.22);

      // Exterior walls
      b.addWall(-0.25, -0.16, 6.26, -0.16, 0.22, {                     // South (balcony)
        openings: [
          { offset: 1.10, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },       // Kitchen
          { offset: 2.79, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' }   // Living
        ]
      });
      b.addWall(-0.13, -0.27, -0.13, 9.50, 0.22, {                     // West
        openings: [
          { offset: 5.02, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },  // Master
          { offset: 7.22, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },  // Master
          { offset: 8.22, width: 0.60, sill: 1.05, height: 1.15, type: 'window' }   // Master bath
        ]
      });
      b.addWall(3.59, 12.60, 5.96, 12.60, 0.22);                       // North (ledge)
      b.addWall(6.11, -0.27, 6.11, 8.10, 0.22, {                       // East: entry
        openings: [{ offset: 5.57, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });
      b.addWall(6.00, 8.10, 6.58, 8.10, 0.15);
      b.addWall(6.58, 8.03, 6.58, 9.42, 0.15);
      b.addWall(5.85, 9.35, 6.69, 9.35, 0.15);
      b.addWall(5.85, 9.35, 5.85, 12.71, 0.20);                        // East (laundry + ledge)

      // Mamad (0.28)
      b.addWall(-0.20, 12.60, 3.59, 12.60, 0.28, { isMamad: true });
      b.addWall(-0.20, 9.43, 3.59, 9.43, 0.28, {
        isMamad: true,
        openings: [{ offset: 2.38, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }]
      });
      b.addWall(-0.06, 9.29, -0.06, 12.74, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.41, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(3.45, 9.29, 3.45, 12.74, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(-0.13, 3.84, 3.32, 3.84, 0.12);                        // Kitchen | master
      b.addWall(3.30, 3.84, 3.30, 8.18, 0.10, {                        // Master door
        openings: [{ offset: 3.02, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(-0.13, 7.63, 3.30, 7.63, 0.10, {                       // Master | master bath
        openings: [{ offset: 1.12, width: 0.72, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(2.00, 7.63, 2.00, 9.43, 0.10);
      b.addWall(2.00, 8.18, 3.30, 8.18, 0.08);
      b.addWall(4.37, 6.55, 4.37, 9.43, 0.10, {                        // Bath door
        openings: [{ offset: 1.75, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(4.37, 6.55, 6.11, 6.55, 0.12);
      b.addWall(3.45, 9.35, 5.85, 9.35, 0.10, {                        // Laundry door
        openings: [{ offset: 1.38, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(3.45, 11.00, 5.85, 11.00, 0.15, {                      // Laundry | ledge
        openings: [{ offset: 0.80, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(2.18, 0.00, 2.18, 1.98, 0.06);                         // Kitchen screen

      // Ceilings
      b.addCeilingRect(-0.24, -0.27, 6.22, 12.71);
      b.addCeilingRect(0.00, -2.69, 6.03, -0.27);                      // Covered balcony

      // Kitchen (West run + South sink run)
      b.addBox(0.30, 1.80, 0.02, 0.60, 3.40, 0.88, m.matWhiteGloss);
      b.addBox(0.30, 1.80, 0.90, 0.62, 3.42, 0.04, m.matCounter);
      b.addBox(0.31, 1.00, 0.945, 0.50, 0.55, 0.015, m.matDarkScreen);
      b.addBox(1.40, 0.30, 0.02, 1.60, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(1.40, 0.30, 0.90, 1.62, 0.62, 0.04, m.matCounter);
      b.addBox(1.40, 0.31, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(0.45, 3.40, 0.02, 0.80, 0.70, 1.90, m.matSteel);          // Fridge

      // Living + dining
      b.addBox(4.40, 2.40, 0.02, 1.40, 0.70, 0.40, m.matFabricGrey);
      b.addBox(5.60, 1.30, 0.02, 0.75, 1.40, 0.40, m.matFabricGrey);
      b.addBox(4.40, 1.30, 0.02, 1.00, 0.70, 0.36, m.matWoodDark);
      b.addBox(5.20, 4.10, 0.73, 1.20, 0.90, 0.05, m.matWoodLight);
      for (const cx of [4.80, 5.60]) {
        b.addBox(cx, 3.50, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 4.70, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(1.00, 5.90, 1.60, 2.00, 'west');
      b.addBox(1.80, 4.15, 0.02, 3.20, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(0.70, 11.30, 0.90, 1.90, 'north');
      b.addBox(1.60, 9.85, 0.02, 2.40, 0.55, 2.10, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(0.40, 8.30, Math.PI / 2);
      b.addBox(1.30, 9.00, 0.02, 0.90, 0.60, 0.05, m.matGlass);
      b.addBox(4.75, 7.40, 0.02, 0.70, 1.60, 0.52, m.matWhiteGloss);    // Tub
      b.addToilet(5.70, 6.95, Math.PI);
      b.addBox(4.00, 10.10, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(4.00, 10.75, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(4.10, 12.00, 0.30, 0.55, 0.55, 1.00, m.matSteel);        // Water heater

      // Balcony
      b.addBox(1.40, -1.50, 0.73, 1.40, 0.80, 0.05, m.matWoodLight);
      b.addBox(4.40, -1.40, 0.02, 1.80, 0.80, 0.42, m.matFabricBeige);
      b.addPlanter(0.40, -2.30);
      b.addPlanter(5.60, -2.30);
    }
  }
};
