import type { ApartmentDef } from '../../types/apartment';

export const APARTMENTS_6: Record<string, ApartmentDef> = {
  'T-T6D': {
    title: 'Apt T-T6D · 6 Rooms',
    subtitle: '157 m² Interior + 57.6 m² Balcony',
    transform: { mirrorX: false, axisW: 12.48, northDeg: 0 },
    balconyDir: 270,
    blueprint: { url: 'blueprints/site/637-ALL_M211_מכר-637-211-A1-T-T6D-2-4-50.pdf', page: 1 },
    variants: [
      { id: 'A1-1',   label: 'A1 · floor 1',    file: '637-ALL_M211_מכר-BS-2-F01-637-211-A1-F1-D-50.pdf',     transform: {} },
      { id: 'A1-2-4', label: 'A1 · floors 2–4', file: '637-ALL_M211_מכר-637-211-A1-T-T6D-2-4-50.pdf',         transform: {} },
      { id: 'A1-5-7', label: 'A1 · floors 5–7', file: '637-ALL_M211_מכר-637-211-A1-T-T6D-5-7-50.pdf',         transform: {} },
      { id: 'A7-1',   label: 'A7 · floor 1',    file: '637-ALL_M214_מכר-BS-2-F01-637-214-A7-F1-T-T6D-50.pdf', transform: {} },
      { id: 'A7-2-4', label: 'A7 · floors 2–4', file: '637-ALL_M214_מכר-637-214-A7-T-T6D-2-4-50.pdf',         transform: {} },
      { id: 'A7-5-7', label: 'A7 · floors 5–7', file: '637-ALL_M214_מכר-637-214-A7-T-T6D-5-7-50.pdf',         transform: {} }
    ],
    center: { x: 6.2, yp: 9.9 },
    dollhouseCam: [19.0, 21.0, 3.0],
    topdownY: 28,
    fpsStart: [9.1, 1.60, -15.2],
    rooms: [
      { id: 'living',   name: 'Living + Kitchen (6)', dim: '8.90 × 4.10 m',  x: 5.20, yp: 13.30, cam: [9.5, 1.6, -11.5],  look: [5.0, 1.2, -13.5],  quick: true },
      { id: 'kitchen',  name: 'Kitchen',              dim: '5.93 m run',     x: 11.20, yp: 13.20, cam: [9.0, 1.6, -12.0], look: [12.0, 1.1, -13.5], quick: true },
      { id: 'balcony',  name: 'Covered Sun Balcony',  dim: '2.90 × 19.20 m', x: 1.50, yp: 12.50, cam: [2.5, 1.6, -8.0],   look: [1.5, 1.0, -15.0],  quick: true },
      { id: 'master',   name: 'Master Bed (1)',       dim: '2.95 × 4.10 m',  x: 4.70, yp: 17.50, cam: [5.8, 1.6, -16.0],  look: [4.4, 1.0, -18.6],  quick: true },
      { id: 'mbath',    name: 'Master Bath (1)',      dim: '1.85 × 1.80 m',  x: 7.30, yp: 18.70, cam: [7.3, 1.6, -18.0],  look: [7.3, 1.0, -19.3],  quick: false },
      { id: 'bed2',     name: 'Bedroom 2',            dim: '3.45 × 2.80 m',  x: 4.90, yp: 9.60,  cam: [6.3, 1.6, -9.0],   look: [4.0, 1.0, -10.2],  quick: true },
      { id: 'bed3',     name: 'Bedroom 3',            dim: '3.45 × 2.80 m',  x: 4.90, yp: 6.60,  cam: [6.3, 1.6, -6.9],   look: [4.0, 1.0, -6.0],   quick: true },
      { id: 'master4',  name: 'Master Bed (4)',       dim: '4.05 × 4.65 m',  x: 3.70, yp: 3.30,  cam: [5.6, 1.6, -4.5],   look: [3.0, 1.0, -2.8],   quick: true },
      { id: 'mbath4',   name: 'Master Bath (4)',      dim: '2.50 × 1.70 m',  x: 3.30, yp: 1.00,  cam: [4.2, 1.6, -1.3],   look: [2.5, 1.0, -0.9],   quick: false },
      { id: 'mamad',    name: 'Mamad / Bedroom (5)',  dim: '2.90 × 3.27 m',  x: 7.90, yp: 2.10,  cam: [7.4, 1.6, -3.3],   look: [8.4, 1.0, -0.9],   quick: true },
      { id: 'guestwc',  name: 'Guest WC',             dim: '1.75 × 1.05 m',  x: 8.95, yp: 9.10,  cam: [8.4, 1.6, -9.1],   look: [9.4, 1.0, -9.1],   quick: false },
      { id: 'service',  name: 'Laundry',              dim: '1.75 × 1.73 m',  x: 8.95, yp: 7.50,  cam: [8.4, 1.6, -7.5],   look: [9.5, 1.0, -7.5],   quick: false },
      { id: 'mainbath', name: 'Main Bath',            dim: '1.75 × 2.45 m',  x: 8.95, yp: 5.20,  cam: [8.4, 1.6, -4.4],   look: [9.3, 1.0, -5.8],   quick: true },
      { id: 'ledge',    name: 'Service Ledge',        dim: '≈2.15 × 2.90 m', x: 11.10, yp: 7.10, cam: [10.5, 1.6, -7.6],  look: [11.6, 1.0, -6.5],  quick: false }
    ],
    build(b, m) {
      // Floors (non-overlapping rects)
      b.addFloorRect(0.00, 5.23, 2.97, 19.79, m.matDeck, 0.0);           // Balcony (2.90 wide)
      b.addFloorRect(0.00, 0.25, 1.65, 5.23, m.matDeck, 0.0);            // Balcony (1.65 wide, by master 4)
      b.addFloorRect(3.21, 11.15, 12.13, 15.40, m.matPorcelain, 0.015);  // Living + kitchen
      b.addFloorRect(6.87, 9.89, 12.13, 11.15, m.matPorcelain, 0.015);   // Dining
      b.addFloorRect(6.39, 15.40, 12.13, 15.78, m.matPorcelain, 0.015);  // Kitchen / entry strip
      b.addFloorRect(6.39, 15.78, 8.28, 17.68, m.matPorcelain, 0.015);   // Hall to master 1
      b.addFloorRect(6.87, 5.15, 7.95, 9.89, m.matPorcelain, 0.015);     // Bedroom corridor
      b.addFloorRect(6.25, 4.02, 7.95, 5.15, m.matPorcelain, 0.015);     // Corridor end
      b.addFloorRect(3.21, 15.45, 6.28, 19.57, m.matOak, 0.016);         // Master 1
      b.addFloorRect(3.21, 8.10, 6.74, 11.05, m.matOak, 0.016);          // Bed 2
      b.addFloorRect(3.21, 5.15, 6.74, 8.00, m.matOak, 0.016);           // Bed 3
      b.addFloorRect(1.96, 1.84, 6.15, 5.05, m.matOak, 0.016);           // Master 4
      b.addFloorRect(4.66, 0.22, 6.15, 1.84, m.matOak, 0.016);           // Master 4 (wardrobe side)
      b.addFloorRect(6.42, 0.47, 9.32, 3.74, m.matOak, 0.016);           // Mamad
      b.addFloorRect(6.39, 17.78, 8.28, 19.57, m.matBathTile, 0.017);    // Ensuite 1
      b.addFloorRect(1.96, 0.22, 4.56, 1.74, m.matBathTile, 0.017);      // Ensuite 4
      b.addFloorRect(8.05, 8.55, 9.93, 9.79, m.matBathTile, 0.017);      // Guest WC
      b.addFloorRect(8.05, 6.62, 9.93, 8.45, m.matBathTile, 0.017);      // Laundry
      b.addFloorRect(8.05, 4.02, 9.93, 6.52, m.matBathTile, 0.017);      // Main bath
      b.addFloorRect(10.06, 5.68, 12.21, 9.79, m.matBathTile, 0.005);    // Service ledge

      // Balcony edge
      b.addRailing(0.04, 0.29, 0.04, 19.79, 1.05);
      b.addRailing(0.04, 0.29, 1.73, 0.29, 1.05);
      b.addWall(0.00, 19.82, 3.10, 19.82, 0.15);

      // Exterior walls
      b.addWall(3.10, 5.10, 3.10, 19.82, 0.22, {                        // West (balcony side)
        openings: [
          { offset: 0.87, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },       // Bed 3
          { offset: 3.84, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },       // Bed 2
          { offset: 6.59, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Living
          { offset: 11.65, width: 2.00, sill: 0.0, height: 2.21, type: 'sliding_door' }  // Master 1
        ]
      });
      b.addWall(3.10, 19.70, 8.50, 19.70, 0.22);                        // North
      b.addWall(8.39, 15.84, 8.39, 19.70, 0.22);                        // East of hall + ensuite 1
      b.addWall(8.28, 15.84, 12.44, 15.84, 0.22, {                      // Entry wall (North of kitchen)
        openings: [{ offset: 0.37, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });
      b.addWall(12.28, 5.68, 12.28, 15.84, 0.22);                       // East (kitchen + ledge)
      b.addWall(1.73, 5.10, 6.87, 5.10, 0.15);                          // Master 4 North / Bed 3 South
      b.addWall(1.84, 0.00, 1.84, 5.16, 0.22, {                         // West of master 4
        openings: [
          { offset: 0.95, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },       // Ensuite 4
          { offset: 2.41, width: 2.00, sill: 0.0, height: 2.21, type: 'sliding_door' }   // Master 4
        ]
      });
      b.addWall(1.73, 0.11, 6.13, 0.11, 0.22);                          // South of master 4
      b.addLouverWall(9.98, 5.68, 12.28, 5.68);                         // Ledge screen

      // Mamad / Bedroom 5 (0.28)
      b.addWall(6.13, 0.30, 9.60, 0.30, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.25, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(6.13, 3.88, 9.60, 3.88, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.87, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }]
      });
      b.addWall(6.27, 0.16, 6.27, 4.02, 0.28, { isMamad: true });
      b.addWall(9.46, 0.16, 9.46, 4.02, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(3.21, 15.40, 6.39, 15.40, 0.10);                        // Master 1 | living
      b.addWall(6.33, 15.40, 6.33, 19.57, 0.10, {                       // Master 1 | hall + ensuite
        openings: [
          { offset: 1.45, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 },
          { offset: 2.80, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }
        ]
      });
      b.addWall(6.33, 17.73, 8.39, 17.73, 0.10);                        // Ensuite 1 | hall
      b.addWall(3.21, 11.10, 6.87, 11.10, 0.10);                        // Living | Bed 2
      b.addWall(3.21, 8.05, 6.79, 8.05, 0.10);                          // Bed 2 | Bed 3
      b.addWall(6.79, 5.10, 6.79, 11.10, 0.10, {                        // Bedroom doors
        openings: [
          { offset: 1.30, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 },
          { offset: 3.50, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }
        ]
      });
      b.addWall(6.20, 3.88, 6.20, 5.10, 0.10, {                         // Master 4 door
        openings: [{ offset: 0.22, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(1.96, 1.79, 4.61, 1.79, 0.10);                          // Ensuite 4 North
      b.addWall(4.61, 0.22, 4.61, 1.79, 0.10, {                         // Ensuite 4 door
        openings: [{ offset: 0.62, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(8.00, 3.88, 8.00, 9.84, 0.10, {                         // Bath block West: doors
        openings: [
          { offset: 0.17, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Main bath
          { offset: 2.82, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Laundry
          { offset: 4.77, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: 1 }   // Guest WC
        ]
      });
      b.addWall(8.00, 8.50, 9.98, 8.50, 0.10);
      b.addWall(8.00, 6.57, 9.98, 6.57, 0.10);
      b.addWall(9.98, 3.88, 9.98, 9.84, 0.15, {                         // Bath block East (to ledge)
        openings: [
          { offset: 2.02, width: 0.50, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 3.32, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 },
          { offset: 4.77, width: 0.50, sill: 1.05, height: 1.15, type: 'window' }
        ]
      });
      b.addWall(8.00, 9.84, 12.28, 9.84, 0.15, {                        // Kitchen South (window to ledge)
        openings: [{ offset: 2.36, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }]
      });

      // Ceiling (balcony is covered)
      b.addCeilingRect(3.10, 5.10, 12.44, 19.82);
      b.addCeilingRect(1.73, 0.00, 9.66, 5.10);
      b.addCeilingRect(0.00, 0.25, 3.10, 19.82);

      // Furniture — kitchen along the East wall, fridge by the entry
      b.addBox(11.83, 12.70, 0.02, 0.60, 5.40, 0.88, m.matWhiteGloss);
      b.addBox(11.83, 12.70, 0.90, 0.62, 5.40, 0.04, m.matCounter);
      b.addBox(11.84, 14.00, 0.93, 0.45, 0.60, 0.03, m.matSteel);        // Sink
      b.addBox(11.84, 12.36, 0.945, 0.50, 0.60, 0.015, m.matDarkScreen); // Cooktop
      b.addBox(10.38, 15.40, 0.02, 0.75, 0.70, 1.95, m.matSteel);        // Fridge

      // Dining + living (sofa facing North to a TV on the master wall)
      b.addBox(9.20, 11.10, 0.73, 1.85, 0.80, 0.05, m.matWoodLight);
      for (const cx of [8.60, 9.20, 9.80]) {
        b.addBox(cx, 10.45, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 11.75, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(4.90, 13.30, 0.018, 2.80, 2.60, 0.012, m.matFabricBeige);
      b.addBox(5.20, 11.65, 0.02, 2.30, 0.85, 0.40, m.matFabricGrey);
      b.addBox(5.20, 11.35, 0.40, 2.30, 0.20, 0.42, m.matFabricGrey);
      b.addBox(6.30, 13.40, 0.02, 0.80, 1.40, 0.40, m.matFabricGrey);
      b.addBox(5.00, 13.40, 0.02, 1.00, 0.85, 0.36, m.matWoodDark);
      b.addBox(5.00, 15.10, 0.02, 2.20, 0.42, 0.45, m.matWoodLight);
      b.addBox(5.00, 15.25, 0.95, 1.45, 0.06, 0.82, m.matDarkScreen);

      // Master 1 + ensuite 1
      b.addBed(4.70, 18.50, 1.60, 2.00, 'north');
      b.addBox(4.70, 15.75, 0.02, 2.90, 0.58, 2.30, m.matWhiteGloss);
      b.addToilet(7.95, 18.30, -Math.PI / 2);
      b.addVanity(7.00, 19.30, 0.80, 0.45, 0);
      b.addBox(7.60, 18.15, 0.02, 1.20, 0.80, 0.05, m.matWhiteGloss);

      // Bed 2 + Bed 3 (single beds on the West wall, wardrobes on the shared wall)
      b.addBed(4.30, 10.60, 0.90, 1.90, 'west');
      b.addBox(5.60, 8.40, 0.02, 2.00, 0.58, 2.25, m.matWhiteGloss);
      b.addBed(4.30, 5.60, 0.90, 1.90, 'west');
      b.addBox(5.60, 7.70, 0.02, 2.00, 0.58, 2.25, m.matWhiteGloss);

      // Master 4 + ensuite 4
      b.addBed(3.40, 3.00, 1.60, 2.00, 'north');
      b.addBox(5.80, 2.60, 0.02, 0.58, 3.50, 2.30, m.matWhiteGloss);
      b.addToilet(3.40, 0.50, Math.PI);
      b.addVanity(4.10, 0.55, 0.70, 0.45, Math.PI);
      b.addBox(2.45, 1.00, 0.02, 0.85, 1.30, 0.05, m.matWhiteGloss);

      // Mamad
      b.addBed(8.85, 1.40, 0.90, 1.90, 'south');
      b.addBox(6.75, 2.20, 0.02, 0.55, 2.00, 2.25, m.matWhiteGloss);

      // Guest WC, laundry, main bath, ledge
      b.addToilet(9.45, 9.15, -Math.PI / 2);
      b.addBox(8.60, 7.95, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(9.30, 7.95, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(9.55, 5.20, 0.02, 0.70, 1.70, 0.52, m.matWhiteGloss);     // Tub
      b.addVanity(8.60, 6.20, 0.70, 0.45, 0);
      b.addToilet(9.45, 4.40, Math.PI);
      b.addBox(11.60, 6.40, 0.30, 0.50, 0.50, 1.00, m.matSteel);         // Water heater
      b.addBox(11.70, 8.80, 0.05, 0.40, 0.80, 0.70, m.matSteel);         // AC condenser

      // Balcony
      b.addBox(1.40, 13.30, 0.02, 0.85, 2.40, 0.42, m.matFabricBeige);
      b.addBox(1.50, 8.00, 0.73, 1.00, 2.20, 0.05, m.matWoodLight);
      b.addPlanter(0.50, 19.20);
      b.addPlanter(0.50, 0.80);
    }
  },

  // -----------------------------------------------------------------------
  // APARTMENT 7: T-P6A — penthouse, 6 rooms (tower top floor)
  // Source: blueprints/site/Shmurat-Almogim-Haifa-T-P6A-Apartment.pdf — a furnished MARKETING
  // sheet (north-up, ≈1:80, dims "W/D" in cm). No sales sheet with areas: ±10 cm accuracy.
  // ≈110 m² West terrace with pool; living/dining/kitchen 5.15 × 9.03; bedroom wing to the East
  // (master A, guest WC, Bed 2, Bed 3, master B); Mamad + ≈24 m² NE terrace at the East end.
  // x = 0 at the terrace's West edge, yp = 0 at the South exterior face.
  // -----------------------------------------------------------------------,

  'T-P6A': {
    title: 'Penthouse T-P6A · 6 Rooms',
    subtitle: '≈110 m² + ≈24 m² terraces, pool · approx. (marketing sheet)',
    transform: { mirrorX: false, axisW: 30.40, northDeg: 0 },
    balconyDir: 270,
    blueprint: { url: 'blueprints/site/Shmurat-Almogim-Haifa-T-P6A-Apartment.pdf', page: 1 },
    variants: [
      { id: 'A1-17', label: 'A1 · floor 17', file: 'Shmurat-Almogim-Haifa-T-P6A-Apartment.pdf', transform: {} },
      { id: 'A7-16', label: 'A7 · floor 16', file: 'Shmurat-Almogim-Haifa-T-P6A-Apartment.pdf', transform: {} }
    ],
    center: { x: 15.2, yp: 7.6 },
    dollhouseCam: [24.0, 26.0, 8.0],
    topdownY: 36,
    fpsStart: [9.6, 1.60, -3.2],
    rooms: [
      { id: 'living',   name: 'Living / Dining / Kitchen', dim: '5.15 × 9.03 m', x: 9.60, yp: 5.20,  cam: [9.6, 1.6, -1.2],   look: [9.6, 1.2, -7.0],   quick: true },
      { id: 'terrace',  name: 'Terrace + Pool',  dim: '≈110 m²',        x: 3.40, yp: 8.00,  cam: [5.8, 1.6, -4.0],   look: [3.5, 1.0, -12.0],  quick: true },
      { id: 'masterA',  name: 'Master Bed A',    dim: '4.90 × 3.55 m',  x: 8.60, yp: 11.20, cam: [11.2, 1.6, -10.0], look: [8.2, 1.0, -12.0],  quick: true },
      { id: 'bathA',    name: 'Master Bath A',   dim: '1.80 × 1.85 m',  x: 11.00, yp: 12.00, cam: [11.0, 1.6, -11.3], look: [11.0, 1.0, -12.6], quick: false },
      { id: 'guestwc',  name: 'Guest WC',        dim: '1.15 × 1.80 m',  x: 12.60, yp: 12.00, cam: [12.6, 1.6, -11.3], look: [12.6, 1.0, -12.6], quick: false },
      { id: 'bed2',     name: 'Bedroom 2',       dim: '2.80 × 3.40 m',  x: 14.70, yp: 11.20, cam: [14.7, 1.6, -9.9],  look: [14.7, 1.0, -12.4], quick: true },
      { id: 'bed3',     name: 'Bedroom 3',       dim: '2.80 × 3.40 m',  x: 17.60, yp: 11.20, cam: [17.6, 1.6, -9.9],  look: [17.6, 1.0, -12.4], quick: true },
      { id: 'masterB',  name: 'Master Bed B',    dim: '3.50 × 3.40 m',  x: 22.80, yp: 11.20, cam: [22.0, 1.6, -9.9],  look: [23.4, 1.0, -12.4], quick: true },
      { id: 'bathB',    name: 'Master Bath B',   dim: '1.80 × 1.80 m',  x: 20.00, yp: 12.00, cam: [20.0, 1.6, -11.3], look: [20.0, 1.0, -12.6], quick: false },
      { id: 'mamad',    name: 'Mamad / Bedroom', dim: '2.90 × 3.25 m',  x: 28.20, yp: 9.80,  cam: [27.0, 1.6, -9.0],  look: [29.0, 1.0, -10.2], quick: true },
      { id: 'terraceE', name: 'NE Terrace',      dim: '≈24 m²',         x: 27.50, yp: 13.40, cam: [25.6, 1.6, -12.0], look: [28.5, 1.0, -14.0], quick: true },
      { id: 'mainbath', name: 'Bathroom',        dim: '2.60 × 1.70 m',  x: 23.20, yp: 7.30,  cam: [23.2, 1.6, -7.9],  look: [23.2, 1.0, -6.7],  quick: false },
      { id: 'service',  name: 'Laundry',         dim: '1.70 × 1.50 m',  x: 25.50, yp: 7.30,  cam: [25.5, 1.6, -7.9],  look: [25.5, 1.0, -6.7],  quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.00, 0.00, 6.80, 10.10, m.matDeck, 0.0);           // West terrace
      b.addFloorRect(1.20, 10.10, 10.10, 15.60, m.matDeck, 0.0);         // Terrace (pool deck)
      b.addFloorRect(2.60, 9.50, 5.80, 14.40, m.matBathTile, 0.006);     // Pool basin
      b.addFloorRect(7.10, 0.30, 12.20, 9.30, m.matPorcelain, 0.015);    // Living / dining / kitchen
      b.addFloorRect(12.20, 8.30, 24.60, 9.40, m.matPorcelain, 0.015);   // Corridor
      b.addFloorRect(15.90, 7.25, 21.90, 8.30, m.matPorcelain, 0.015);   // Corridor desk niche
      b.addFloorRect(12.20, 9.40, 13.20, 10.90, m.matPorcelain, 0.015);  // Corridor (by the WC)
      b.addFloorRect(24.70, 8.30, 26.40, 11.40, m.matPorcelain, 0.015);  // East hall
      b.addFloorRect(7.10, 9.40, 12.05, 11.00, m.matOak, 0.016);         // Master A (lower)
      b.addFloorRect(7.10, 11.00, 10.00, 13.10, m.matOak, 0.016);        // Master A (upper)
      b.addFloorRect(13.30, 9.50, 16.10, 13.10, m.matOak, 0.016);        // Bed 2
      b.addFloorRect(16.20, 9.50, 19.00, 13.10, m.matOak, 0.016);        // Bed 3
      b.addFloorRect(19.10, 9.50, 21.00, 11.00, m.matOak, 0.016);        // Dressing B
      b.addFloorRect(21.10, 9.50, 24.50, 13.10, m.matOak, 0.016);        // Master B
      b.addFloorRect(26.60, 8.40, 29.90, 11.30, m.matOak, 0.016);        // Mamad
      b.addFloorRect(10.05, 11.00, 11.95, 13.10, m.matBathTile, 0.017);  // Bath A
      b.addFloorRect(12.05, 11.00, 13.15, 13.10, m.matBathTile, 0.017);  // Guest WC
      b.addFloorRect(19.10, 11.00, 21.00, 13.10, m.matBathTile, 0.017);  // Bath B
      b.addFloorRect(21.95, 6.30, 24.55, 8.10, m.matBathTile, 0.017);    // Bathroom
      b.addFloorRect(24.65, 6.30, 26.35, 8.10, m.matBathTile, 0.017);    // Laundry
      b.addFloorRect(26.45, 6.30, 30.30, 8.10, m.matBathTile, 0.005);    // Technical ledge
      b.addFloorRect(24.80, 11.50, 30.20, 15.20, m.matDeck, 0.0);        // NE terrace

      // Pool water + terraces' edges
      b.addBox(4.20, 11.95, 0.0, 3.10, 4.80, 0.06, m.matGlass, b.archGroup);
      b.addRailing(0.04, 0.04, 0.04, 10.10, 1.05);
      b.addRailing(0.04, 10.10, 1.20, 10.10, 1.05);
      b.addRailing(1.20, 10.10, 1.20, 15.56, 1.05);
      b.addRailing(1.20, 15.56, 10.10, 15.56, 1.05);
      b.addRailing(0.04, 0.04, 6.80, 0.04, 1.05);
      b.addWall(10.05, 13.20, 10.05, 15.60, 0.15);
      b.addRailing(24.80, 15.16, 30.20, 15.16, 1.05);
      b.addRailing(30.16, 11.50, 30.16, 15.16, 1.05);
      b.addWall(24.65, 13.20, 24.65, 15.20, 0.15);

      // Exterior walls
      b.addWall(6.95, 0.15, 6.95, 13.20, 0.22, {                        // West glass wall
        openings: [
          { offset: 0.85, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Dining
          { offset: 5.10, width: 3.00, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Living
          { offset: 9.85, width: 2.00, sill: 0.0, height: 2.21, type: 'sliding_door' }   // Master A
        ]
      });
      b.addWall(6.95, 0.15, 12.35, 0.15, 0.22);                         // South (kitchen)
      b.addWall(12.35, 0.15, 12.35, 8.15, 0.22, {                       // East of living: entry
        openings: [{ offset: 2.65, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });
      b.addWall(6.95, 13.20, 24.65, 13.20, 0.22, {                      // North (bedroom wing)
        openings: [
          { offset: 1.00, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },  // Master A
          { offset: 3.50, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },  // Bath A
          { offset: 5.20, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },  // Guest WC
          { offset: 7.20, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },  // Bed 2
          { offset: 10.20, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }, // Bed 3
          { offset: 13.20, width: 0.60, sill: 1.05, height: 1.15, type: 'window' }, // Bath B
          { offset: 14.60, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }  // Master B
        ]
      });
      b.addWall(12.20, 8.15, 15.90, 8.15, 0.22);                        // Corridor South (stepped)
      b.addWall(15.90, 7.20, 15.90, 8.15, 0.22);
      b.addWall(15.90, 7.20, 21.90, 7.20, 0.22);
      b.addWall(21.90, 6.20, 21.90, 7.20, 0.22);
      b.addWall(21.90, 6.20, 30.40, 6.20, 0.22);
      b.addWall(30.30, 6.20, 30.30, 8.20, 0.22);                        // East of ledge
      b.addWall(24.65, 9.45, 24.65, 13.20, 0.15, {                      // Master B -> NE terrace
        openings: [{ offset: 2.35, width: 0.90, sill: 0.0, height: 2.21, type: 'sliding_door' }]
      });

      // Mamad (0.28)
      b.addWall(26.32, 8.26, 30.18, 8.26, 0.28, { isMamad: true });
      b.addWall(26.32, 11.44, 30.18, 11.44, 0.28, { isMamad: true });
      b.addWall(26.46, 8.12, 26.46, 11.58, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.30, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }]
      });
      b.addWall(30.04, 8.12, 30.04, 11.58, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.28, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });

      // Interior partitions
      b.addWall(7.06, 9.35, 12.10, 9.35, 0.10);                         // Master A | living
      b.addWall(12.10, 9.35, 12.10, 13.20, 0.10, {                      // Master A door
        openings: [{ offset: 0.40, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(10.00, 10.95, 10.00, 13.20, 0.10);                      // Master A | bath A
      b.addWall(10.00, 10.95, 12.10, 10.95, 0.10, {
        openings: [{ offset: 0.40, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(12.10, 10.95, 13.25, 10.95, 0.10, {                     // Guest WC door
        openings: [{ offset: 0.25, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(13.25, 9.45, 13.25, 13.20, 0.10);
      b.addWall(16.15, 9.45, 16.15, 13.20, 0.10);
      b.addWall(19.05, 9.45, 19.05, 13.20, 0.10);
      b.addWall(21.05, 9.45, 21.05, 13.20, 0.10, {                      // Dressing | master B
        openings: [{ offset: 0.30, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(19.05, 10.95, 21.05, 10.95, 0.10, {                     // Dressing | bath B
        openings: [{ offset: 0.60, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(13.25, 9.45, 24.65, 9.45, 0.10, {                       // Bedroom row South: doors
        openings: [
          { offset: 1.45, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 },   // Bed 2
          { offset: 3.85, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 },   // Bed 3
          { offset: 8.05, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }    // Master B
        ]
      });
      b.addWall(21.90, 8.20, 26.40, 8.20, 0.10, {                       // Bath + laundry doors
        openings: [
          { offset: 1.10, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: -1 },
          { offset: 3.00, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }
        ]
      });
      b.addWall(24.60, 6.20, 24.60, 8.20, 0.10);
      b.addWall(26.40, 6.20, 26.40, 8.20, 0.10);
      b.addWall(24.65, 11.45, 26.32, 11.45, 0.10, {                     // East hall -> NE terrace
        openings: [{ offset: 0.30, width: 0.90, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });

      // Ceiling
      b.addCeilingRect(6.95, 0.15, 12.35, 13.20);
      b.addCeilingRect(12.35, 6.20, 30.40, 13.20);

      // Furniture — kitchen (South counter + island), dining for 8, lounge
      b.addBox(9.60, 0.60, 0.02, 4.80, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(9.60, 0.60, 0.90, 4.82, 0.62, 0.04, m.matCounter);
      b.addBox(8.80, 0.60, 0.945, 0.60, 0.50, 0.015, m.matDarkScreen);
      b.addBox(10.20, 0.61, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(8.55, 2.00, 0.02, 2.90, 0.60, 0.90, m.matWhiteGloss);    // Island
      b.addBox(8.55, 2.00, 0.92, 2.94, 0.64, 0.04, m.matCounter);
      b.addBox(9.20, 4.55, 0.73, 2.80, 1.00, 0.05, m.matWoodLight);     // Dining for 8
      for (const cx of [8.30, 8.90, 9.50, 10.10]) {
        b.addBox(cx, 3.80, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 5.30, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(9.70, 6.90, 0.02, 2.10, 0.85, 0.40, m.matFabricGrey);    // Sofa
      b.addBox(11.30, 8.10, 0.02, 0.80, 0.80, 0.40, m.matFabricGrey);
      b.addBox(11.30, 7.20, 0.02, 0.80, 0.80, 0.40, m.matFabricGrey);
      b.addBox(8.70, 8.00, 0.02, 1.00, 1.00, 0.36, m.matWoodDark);

      // Bedrooms
      b.addBed(8.60, 11.90, 1.60, 2.00, 'north');
      b.addBox(9.60, 9.70, 0.02, 4.80, 0.55, 2.30, m.matWhiteGloss);
      b.addBed(13.90, 12.10, 0.90, 1.90, 'north');
      b.addBed(18.50, 12.10, 0.90, 1.90, 'north');
      b.addBox(16.15, 10.80, 0.02, 1.20, 1.80, 2.25, m.matWhiteGloss);
      b.addBed(22.80, 12.00, 1.60, 2.00, 'north');
      b.addBed(29.20, 9.90, 0.90, 1.90, 'east');

      // Baths, laundry, terraces
      b.addToilet(11.10, 12.70, 0);
      b.addToilet(12.60, 12.70, 0);
      b.addToilet(20.00, 12.70, 0);
      b.addBox(22.40, 7.20, 0.02, 0.70, 1.60, 0.52, m.matWhiteGloss);   // Tub
      b.addToilet(24.10, 7.60, Math.PI / 2);
      b.addBox(25.20, 6.70, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(25.85, 6.70, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(29.40, 7.10, 0.05, 0.80, 0.40, 0.70, m.matSteel);
      b.addBox(4.00, 3.60, 0.73, 2.40, 1.00, 0.05, m.matWoodLight);     // Terrace dining
      b.addBox(1.80, 7.20, 0.02, 0.85, 2.20, 0.42, m.matFabricBeige);
      b.addPlanter(0.50, 0.50);
      b.addPlanter(1.70, 15.10);
      b.addPlanter(29.70, 14.70);
    }
  },

  // -----------------------------------------------------------------------
  // APARTMENT 8: T-P6D — penthouse, 6 rooms
  // Source: blueprints/site/Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf (MARKETING sheet, north-up,
  // ≈61 px/m at 1600 px). ±10 cm. ≈70.8 m² L-terrace along the West with a pool at its South end;
  // living/dining/kitchen 5.25 × 9.40; bedroom row along the North (master, Bed, Bed, Mamad);
  // second en-suite bedroom by the entry; bath + laundry + technical ledge NE.
  // -----------------------------------------------------------------------,

  'T-P6D': {
    title: 'Penthouse T-P6D · 6 Rooms',
    subtitle: '≈70.8 m² terrace + pool · approx. (marketing sheet)',
    transform: { mirrorX: false, axisW: 16.80, northDeg: 0 },
    balconyDir: 270,
    blueprint: { url: 'blueprints/site/Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', page: 1 },
    variants: [
      { id: '2B-6',  label: '2B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: {} },
      { id: '4B-6',  label: '4B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { northDeg: 90 } },
      { id: '5B-6',  label: '5B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { northDeg: 180 } },
      { id: '6B-6',  label: '6B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { mirrorX: true, northDeg: 90 } },
      { id: '8B-6',  label: '8B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { mirrorX: true } },
      { id: '9B-6',  label: '9B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { northDeg: 90 } },
      { id: '10B-6', label: '10B · floor 6', file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: {} },
      { id: '12B-6', label: '12B · floor 6', file: 'Shmurat-Almogim-Haifa-T-P6D-Apartment.pdf', transform: { mirrorX: true, northDeg: 180 } }
    ],
    center: { x: 8.4, yp: 8.6 },
    dollhouseCam: [17.0, 20.0, 4.0],
    topdownY: 26,
    fpsStart: [6.5, 1.60, -5.0],
    rooms: [
      { id: 'living',   name: 'Living / Dining / Kitchen', dim: '5.25 × 9.40 m', x: 6.50, yp: 7.00,  cam: [6.5, 1.6, -4.2],   look: [6.5, 1.2, -10.5],  quick: true },
      { id: 'terrace',  name: 'Terrace + Pool',  dim: '≈70.8 m²',        x: 1.80, yp: 6.50,  cam: [2.0, 1.6, -1.5],   look: [1.8, 1.0, -12.0],  quick: true },
      { id: 'master',   name: 'Master Bed',      dim: '3.00 × 3.60 m',   x: 3.40, yp: 15.60, cam: [4.4, 1.6, -14.5],  look: [3.0, 1.0, -16.5],  quick: true },
      { id: 'mbath',    name: 'Master Bath',     dim: '1.70 × 1.80 m',   x: 2.90, yp: 13.10, cam: [3.4, 1.6, -13.1],  look: [2.4, 1.0, -13.1],  quick: false },
      { id: 'bed2',     name: 'Bedroom 2',       dim: '3.40 × 2.75 m',   x: 6.50, yp: 15.40, cam: [6.5, 1.6, -14.2],  look: [6.5, 1.0, -16.6],  quick: true },
      { id: 'bed3',     name: 'Bedroom 3',       dim: '3.40 × 2.72 m',   x: 9.70, yp: 15.40, cam: [9.7, 1.6, -14.2],  look: [9.7, 1.0, -16.6],  quick: true },
      { id: 'mamad',    name: 'Mamad / Bedroom', dim: '3.15 × 2.92 m',   x: 12.90, yp: 15.50, cam: [12.9, 1.6, -14.3], look: [12.9, 1.0, -16.6], quick: true },
      { id: 'bedE',     name: 'Bedroom (en-suite)', dim: '3.85 × 2.29 m', x: 12.70, yp: 10.20, cam: [11.8, 1.6, -9.0],  look: [13.4, 1.0, -11.0], quick: true },
      { id: 'bathE',    name: 'En-suite Bath',   dim: '1.80 × 1.85 m',   x: 10.20, yp: 11.30, cam: [10.2, 1.6, -10.8], look: [10.2, 1.0, -12.0], quick: false },
      { id: 'mainbath', name: 'Main Bath',       dim: '2.30 × 2.25 m',   x: 15.40, yp: 13.00, cam: [15.0, 1.6, -12.4], look: [15.9, 1.0, -13.6], quick: false },
      { id: 'service',  name: 'Laundry',         dim: '1.33 × 1.75 m',   x: 15.60, yp: 15.00, cam: [15.2, 1.6, -14.9], look: [16.1, 1.0, -15.1], quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.00, 0.00, 3.61, 12.21, m.matDeck, 0.0);           // Terrace
      b.addFloorRect(0.00, 12.21, 1.72, 17.21, m.matDeck, 0.0);          // Terrace (North strip)
      b.addFloorRect(3.61, 0.00, 8.03, 2.87, m.matDeck, 0.0);            // Pool deck
      b.addFloorRect(3.36, 0.57, 7.38, 2.46, m.matBathTile, 0.006);      // Pool basin
      b.addFloorRect(3.93, 3.44, 9.18, 12.33, m.matPorcelain, 0.015);    // Living / dining / kitchen
      b.addFloorRect(3.93, 12.38, 14.30, 13.61, m.matPorcelain, 0.015);  // Corridor
      b.addFloorRect(9.43, 8.25, 11.07, 10.25, m.matPorcelain, 0.015);   // Entry hall
      b.addFloorRect(1.97, 14.07, 4.92, 17.13, m.matOak, 0.016);         // Master
      b.addFloorRect(5.08, 13.72, 8.07, 17.13, m.matOak, 0.016);         // Bed 2
      b.addFloorRect(8.20, 13.72, 11.20, 17.13, m.matOak, 0.016);        // Bed 3
      b.addFloorRect(11.50, 13.95, 14.42, 17.10, m.matOak, 0.016);       // Mamad
      b.addFloorRect(11.23, 8.25, 14.18, 12.28, m.matOak, 0.016);        // En-suite bedroom
      b.addFloorRect(1.97, 12.21, 3.88, 13.97, m.matBathTile, 0.017);    // Master bath
      b.addFloorRect(9.40, 10.38, 11.10, 12.28, m.matBathTile, 0.017);   // En-suite bath
      b.addFloorRect(14.40, 11.85, 16.56, 14.20, m.matBathTile, 0.017);  // Main bath
      b.addFloorRect(14.62, 14.30, 16.56, 15.66, m.matBathTile, 0.017);  // Laundry
      b.addFloorRect(14.62, 15.75, 16.56, 17.21, m.matBathTile, 0.005);  // Technical ledge

      // Pool water + terrace edges
      b.addBox(5.37, 1.51, 0.0, 4.02, 1.89, 0.06, m.matGlass, b.archGroup);
      b.addRailing(0.04, 0.04, 0.04, 17.21, 1.05);
      b.addRailing(0.04, 0.04, 8.03, 0.04, 1.05);
      b.addWall(8.03, 0.00, 8.03, 3.11, 0.15);
      b.addWall(0.00, 17.25, 1.72, 17.25, 0.15);

      // Exterior walls
      b.addWall(1.84, 12.10, 1.84, 17.30, 0.22, {                      // West of master + bath
        openings: [{ offset: 2.10, width: 2.00, sill: 0.0, height: 2.21, type: 'sliding_door' }]
      });
      b.addWall(1.72, 12.10, 3.77, 12.10, 0.15);                       // Outdoor-kitchen niche
      b.addWall(3.77, 3.11, 3.77, 12.21, 0.22, {                       // West glass of living
        openings: [
          { offset: 0.60, width: 2.90, sill: 0.0, height: 2.21, type: 'sliding_door' },
          { offset: 4.20, width: 2.10, sill: 0.0, height: 2.21, type: 'sliding_door' }
        ]
      });
      b.addWall(3.77, 3.28, 9.43, 3.28, 0.22, {                        // South: door to the pool deck
        openings: [{ offset: 2.13, width: 1.20, sill: 0.0, height: 2.21, type: 'sliding_door' }]
      });
      b.addWall(9.30, 3.28, 9.30, 8.20, 0.22);                         // East of living
      b.addWall(9.30, 8.15, 14.50, 8.15, 0.22, {                       // Entry wall
        openings: [{ offset: 0.30, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: 1 }]
      });
      b.addWall(14.34, 8.15, 14.34, 11.80, 0.22, {                     // East of en-suite bedroom
        openings: [{ offset: 1.60, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(14.34, 11.80, 16.80, 11.80, 0.22);
      b.addWall(16.68, 11.80, 16.68, 17.30, 0.22);
      b.addWall(1.72, 17.30, 11.22, 17.30, 0.22, {                     // North
        openings: [
          { offset: 1.07, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 4.67, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 7.54, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }
        ]
      });
      b.addWall(14.70, 17.30, 16.80, 17.30, 0.22);

      // Mamad (0.28)
      b.addWall(11.22, 17.24, 14.70, 17.24, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.08, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(11.22, 13.81, 14.70, 13.81, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.10, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: -1 }]
      });
      b.addWall(11.36, 13.67, 11.36, 17.38, 0.28, { isMamad: true });
      b.addWall(14.56, 13.67, 14.56, 17.38, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(1.97, 14.02, 5.00, 14.02, 0.10, {                      // Master South: door
        openings: [{ offset: 2.05, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(3.93, 12.21, 3.93, 14.02, 0.10, {                      // Master bath door
        openings: [{ offset: 0.60, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(5.00, 13.65, 5.00, 17.30, 0.10);
      b.addWall(8.14, 13.65, 8.14, 17.30, 0.10);
      b.addWall(5.00, 13.65, 11.22, 13.65, 0.10, {                     // Bedroom row: doors
        openings: [
          { offset: 2.10, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 },
          { offset: 4.90, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }
        ]
      });
      b.addWall(3.93, 12.33, 5.60, 12.33, 0.10);                       // Kitchen | corridor
      b.addWall(6.60, 12.33, 9.30, 12.33, 0.10);
      b.addWall(9.30, 10.30, 9.30, 12.33, 0.10);                       // En-suite bath West
      b.addWall(9.30, 10.30, 11.15, 10.30, 0.10);
      b.addWall(11.15, 8.15, 11.15, 12.33, 0.10, {                     // En-suite bedroom West: doors
        openings: [
          { offset: 0.85, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 },
          { offset: 2.55, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }
        ]
      });
      b.addWall(11.15, 12.33, 14.34, 12.33, 0.10);                     // En-suite bedroom | corridor
      b.addWall(14.34, 11.80, 14.34, 14.25, 0.10, {                    // Main bath door
        openings: [{ offset: 0.80, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(14.56, 14.25, 16.68, 14.25, 0.10, {                    // Bath | laundry
        openings: [{ offset: 0.30, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(14.56, 15.70, 16.68, 15.70, 0.10, {                    // Laundry | ledge
        openings: [{ offset: 0.40, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });

      // Ceiling (interior only — leave the West terrace & pool open to the sky)
      b.addCeilingRect(3.66, 3.17, 9.41, 12.21);
      b.addCeilingRect(9.41, 8.04, 14.45, 12.21);
      b.addCeilingRect(14.34, 11.69, 16.79, 12.10);
      b.addCeilingRect(1.73, 12.10, 16.79, 17.38);

      // Furniture — kitchen (North counter, West cooktop run, island), dining, living
      b.addBox(6.00, 12.05, 0.02, 4.00, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(6.00, 12.05, 0.90, 4.02, 0.62, 0.04, m.matCounter);
      b.addBox(5.20, 12.06, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(4.25, 10.85, 0.02, 0.60, 1.40, 0.88, m.matWhiteGloss);
      b.addBox(4.25, 10.85, 0.945, 0.50, 0.60, 0.015, m.matDarkScreen);
      b.addBox(5.90, 9.96, 0.02, 2.80, 0.74, 0.90, m.matWhiteGloss);    // Island
      b.addBox(5.90, 9.96, 0.92, 2.84, 0.78, 0.04, m.matCounter);
      b.addBox(5.90, 7.95, 0.73, 2.80, 1.00, 0.05, m.matWoodLight);     // Dining for 8
      for (const cx of [4.90, 5.55, 6.20, 6.85]) {
        b.addBox(cx, 7.20, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(cx, 8.70, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(6.55, 6.20, 0.02, 2.10, 0.85, 0.40, m.matFabricGrey);    // Sofa
      b.addBox(6.55, 4.80, 0.02, 1.10, 0.70, 0.36, m.matWoodDark);
      b.addBox(4.95, 4.70, 0.02, 0.80, 0.80, 0.40, m.matFabricGrey);
      b.addBox(8.20, 4.70, 0.02, 0.80, 0.80, 0.40, m.matFabricGrey);

      // Bedrooms + baths
      b.addBed(3.45, 16.00, 1.60, 2.00, 'north');
      b.addBed(5.90, 16.10, 0.90, 1.90, 'north');
      b.addBox(7.75, 15.40, 0.02, 0.55, 2.40, 2.25, m.matWhiteGloss);
      b.addBed(9.10, 16.10, 0.90, 1.90, 'north');
      b.addBox(10.90, 15.40, 0.02, 0.55, 2.40, 2.25, m.matWhiteGloss);
      b.addBed(13.60, 16.00, 0.90, 1.90, 'north');
      b.addBed(12.70, 11.00, 1.60, 2.00, 'north');
      b.addBox(12.70, 8.55, 0.02, 2.90, 0.55, 2.25, m.matWhiteGloss);
      b.addToilet(2.40, 13.60, Math.PI / 2);
      b.addToilet(10.40, 12.00, 0);
      b.addBox(15.60, 12.20, 0.02, 1.60, 0.70, 0.52, m.matWhiteGloss);  // Tub
      b.addToilet(15.90, 13.80, 0);
      b.addBox(15.40, 15.00, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(15.50, 16.60, 0.30, 0.50, 0.50, 1.00, m.matSteel);

      // Terrace
      b.addBox(1.80, 9.20, 0.73, 1.00, 2.00, 0.05, m.matWoodLight);
      b.addBox(0.90, 5.80, 0.02, 0.85, 2.00, 0.42, m.matFabricBeige);
      b.addBox(2.60, 11.95, 0.02, 1.80, 0.60, 0.88, m.matWhiteGloss);   // Outdoor kitchen
      b.addPlanter(0.60, 16.70);
      b.addPlanter(0.60, 0.60);
    }
  },

  // -----------------------------------------------------------------------
  // APARTMENT 9: T-P6.5F — penthouse, 6.5 rooms
  // Source: blueprints/site/Shmurat-Almogim-Haifa-T-P6.5F-Apartment.pdf (MARKETING sheet, ≈55 px/m
  // at 1600 px). ±10 cm. NOTE: this sheet's north arrow points to the page's LEFT, so the model
  // is authored in the page frame with northDeg 270: the ≈153 m² L-terrace (+ pool) wraps the
  // page-left (= true North) and page-bottom (= true West) sides.
  // -----------------------------------------------------------------------,

  'T-P6.5F': {
    title: 'Penthouse T-P6.5F · 6.5 Rooms',
    subtitle: '≈153 m² terrace (N + W) + pool · approx. (marketing sheet)',
    transform: { mirrorX: false, axisW: 23.45, northDeg: 0 },
    balconyDir: 270,
    blueprint: { url: 'blueprints/site/Shmurat-Almogim-Haifa-T-P6.5F-Apartment.pdf', page: 1 },
    variants: [
      { id: '3C-6',  label: '3C · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P6.5F-Apartment.pdf', transform: { northDeg: 0 } },
      { id: 'C14-6', label: 'C14 · floor 6', file: 'Shmurat-Almogim-Haifa-T-P6.5F-Apartment.pdf', transform: { northDeg: 0 } },
      { id: '11C-5', label: '11C · floor 5', file: 'Shmurat-Almogim-Haifa-T-P6.5F-Apartment.pdf', transform: { northDeg: 270 } }
    ],
    center: { x: 11.7, yp: 8.2 },
    dollhouseCam: [22.0, 24.0, 6.0],
    topdownY: 30,
    fpsStart: [10.3, 1.60, -8.0],
    rooms: [
      { id: 'living',   name: 'Living / Dining / Kitchen', dim: '10.65 × 6.65 m', x: 9.50, yp: 6.20, cam: [14.5, 1.6, -5.0], look: [8.0, 1.2, -6.5],  quick: true },
      { id: 'terrace',  name: 'Terrace + Pool',  dim: '≈153 m²',       x: 2.80, yp: 7.50,  cam: [4.6, 1.6, -3.0],   look: [2.7, 1.0, -12.0],  quick: true },
      { id: 'bedA',     name: 'Bedroom (en-suite)', dim: '3.80 × 2.95 m', x: 15.00, yp: 9.60, cam: [14.4, 1.6, -8.2], look: [15.4, 1.0, -10.8], quick: true },
      { id: 'bathA',    name: 'En-suite Bath',   dim: '1.95 × 1.80 m',  x: 12.70, yp: 9.80,  cam: [13.0, 1.6, -9.3],  look: [12.2, 1.0, -10.2], quick: false },
      { id: 'guestwc',  name: 'Guest WC',        dim: '1.10 × 1.70 m',  x: 17.70, yp: 8.20,  cam: [18.2, 1.6, -8.2],  look: [17.2, 1.0, -8.2],  quick: false },
      { id: 'mainbath', name: 'Main Bath',       dim: '2.60 × 1.70 m',  x: 17.70, yp: 10.30, cam: [18.2, 1.6, -10.3], look: [17.2, 1.0, -10.3], quick: false },
      { id: 'service',  name: 'Laundry',         dim: '1.55 × 1.70 m',  x: 17.70, yp: 12.50, cam: [18.2, 1.6, -12.5], look: [17.2, 1.0, -12.5], quick: false },
      { id: 'mamad',    name: 'Mamad / Bedroom', dim: '2.72 × 3.20 m',  x: 20.40, yp: 15.00, cam: [19.4, 1.6, -14.0], look: [21.0, 1.0, -15.8], quick: true },
      { id: 'bed2',     name: 'Bedroom 2',       dim: '1.95 × 3.15 m',  x: 21.50, yp: 12.30, cam: [20.3, 1.6, -12.3], look: [22.6, 1.0, -12.3], quick: true },
      { id: 'bed3',     name: 'Bedroom 3',       dim: '3.25 × 2.75 m',  x: 21.50, yp: 9.90,  cam: [20.3, 1.6, -9.9],  look: [22.6, 1.0, -9.9],  quick: true },
      { id: 'master',   name: 'Master Bed',      dim: '3.15 × 3.85 m',  x: 21.50, yp: 4.70,  cam: [20.3, 1.6, -6.0],  look: [22.4, 1.0, -4.2],  quick: true },
      { id: 'mbath',    name: 'Master Bath',     dim: '1.80 × 1.80 m',  x: 22.20, yp: 7.30,  cam: [21.6, 1.6, -7.3],  look: [22.8, 1.0, -7.3],  quick: false },
      { id: 'bed4',     name: 'Bedroom 4',       dim: '3.20 × 2.75 m',  x: 17.50, yp: 4.70,  cam: [17.5, 1.6, -6.0],  look: [17.5, 1.0, -3.6],  quick: true }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.00, 0.00, 5.55, 16.50, m.matDeck, 0.0);           // Terrace (page-left strip)
      b.addFloorRect(5.55, 0.00, 23.45, 2.91, m.matDeck, 0.0);           // Terrace (page-bottom strip)
      b.addFloorRect(1.55, 10.15, 3.90, 14.96, m.matBathTile, 0.006);    // Pool basin
      b.addFloorRect(5.91, 3.15, 16.27, 8.80, m.matPorcelain, 0.015);    // Living / dining / kitchen
      b.addFloorRect(5.91, 8.80, 8.64, 9.87, m.matPorcelain, 0.015);     // Dining nook
      b.addFloorRect(16.27, 6.42, 19.82, 7.60, m.matPorcelain, 0.015);   // Hall
      b.addFloorRect(18.65, 7.60, 19.82, 13.40, m.matPorcelain, 0.015);  // Corridor
      b.addFloorRect(11.82, 7.69, 16.45, 8.78, m.matOak, 0.016);         // Bedroom A (wardrobe zone)
      b.addFloorRect(13.73, 8.78, 16.45, 11.42, m.matOak, 0.016);        // Bedroom A
      b.addFloorRect(16.45, 3.15, 18.55, 6.33, m.matOak, 0.016);         // Bed 4
      b.addFloorRect(19.82, 3.15, 23.18, 6.33, m.matOak, 0.016);         // Master
      b.addFloorRect(19.82, 6.42, 21.20, 8.20, m.matOak, 0.016);         // Master dressing
      b.addFloorRect(19.92, 8.51, 23.18, 11.24, m.matOak, 0.016);        // Bed 3
      b.addFloorRect(19.92, 11.42, 23.18, 13.24, m.matOak, 0.016);       // Bed 2
      b.addFloorRect(18.73, 13.51, 22.00, 16.42, m.matOak, 0.016);       // Mamad
      b.addFloorRect(11.82, 8.87, 13.55, 10.69, m.matBathTile, 0.017);   // En-suite A
      b.addFloorRect(16.82, 7.69, 18.55, 8.78, m.matBathTile, 0.017);    // Guest WC
      b.addFloorRect(16.82, 8.96, 18.55, 11.60, m.matBathTile, 0.017);   // Main bath
      b.addFloorRect(16.82, 11.78, 18.55, 13.33, m.matBathTile, 0.017);  // Laundry
      b.addFloorRect(16.73, 13.42, 18.55, 16.42, m.matBathTile, 0.005);  // Technical room
      b.addFloorRect(21.27, 6.42, 23.18, 8.20, m.matBathTile, 0.017);    // Master bath

      // Pool water + terrace edges
      b.addBox(2.72, 12.55, 0.0, 2.35, 4.81, 0.06, m.matGlass, b.archGroup);
      b.addRailing(0.04, 0.04, 0.04, 16.46, 1.05);
      b.addRailing(0.04, 16.46, 5.55, 16.46, 1.05);
      b.addRailing(0.04, 0.04, 23.41, 0.04, 1.05);
      b.addRailing(23.41, 0.04, 23.41, 2.91, 1.05);
      b.addWall(5.55, 9.96, 5.55, 16.50, 0.15);

      // Exterior walls
      b.addWall(5.73, 2.98, 5.73, 9.96, 0.22, {                        // Living glass (page-left)
        openings: [
          { offset: 0.55, width: 2.70, sill: 0.0, height: 2.21, type: 'sliding_door' },
          { offset: 4.10, width: 2.40, sill: 0.0, height: 2.21, type: 'sliding_door' }
        ]
      });
      b.addWall(5.55, 3.05, 23.45, 3.05, 0.22, {                       // Page-bottom wall
        openings: [
          { offset: 5.25, width: 1.20, sill: 0.0, height: 2.21, type: 'sliding_door' },  // Living
          { offset: 7.85, width: 0.70, sill: 1.05, height: 1.15, type: 'window' },       // Kitchen
          { offset: 11.65, width: 1.10, sill: 1.05, height: 1.15, type: 'window' },      // Bed 4
          { offset: 14.45, width: 2.00, sill: 0.0, height: 2.21, type: 'sliding_door' }  // Master
        ]
      });
      b.addWall(5.55, 9.96, 8.64, 9.96, 0.22);                         // Dining nook (page-top)
      b.addWall(8.64, 8.87, 8.64, 9.96, 0.22);
      b.addWall(8.64, 8.87, 11.72, 8.87, 0.22, {                       // Entry
        openings: [{ offset: 1.09, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: 1 }]
      });
      b.addWall(11.72, 8.87, 11.72, 10.78, 0.22);
      b.addWall(11.72, 10.78, 13.65, 10.78, 0.22);
      b.addWall(13.65, 10.78, 13.65, 11.52, 0.22);
      b.addWall(13.65, 11.52, 16.70, 11.52, 0.22, {
        openings: [{ offset: 1.25, width: 1.20, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(16.65, 11.52, 16.65, 16.55, 0.22);
      b.addWall(16.65, 16.55, 22.15, 16.55, 0.22);
      b.addWall(22.10, 13.38, 22.10, 16.55, 0.22);
      b.addWall(22.10, 13.38, 23.45, 13.38, 0.22);
      b.addWall(23.32, 2.91, 23.32, 13.38, 0.22, {                     // Page-right wall: windows
        openings: [
          { offset: 0.90, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },  // Master
          { offset: 3.65, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },  // Master bath
          { offset: 6.30, width: 1.20, sill: 1.05, height: 1.15, type: 'window' },  // Bed 3
          { offset: 8.70, width: 1.00, sill: 1.05, height: 1.15, type: 'window' }   // Bed 2
        ]
      });

      // Mamad (0.28) inside the North-East corner
      b.addWall(18.59, 13.37, 22.14, 13.37, 0.28, {
        isMamad: true,
        openings: [{ offset: 0.30, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }]
      });
      b.addWall(18.59, 16.42, 21.30, 16.42, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.20, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });
      b.addWall(18.59, 13.23, 18.59, 16.56, 0.28, { isMamad: true });

      // Interior partitions
      b.addWall(11.72, 7.60, 16.65, 7.60, 0.10);                       // Living | bedroom A
      b.addWall(13.65, 7.60, 13.65, 10.78, 0.10, {                     // Bedroom A | en-suite
        openings: [{ offset: 1.50, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(16.36, 3.15, 16.36, 7.60, 0.10, {                      // Living | Bed 4 / bedroom A door
        openings: [{ offset: 3.40, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(16.36, 6.38, 18.60, 6.38, 0.10, {                      // Bed 4 door
        openings: [{ offset: 1.20, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(18.60, 3.15, 18.60, 6.38, 0.10);
      b.addWall(19.82, 3.15, 19.82, 13.38, 0.10, {                     // Corridor East: doors
        openings: [
          { offset: 3.45, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 }, // Dressing
          { offset: 6.35, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 }, // Bed 3
          { offset: 8.45, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: -1 }  // Bed 2
        ]
      });
      b.addWall(19.82, 6.38, 23.32, 6.38, 0.10, {                      // Master | dressing + bath
        openings: [{ offset: 0.30, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(21.23, 6.38, 21.23, 8.30, 0.10, {
        openings: [{ offset: 0.50, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(19.82, 8.36, 23.32, 8.36, 0.10);
      b.addWall(19.82, 11.33, 23.32, 11.33, 0.10);
      b.addWall(18.60, 7.60, 18.60, 13.38, 0.10, {                     // Corridor West: doors
        openings: [
          { offset: 0.15, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Guest WC
          { offset: 1.65, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 },  // Main bath
          { offset: 4.40, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }   // Laundry
        ]
      });
      b.addWall(16.65, 8.87, 18.60, 8.87, 0.10);
      b.addWall(16.65, 11.69, 18.60, 11.69, 0.10);
      b.addWall(16.65, 13.38, 18.60, 13.38, 0.10, {                    // Laundry | technical
        openings: [{ offset: 0.50, width: 0.80, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });

      // Ceiling
      b.addCeilingRect(5.55, 2.91, 23.45, 8.87);
      b.addCeilingRect(11.72, 8.87, 23.45, 13.38);
      b.addCeilingRect(16.65, 13.38, 22.15, 16.55);
      b.addCeilingRect(5.55, 8.87, 8.64, 9.96);

      // Furniture — kitchen (South counter, island), dining, living
      b.addBox(14.30, 3.50, 0.02, 3.90, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(14.30, 3.50, 0.90, 3.92, 0.62, 0.04, m.matCounter);
      b.addBox(13.45, 3.51, 0.945, 0.60, 0.50, 0.015, m.matDarkScreen);
      b.addBox(14.95, 3.51, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(15.80, 5.80, 0.02, 0.85, 1.10, 2.10, m.matWhiteGloss);   // Tall units / fridge
      b.addBox(12.72, 4.95, 0.02, 0.72, 2.35, 0.90, m.matWhiteGloss);   // Island
      b.addBox(12.72, 4.95, 0.92, 0.76, 2.39, 0.04, m.matCounter);
      b.addBox(7.45, 7.40, 0.73, 1.00, 2.20, 0.05, m.matWoodLight);     // Dining (N–S)
      for (const cyp of [6.70, 7.40, 8.10]) {
        b.addBox(6.75, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(8.15, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }
      b.addBox(9.60, 6.10, 0.02, 2.10, 0.85, 0.40, m.matFabricGrey);    // Sofa
      b.addBox(9.60, 4.80, 0.02, 1.10, 0.70, 0.36, m.matWoodDark);
      b.addBox(9.60, 3.40, 0.02, 3.40, 0.42, 0.45, m.matWoodLight);     // TV unit
      b.addBox(9.60, 3.30, 0.95, 1.60, 0.06, 0.85, m.matDarkScreen);

      // Bedrooms + baths
      b.addBed(15.10, 10.30, 1.60, 2.00, 'north');
      b.addBed(17.00, 4.40, 0.90, 1.90, 'south');
      b.addBed(22.20, 4.70, 1.60, 2.00, 'east');
      b.addBed(22.30, 9.90, 0.90, 1.90, 'east');
      b.addBed(22.30, 12.30, 0.90, 1.90, 'east');
      b.addBed(20.40, 15.80, 0.90, 1.90, 'east');
      b.addToilet(13.20, 10.30, -Math.PI / 2);
      b.addToilet(17.20, 8.40, Math.PI / 2);
      b.addBox(17.70, 9.40, 0.02, 1.60, 0.70, 0.52, m.matWhiteGloss);   // Tub
      b.addToilet(17.20, 11.00, Math.PI / 2);
      b.addBox(17.20, 12.70, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(17.20, 13.15, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(17.70, 15.60, 0.30, 0.55, 0.55, 1.00, m.matSteel);       // Water heater
      b.addToilet(22.70, 7.80, 0);

      // Terrace
      b.addBox(13.80, 1.30, 0.73, 2.40, 1.00, 0.05, m.matWoodLight);    // Outdoor dining
      b.addBox(16.20, 2.40, 0.02, 1.80, 0.60, 0.88, m.matWhiteGloss);   // Outdoor kitchen
      b.addBox(1.70, 3.50, 0.02, 0.85, 2.20, 0.42, m.matFabricBeige);
      b.addPlanter(0.60, 16.00);
      b.addPlanter(0.60, 0.60);
      b.addPlanter(22.90, 0.60);
    }
  },

  // -----------------------------------------------------------------------
  // APARTMENT 10: T-T5.5J — 5.5 rooms, 133.4 m² + 34.8 m² covered South balcony (11.05 × 2.65)
  // Source: 3C floors 2–3 sales sheet 1:50 (north-up). x = 0 at the living room's West inner face,
  // yp = 0 at the South inner face. West: living + kitchen (entry on the West); centre: bath column
  // (laundry, bath, guest WC) + corridor; East: Bed 4, Bed 3, master suite (SE); Mamad (N) with a
  // lowered technical ledge. 11C = the same plan rotated 90° (balcony West).
  // -----------------------------------------------------------------------,

  'T-P5E': {
    title: 'Penthouse T-P5E · 5 Rooms',
    subtitle: '≈58.7 m² terrace + pool · approx. (marketing sheet)',
    transform: { mirrorX: false, axisW: 24.43, northDeg: 0 },
    balconyDir: 270,
    blueprint: { url: 'blueprints/site/Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', page: 1 },
    variants: [
      { id: '2B-6',  label: '2B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: {} },
      { id: '4B-6',  label: '4B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { northDeg: 90 } },
      { id: '5B-6',  label: '5B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { northDeg: 180 } },
      { id: '6B-6',  label: '6B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { mirrorX: true, northDeg: 90 } },
      { id: '8B-6',  label: '8B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { mirrorX: true } },
      { id: '9B-6',  label: '9B · floor 6',  file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { northDeg: 90 } },
      { id: '10B-6', label: '10B · floor 6', file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: {} },
      { id: '12B-6', label: '12B · floor 6', file: 'Shmurat-Almogim-Haifa-T-P5E-Apartment.pdf', transform: { mirrorX: true, northDeg: 180 } }
    ],
    center: { x: 12.2, yp: 7.4 },
    dollhouseCam: [20.0, 24.0, 6.0],
    topdownY: 30,
    fpsStart: [12.0, 1.60, -3.0],
    rooms: [
      { id: 'living',  name: 'Living / Dining / Kitchen', dim: '7.20 × 6.62 m', x: 11.60, yp: 3.00, cam: [14.5, 1.6, -2.0], look: [9.0, 1.2, -4.5], quick: true },
      { id: 'terrace', name: 'Terrace + Pool',   dim: '≈58.7 m²',      x: 3.90, yp: 2.00,  cam: [6.8, 1.6, -1.5],   look: [2.0, 1.0, -5.0],   quick: true },
      { id: 'master',  name: 'Master Bedroom',   dim: '4.00 × 3.30 m', x: 17.40, yp: 13.20, cam: [18.4, 1.6, -11.0], look: [16.4, 1.0, -13.6], quick: true },
      { id: 'mbath',   name: 'Master Bath',      dim: '1.80 × 1.80 m', x: 16.30, yp: 10.40, cam: [16.8, 1.6, -10.0], look: [15.8, 1.0, -10.6], quick: false },
      { id: 'bed2',    name: 'Bedroom 2',        dim: '3.03 × 2.80 m', x: 17.70, yp: 5.40,  cam: [17.7, 1.6, -6.4],  look: [17.4, 1.0, -4.3],  quick: true },
      { id: 'bed3',    name: 'Bedroom 3 (en-suite)', dim: '3.27 × 2.95 m', x: 22.40, yp: 8.20, cam: [21.4, 1.6, -9.0], look: [23.4, 1.0, -7.4], quick: true },
      { id: 'bath3',   name: 'En-suite Bath',    dim: '1.60 × 1.80 m', x: 19.80, yp: 7.40,  cam: [19.8, 1.6, -7.9],  look: [19.8, 1.0, -6.9],  quick: false },
      { id: 'mamad',   name: 'Mamad / Bedroom',  dim: '2.72 × 3.30 m', x: 22.40, yp: 11.40, cam: [21.4, 1.6, -11.0], look: [23.4, 1.0, -12.0], quick: true },
      { id: 'bath',    name: 'Main Bath',        dim: '2.30 × 2.30 m', x: 19.90, yp: 14.00, cam: [20.0, 1.6, -13.4], look: [19.9, 1.0, -14.6], quick: false },
      { id: 'service', name: 'Laundry',          dim: '1.60 × 1.40 m', x: 21.90, yp: 14.00, cam: [21.9, 1.6, -13.5], look: [21.9, 1.0, -14.6], quick: false },
      { id: 'guestwc', name: 'Guest WC',         dim: '1.70 × 1.10 m', x: 17.30, yp: 7.60,  cam: [17.3, 1.6, -8.8],  look: [17.3, 1.0, -7.4],  quick: false }
    ],
    build(b, m) {
      // Floors
      b.addFloorRect(0.00, -0.08, 7.87, 6.80, m.matDeck, 0.0);           // Terrace
      b.addFloorRect(0.82, 3.85, 5.08, 5.98, m.matBathTile, 0.006);      // Pool basin
      b.addFloorRect(8.03, 0.00, 15.25, 6.64, m.matPorcelain, 0.015);    // Living / dining / kitchen
      b.addFloorRect(15.25, 3.93, 16.31, 9.55, m.matPorcelain, 0.015);   // Passage
      b.addFloorRect(16.31, 8.30, 20.55, 9.55, m.matPorcelain, 0.015);   // Hall
      b.addFloorRect(19.52, 9.55, 20.52, 13.10, m.matPorcelain, 0.015);  // Corridor
      b.addFloorRect(15.41, 11.40, 19.42, 14.84, m.matOak, 0.016);       // Master
      b.addFloorRect(17.30, 9.60, 19.42, 11.40, m.matOak, 0.016);
      b.addFloorRect(16.36, 3.98, 19.19, 6.92, m.matOak, 0.016);         // Bed 2
      b.addFloorRect(20.60, 6.64, 24.32, 9.79, m.matOak, 0.016);         // Bed 3
      b.addFloorRect(20.80, 10.05, 24.10, 12.77, m.matOak, 0.016);       // Mamad
      b.addFloorRect(15.41, 9.60, 17.20, 11.30, m.matBathTile, 0.017);   // Master bath
      b.addFloorRect(16.36, 7.02, 18.20, 8.20, m.matBathTile, 0.017);    // Guest WC
      b.addFloorRect(19.29, 6.64, 20.44, 8.23, m.matBathTile, 0.017);    // En-suite bath
      b.addFloorRect(18.85, 13.20, 21.05, 14.84, m.matBathTile, 0.017);  // Main bath
      b.addFloorRect(21.15, 13.20, 22.70, 14.84, m.matBathTile, 0.017);  // Laundry
      b.addFloorRect(22.80, 13.20, 24.32, 14.84, m.matBathTile, 0.005);  // Technical ledge

      // Pool + terrace edges
      b.addBox(2.95, 4.92, 0.0, 4.26, 2.13, 0.06, m.matGlass, b.archGroup);
      b.addRailing(0.04, -0.06, 0.04, 6.78, 1.05);
      b.addRailing(0.04, -0.06, 7.87, -0.06, 1.05);
      b.addRailing(0.04, 6.78, 7.87, 6.78, 1.05);

      // Exterior walls
      b.addWall(7.95, -0.11, 7.95, 6.75, 0.22, {                       // West glass (terrace)
        openings: [
          { offset: 0.77, width: 2.37, sill: 0.0, height: 2.21, type: 'sliding_door' },
          { offset: 3.63, width: 2.30, sill: 0.0, height: 2.21, type: 'sliding_door' }
        ]
      });
      b.addWall(7.84, -0.11, 15.36, -0.11, 0.22, {                     // South
        openings: [{ offset: 5.19, width: 1.40, sill: 0.0, height: 2.21, type: 'sliding_door' }]
      });
      b.addWall(15.36, -0.11, 15.36, 3.93, 0.22, {                     // East of dining
        openings: [{ offset: 0.52, width: 2.40, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(15.25, 3.88, 19.35, 3.88, 0.22, {                      // South of Bed 2
        openings: [{ offset: 1.88, width: 1.40, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(19.35, 3.88, 19.35, 6.56, 0.22);
      b.addWall(19.24, 6.56, 24.54, 6.56, 0.22, {                      // South of Bed 3 + bath
        openings: [
          { offset: 1.09, width: 0.60, sill: 1.05, height: 1.15, type: 'window' },
          { offset: 2.89, width: 1.40, sill: 1.05, height: 1.15, type: 'window' }
        ]
      });
      b.addWall(24.43, 6.56, 24.43, 9.77, 0.22, {                      // East
        openings: [{ offset: 0.65, width: 1.40, sill: 1.05, height: 1.15, type: 'window' }]
      });
      b.addWall(24.43, 13.05, 24.43, 15.06, 0.22);
      b.addWall(15.19, 14.95, 24.54, 14.95, 0.22, {                    // North
        openings: [
          { offset: 2.02, width: 1.15, sill: 1.05, height: 1.15, type: 'window' },  // Master
          { offset: 5.14, width: 0.65, sill: 1.05, height: 1.15, type: 'window' }   // Bath
        ]
      });
      b.addWall(15.30, 6.64, 15.30, 15.06, 0.22);                      // West of master wing
      b.addWall(7.84, 6.75, 15.41, 6.75, 0.22, {                       // Kitchen North: entry
        openings: [{ offset: 6.00, width: 1.00, sill: 0.0, height: 2.10, type: 'entry_door', swing: -1 }]
      });

      // Mamad (0.28)
      b.addWall(20.52, 9.91, 24.38, 9.91, 0.28, { isMamad: true });
      b.addWall(20.52, 12.91, 24.38, 12.91, 0.28, { isMamad: true });
      b.addWall(20.66, 9.77, 20.66, 13.05, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.60, width: 0.80, sill: 0.0, height: 2.05, type: 'blast_door', swing: 1 }]
      });
      b.addWall(24.24, 9.77, 24.24, 13.05, 0.28, {
        isMamad: true,
        openings: [{ offset: 1.21, width: 1.00, sill: 1.10, height: 1.00, type: 'blast_window' }]
      });

      // Interior partitions
      b.addWall(15.30, 9.55, 19.47, 9.55, 0.10, {                      // Master South: door
        openings: [{ offset: 2.16, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(17.25, 9.55, 17.25, 11.35, 0.10);
      b.addWall(15.30, 11.35, 17.25, 11.35, 0.10, {                    // Master bath door
        openings: [{ offset: 1.09, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(19.47, 9.55, 19.47, 13.15, 0.10);
      b.addWall(18.80, 13.15, 18.80, 14.95, 0.10);
      b.addWall(18.80, 13.15, 22.75, 13.15, 0.10, {                    // Main bath door
        openings: [{ offset: 0.79, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(21.10, 13.15, 21.10, 14.95, 0.10, {                    // Bath | laundry
        openings: [{ offset: 0.20, width: 0.60, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(22.75, 13.15, 22.75, 14.95, 0.10, {                    // Laundry | ledge
        openings: [{ offset: 0.60, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(20.55, 9.84, 24.43, 9.84, 0.10);
      b.addWall(20.55, 8.28, 20.55, 9.84, 0.10, {                      // Bed 3 door
        openings: [{ offset: 0.30, width: 0.75, sill: 0.0, height: 2.10, type: 'door', swing: 1 }]
      });
      b.addWall(20.49, 6.56, 20.49, 8.28, 0.10, {                      // En-suite bath door
        openings: [{ offset: 0.70, width: 0.65, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(19.24, 8.28, 20.55, 8.28, 0.10);
      b.addWall(19.24, 3.93, 19.24, 8.28, 0.10);
      b.addWall(16.31, 3.93, 16.31, 8.25, 0.10);                       // Passage | Bed 2 + WC
      b.addWall(16.31, 6.97, 19.24, 6.97, 0.10, {                      // Bed 2 door
        openings: [{ offset: 1.95, width: 0.70, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(16.31, 8.25, 18.25, 8.25, 0.10, {                      // Guest WC door
        openings: [{ offset: 0.74, width: 0.62, sill: 0.0, height: 2.10, type: 'door', swing: -1 }]
      });
      b.addWall(18.25, 6.97, 18.25, 8.25, 0.10);

      // Ceiling
      b.addCeilingRect(7.84, -0.11, 15.36, 6.75);
      b.addCeilingRect(15.30, 3.88, 24.54, 15.06);

      // Kitchen (North run + island), lounge, dining
      b.addBox(10.80, 6.33, 0.02, 5.40, 0.60, 0.88, m.matWhiteGloss);
      b.addBox(10.80, 6.33, 0.90, 5.42, 0.62, 0.04, m.matCounter);
      b.addBox(9.50, 6.34, 0.945, 0.60, 0.50, 0.015, m.matDarkScreen);
      b.addBox(11.10, 6.34, 0.93, 0.50, 0.45, 0.03, m.matSteel);
      b.addBox(13.20, 6.30, 0.02, 0.90, 0.65, 2.10, m.matSteel);        // Fridge
      b.addBox(10.40, 4.68, 0.02, 2.35, 0.55, 0.90, m.matWhiteGloss);   // Island
      b.addBox(10.40, 4.68, 0.92, 2.39, 0.59, 0.04, m.matCounter);
      b.addBox(10.40, 3.20, 0.02, 2.10, 0.85, 0.40, m.matFabricGrey);   // Sofa
      b.addBox(10.40, 1.80, 0.02, 1.00, 0.70, 0.36, m.matWoodDark);
      b.addBox(9.00, 1.30, 0.02, 0.75, 0.75, 0.40, m.matFabricGrey);
      b.addBox(11.80, 1.30, 0.02, 0.75, 0.75, 0.40, m.matFabricGrey);
      b.addBox(10.30, 0.20, 0.02, 4.40, 0.30, 0.45, m.matWoodLight);    // TV unit
      b.addBox(13.95, 1.70, 0.73, 0.90, 2.60, 0.05, m.matWoodLight);    // Dining for 8
      for (const cyp of [0.75, 1.40, 2.05, 2.70]) {
        b.addBox(13.30, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
        b.addBox(14.60, cyp, 0.02, 0.42, 0.42, 0.45, m.matFabricGrey);
      }

      // Bedrooms
      b.addBed(16.30, 13.60, 1.60, 2.00, 'west');
      b.addBox(18.95, 11.70, 0.02, 0.55, 3.20, 2.25, m.matWhiteGloss);
      b.addBed(17.20, 4.90, 0.90, 1.90, 'west');
      b.addBox(16.90, 6.65, 0.02, 1.80, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(23.30, 7.90, 1.40, 2.00, 'east');
      b.addBox(22.40, 9.55, 0.02, 3.40, 0.55, 2.25, m.matWhiteGloss);
      b.addBed(23.30, 10.60, 0.90, 1.90, 'east');
      b.addBox(22.30, 12.50, 0.02, 2.40, 0.55, 2.10, m.matWhiteGloss);

      // Baths + laundry
      b.addToilet(16.10, 9.95, Math.PI);
      b.addToilet(17.80, 7.55, -Math.PI / 2);
      b.addToilet(20.05, 6.95, Math.PI);
      b.addBox(19.20, 14.00, 0.02, 0.70, 1.60, 0.52, m.matWhiteGloss);  // Tub
      b.addToilet(20.70, 14.50, 0);
      b.addBox(21.55, 14.50, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(22.20, 14.50, 0.02, 0.60, 0.60, 0.85, m.matWhiteGloss);
      b.addBox(23.80, 14.40, 0.30, 0.55, 0.55, 1.00, m.matSteel);       // Water heater

      // Terrace
      b.addBox(6.70, 1.10, 0.73, 2.40, 1.00, 0.05, m.matWoodLight);     // Outdoor dining
      b.addBox(6.80, 6.33, 0.02, 1.80, 0.60, 0.88, m.matWhiteGloss);    // Outdoor kitchen
      b.addBox(3.40, 2.20, 0.02, 0.85, 2.00, 0.42, m.matFabricBeige);
      b.addPlanter(0.60, 0.60);
      b.addPlanter(0.60, 2.40);
    }
  },

  // -----------------------------------------------------------------------
  // APARTMENT 14: T-T4.5C — 4.5 rooms, 114.5 m² + 23.4 m² covered West balcony (2.90 × 6.75)
  // Source: A1 floors 5–7 sales sheet 1:50 (north-up); A1 8–16 and A7 5–15 are the same plan.
  // x = 0 at the living room's West inner face (balcony glass), yp = 0 at its South inner face.
  // Living/kitchen 8.90 × 3.95 along the South (entry SE); Bed 4 above it opening to the balcony;
  // master suite NW over the balcony; Bed 2 (half room) + Mamad along the North; bath + laundry
  // column and a lowered technical ledge on the East.
  // -----------------------------------------------------------------------
};
