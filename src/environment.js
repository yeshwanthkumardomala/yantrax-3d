import * as THREE from 'three';

export class Environment {
  constructor(scene, physicsWorld = null) {
    this.scene = scene;
    this.physicsWorld = physicsWorld;
    this.colliders = [];
    this.ramps = [];
    this.platforms = [];
    this.torches = [];
    this.banners = [];
    this.currentLevel = 'hampi';
    this.timeOfDay = 'day';
    this.chargerPosition = new THREE.Vector3(0, 0, 0);

    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);

    this.lightingGroup = new THREE.Group();
    this.scene.add(this.lightingGroup);

    this.buildLevel('hampi');
    this.applyLighting(this.timeOfDay);
  }

  setPhysicsWorld(pw) {
    this.physicsWorld = pw;
  }

  clearEnvironment() {
    this.colliders = [];
    this.ramps = [];
    this.platforms = [];
    this.torches = [];
    this.banners = [];

    if (this.physicsWorld) {
      this.physicsWorld.clearDynamicBodies();
    }

    while (this.envGroup.children.length > 0) {
      const obj = this.envGroup.children[0];
      this.envGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    }
  }

  buildLevel(levelId) {
    this.clearEnvironment();
    this.currentLevel = levelId;

    if (levelId === 'hampi') {
      this.buildHampiCourtyard();
    } else if (levelId === 'ajanta') {
      this.buildAjantaCaves();
    } else if (levelId === 'nalanda') {
      this.buildNalandaLibrary();
    }

    this.createSolarChargingStation();
    this.spawnDynamicPhysicsObjects(levelId);
    this.applyLighting(this.timeOfDay);
  }

  // ==========================================
  // TERRAIN ELEVATION & RAMP MATH
  // ==========================================

  getTerrainHeight(x, z) {
    let maxHeight = 0;

    // Check elevated platforms
    for (const plat of this.platforms) {
      if (
        x >= plat.minX && x <= plat.maxX &&
        z >= plat.minZ && z <= plat.maxZ
      ) {
        maxHeight = Math.max(maxHeight, plat.height);
      }
    }

    // Check sloped ramps
    for (const ramp of this.ramps) {
      if (
        x >= ramp.minX && x <= ramp.maxX &&
        z >= ramp.minZ && z <= ramp.maxZ
      ) {
        let t = 0;
        if (ramp.axis === 'z') {
          t = (z - ramp.startZ) / (ramp.endZ - ramp.startZ);
        } else {
          t = (x - ramp.startX) / (ramp.endX - ramp.startX);
        }
        t = THREE.MathUtils.clamp(t, 0, 1);
        const rampHeight = THREE.MathUtils.lerp(ramp.startHeight, ramp.endHeight, t);
        maxHeight = Math.max(maxHeight, rampHeight);
      }
    }

    return maxHeight;
  }

  getTerrainNormal(x, z) {
    const eps = 0.4;
    const hL = this.getTerrainHeight(x - eps, z);
    const hR = this.getTerrainHeight(x + eps, z);
    const hD = this.getTerrainHeight(x, z - eps);
    const hU = this.getTerrainHeight(x, z + eps);

    const normal = new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
    return normal;
  }

  addPlatform(x, z, width, depth, height, mat) {
    const geo = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, height / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.envGroup.add(mesh);

    this.platforms.push({
      minX: x - width / 2,
      maxX: x + width / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2,
      height
    });
  }

  addRamp(startX, startZ, endX, endZ, width, startHeight, endHeight, axis = 'z', mat = null) {
    const length = axis === 'z' ? Math.abs(endZ - startZ) : Math.abs(endX - startX);
    const heightDiff = Math.abs(endHeight - startHeight);
    const hypot = Math.hypot(length, heightDiff);
    const angle = Math.atan2(endHeight - startHeight, length);

    const geo = new THREE.BoxGeometry(
      axis === 'z' ? width : hypot,
      0.35,
      axis === 'z' ? hypot : width
    );

    const rampMesh = new THREE.Mesh(geo, mat);
    const midX = (startX + endX) / 2;
    const midZ = (startZ + endZ) / 2;
    const midY = (startHeight + endHeight) / 2;

    rampMesh.position.set(midX, midY, midZ);
    if (axis === 'z') {
      rampMesh.rotation.x = -angle;
    } else {
      rampMesh.rotation.z = angle;
    }
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    this.envGroup.add(rampMesh);

    this.ramps.push({
      startX, startZ, endX, endZ,
      minX: Math.min(startX, endX) - (axis === 'z' ? width / 2 : 0),
      maxX: Math.max(startX, endX) + (axis === 'z' ? width / 2 : 0),
      minZ: Math.min(startZ, endZ) - (axis === 'x' ? width / 2 : 0),
      maxZ: Math.max(startZ, endZ) + (axis === 'x' ? width / 2 : 0),
      startHeight, endHeight, axis
    });
  }

  // ==========================================
  // LEVEL 1: HAMPI TEMPLE COURTYARD WITH RAMPS
  // ==========================================
  buildHampiCourtyard() {
    const groundGeo = new THREE.PlaneGeometry(90, 90, 45, 45);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xdfd3be, roughness: 0.75, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xbaa892, roughness: 0.65 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b0, roughness: 0.65, metalness: 0.2 });
    const carvedMat = new THREE.MeshStandardMaterial({ color: 0xa8967e, roughness: 0.5, metalness: 0.3 });

    // Raised Grand Temple Pavilion Terrace at North (Height: 2.2m)
    this.addPlatform(0, -28, 22, 16, 2.2, stoneMat);

    // North Incline Ramp Leading Up to Pavilion (Ascends from z=-14 to z=-20, Height: 0 to 2.2m)
    this.addRamp(0, -14, 0, -20, 6.0, 0.0, 2.2, 'z', pathMat);

    // East Elevated Look-Out Plinth (Height: 1.6m)
    this.addPlatform(26, 0, 14, 16, 1.6, stoneMat);
    // East Access Ramp
    this.addRamp(15, 0, 20, 0, 5.0, 0.0, 1.6, 'x', pathMat);

    // West Elevated Look-Out Plinth (Height: 1.6m)
    this.addPlatform(-26, 0, 14, 16, 1.6, stoneMat);
    // West Access Ramp
    this.addRamp(-15, 0, -20, 0, 5.0, 0.0, 1.6, 'x', pathMat);

    // Shrine Canopy on Top of Terrace
    const shrineRoof = new THREE.Mesh(new THREE.ConeGeometry(8, 4.5, 4), carvedMat);
    shrineRoof.rotation.y = Math.PI / 4;
    shrineRoof.position.set(0, 8.5, -28);
    shrineRoof.castShadow = true;
    this.envGroup.add(shrineRoof);

    // Grid helper
    const gridHelper = new THREE.GridHelper(80, 40, 0x3898ec, 0x8898aa);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    // Boundary walls
    this.createBoundaryWalls(0xc8bba6);

    // Temple Pillars
    const pillarPositions = [
      { x: -10, z: -10 }, { x: 10, z: -10 },
      { x: -10, z: 10 },  { x: 10, z: 10 },
      { x: -18, z: 26 },  { x: 18, z: 26 },
      { x: -7, z: -28, y: 2.2 }, { x: 7, z: -28, y: 2.2 } // Pillars on terrace
    ];

    pillarPositions.forEach(pos => {
      this.createTemplePillar(pos.x, pos.z, stoneMat, carvedMat, pos.y || 0);
    });

    // Flowing Temple Banners (Cloth simulation)
    this.createTempleBanners();

    // Trees
    this.createVegetation();
  }

  // ==========================================
  // LEVEL 2: AJANTA CAVES WITH ROCK RAMPS
  // ==========================================
  buildAjantaCaves() {
    const groundGeo = new THREE.PlaneGeometry(90, 90, 30, 30);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1a2130, roughness: 0.9, metalness: 0.2 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x222c3d, roughness: 0.85, metalness: 0.15 });

    // Rock-cut Central Stupa Tier Platform (Height: 1.8m)
    this.addPlatform(0, -26, 20, 16, 1.8, rockMat);
    this.addRamp(0, -13, 0, -18, 5.5, 0.0, 1.8, 'z', rockMat);

    // South Raised Meditation Terrace (Height: 1.4m)
    this.addPlatform(0, 26, 18, 14, 1.4, rockMat);
    this.addRamp(0, 14, 0, 19, 5.0, 0.0, 1.4, 'z', rockMat);

    const gridHelper = new THREE.GridHelper(80, 40, 0x00f0ff, 0x1e3a5f);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    this.createBoundaryWalls(0x151c28, 7.5);

    // Chaitya Pillars
    const pillarPositions = [
      { x: -14, z: -14 }, { x: 14, z: -14 },
      { x: -14, z: 14 },  { x: 14, z: 14 },
      { x: -24, z: 0 },   { x: 24, z: 0 }
    ];

    pillarPositions.forEach(pos => {
      this.createChaityaPillar(pos.x, pos.z, rockMat);
    });

    this.createWallTorches();
  }

  // ==========================================
  // LEVEL 3: NALANDA LIBRARY WITH CATWALKS
  // ==========================================
  buildNalandaLibrary() {
    const groundGeo = new THREE.PlaneGeometry(90, 90, 30, 30);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x8a3324, roughness: 0.55, metalness: 0.15 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    const brickMat = new THREE.MeshStandardMaterial({ color: 0x73291d, roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.7, metalness: 0.1 });
    const bookMat = new THREE.MeshStandardMaterial({ color: 0xdfb548, roughness: 0.6 });

    // Raised Library Mezzanine Platform (Height: 2.0m)
    this.addPlatform(0, -24, 26, 16, 2.0, brickMat);
    this.addRamp(0, -11, 0, -16, 6.0, 0.0, 2.0, 'z', woodMat);

    const gridHelper = new THREE.GridHelper(80, 40, 0xffb703, 0x5a2318);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    this.createBoundaryWalls(0x6b281d, 5.0);

    // Bookcases
    const shelfPositions = [
      { x: -16, z: -16, rot: 0 },
      { x: 16, z: -16, rot: 0 },
      { x: -16, z: 16, rot: 0 },
      { x: 16, z: 16, rot: 0 }
    ];

    shelfPositions.forEach(pos => {
      const shelf = new THREE.Group();
      shelf.position.set(pos.x, 0, pos.z);
      shelf.rotation.y = pos.rot;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.0, 1.2), woodMat);
      frame.position.y = 2.5;
      frame.castShadow = true;
      frame.receiveShadow = true;
      shelf.add(frame);

      for (let row = 0; row < 3; row++) {
        const bookRoll = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.4, 0.9), bookMat);
        bookRoll.position.set(0, 1.2 + row * 1.3, 0);
        shelf.add(bookRoll);
      }

      this.envGroup.add(shelf);
      this.colliders.push(new THREE.Box3().setFromObject(shelf));
    });
  }

  // ==========================================
  // DYNAMIC PUSHABLE PHYSICS OBJECTS
  // ==========================================
  spawnDynamicPhysicsObjects(levelId) {
    if (!this.physicsWorld) return;

    // 1. Excavation Wooden Crates (Mass: 1.5kg, pushable)
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0xa06d44,
      roughness: 0.8,
      metalness: 0.1
    });

    const cratePositions = [
      { x: -5, z: 4 }, { x: 5, z: 4 },
      { x: -8, z: -6 }, { x: 8, z: -6 },
      { x: -12, z: 8 }, { x: 12, z: 8 },
      { x: 3, z: 12 }, { x: -3, z: 12 }
    ];

    cratePositions.forEach((pos, i) => {
      const size = 0.9 + (i % 3) * 0.25;
      const crateMesh = new THREE.Mesh(
        new THREE.BoxGeometry(size, size, size),
        crateMat
      );
      crateMesh.position.set(pos.x, size / 2, pos.z);
      crateMesh.castShadow = true;
      crateMesh.receiveShadow = true;
      this.scene.add(crateMesh);

      this.physicsWorld.addRigidBody(crateMesh, {
        mass: 1.4,
        type: 'box',
        halfSize: new THREE.Vector3(size / 2, size / 2, size / 2),
        radius: size * 0.6,
        friction: 0.82,
        restitution: 0.3
      });
    });

    // 2. Ancient Pottery Jars / Terracotta Urns (Mass: 0.8kg, bouncy)
    const jarMat = new THREE.MeshStandardMaterial({
      color: 0xc86432,
      roughness: 0.6,
      metalness: 0.15
    });

    const jarPositions = [
      { x: -6, z: -2 }, { x: 6, z: -2 },
      { x: -4, z: 8 }, { x: 4, z: 8 },
      { x: 10, z: -10 }, { x: -10, z: -10 }
    ];

    jarPositions.forEach(pos => {
      const jarMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.45, 0.9, 12),
        jarMat
      );
      jarMesh.position.set(pos.x, 0.45, pos.z);
      jarMesh.castShadow = true;
      jarMesh.receiveShadow = true;
      this.scene.add(jarMesh);

      this.physicsWorld.addRigidBody(jarMesh, {
        mass: 0.8,
        type: 'cylinder',
        radius: 0.45,
        friction: 0.75,
        restitution: 0.45
      });
    });
  }

  createTemplePillar(x, z, stoneMat, carvedMat, baseY = 0) {
    const group = new THREE.Group();
    group.position.set(x, baseY, z);

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 2.0), carvedMat);
    base.position.y = 0.4;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 6.5, 16), stoneMat);
    shaft.position.y = 3.65;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 2.2), carvedMat);
    cap.position.y = 7.3;
    cap.castShadow = true;
    group.add(cap);

    this.envGroup.add(group);
    this.colliders.push(new THREE.Box3().setFromObject(group));
  }

  createChaityaPillar(x, z, chaityaMat) {
    const pGroup = new THREE.Group();
    pGroup.position.set(pos_x => pos_x, 0, pos_z => pos_z);
    pGroup.position.set(x, 0, z);

    const base = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), chaityaMat);
    base.position.y = 1.0;
    base.castShadow = true;
    pGroup.add(base);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 7.0, 8), chaityaMat);
    shaft.position.y = 4.0;
    shaft.castShadow = true;
    pGroup.add(shaft);

    const crystal = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65),
      new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00c8ff, emissiveIntensity: 0.9 })
    );
    crystal.position.y = 7.8;
    pGroup.add(crystal);

    this.envGroup.add(pGroup);
    this.colliders.push(new THREE.Box3().setFromObject(pGroup));
  }

  createTempleBanners() {
    const bannerPositions = [
      { x: -10, z: -10 }, { x: 10, z: -10 },
      { x: -10, z: 10 }, { x: 10, z: 10 }
    ];

    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xff6600, // Vibrant saffron
      side: THREE.DoubleSide,
      roughness: 0.7
    });

    bannerPositions.forEach(pos => {
      const bannerGeo = new THREE.PlaneGeometry(1.4, 4.2, 6, 12);
      const banner = new THREE.Mesh(bannerGeo, clothMat);
      banner.position.set(pos.x + 1.2, 5.0, pos.z);
      this.envGroup.add(banner);
      this.banners.push(banner);
    });
  }

  createBoundaryWalls(colorHex, height = 3.5) {
    const wallMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.7, metalness: 0.15 });

    const createWall = (x, z, width, depth) => {
      const geo = new THREE.BoxGeometry(width, height, depth);
      const wall = new THREE.Mesh(geo, wallMat);
      wall.position.set(x, height / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.envGroup.add(wall);
      this.colliders.push(new THREE.Box3().setFromObject(wall));
    };

    createWall(0, -42, 84, 3);
    createWall(0, 42, 84, 3);
    createWall(-42, 0, 3, 84);
    createWall(42, 0, 3, 84);
  }

  createWallTorches() {
    const torchPositions = [
      { x: -40, z: -20 }, { x: -40, z: 20 },
      { x: 40, z: -20 },  { x: 40, z: 20 },
      { x: -20, z: -40 }, { x: 20, z: -40 }
    ];

    torchPositions.forEach(pos => {
      const torch = new THREE.Group();
      torch.position.set(pos.x, 3.2, pos.z);

      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: 0x332211 })
      );
      torch.add(handle);

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.5, 8),
        new THREE.MeshBasicMaterial({ color: 0xff7700 })
      );
      flame.position.y = 0.5;
      torch.add(flame);

      const light = new THREE.PointLight(0xff8822, 1.8, 14, 1.5);
      light.position.y = 0.6;
      torch.add(light);

      this.envGroup.add(torch);
      this.torches.push({ light, flame, baseIntensity: 1.8 });
    });
  }

  createSolarChargingStation() {
    const chargerGroup = new THREE.Group();
    chargerGroup.position.copy(this.chargerPosition);

    const padGeo = new THREE.CylinderGeometry(2.8, 3.0, 0.25, 24);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x06d6a0,
      roughness: 0.25,
      metalness: 0.85,
      emissive: 0x06d6a0,
      emissiveIntensity: 0.4
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    chargerGroup.add(pad);

    const ringGeo = new THREE.RingGeometry(2.4, 2.8, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.26;
    chargerGroup.add(ring);

    const pylon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 3.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9 })
    );
    pylon.position.set(2.4, 1.9, 0);
    pylon.castShadow = true;
    chargerGroup.add(pylon);

    const beaconLight = new THREE.PointLight(0x06d6a0, 2.0, 10);
    beaconLight.position.set(2.4, 3.8, 0);
    chargerGroup.add(beaconLight);

    this.envGroup.add(chargerGroup);
  }

  createVegetation() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x785e44, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.6 });

    const treePositions = [
      { x: -34, z: -34 }, { x: 34, z: -34 },
      { x: -34, z: 34 },  { x: 34, z: 34 },
      { x: -36, z: 0 },   { x: 36, z: 0 }
    ];

    treePositions.forEach(pos => {
      const tree = new THREE.Group();
      tree.position.set(pos.x, 0, pos.z);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 6, 8), trunkMat);
      trunk.position.y = 3;
      trunk.castShadow = true;
      tree.add(trunk);

      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.5, 6), leafMat);
        leaf.position.y = 6.2 - i * 0.4;
        leaf.scale.set(1 - i * 0.1, 1 - i * 0.1, 1 - i * 0.1);
        leaf.castShadow = true;
        tree.add(leaf);
      }

      this.envGroup.add(tree);
      this.colliders.push(new THREE.Box3().setFromObject(tree));
    });
  }

  setTimeOfDay(time) {
    this.timeOfDay = time;
    this.applyLighting(time);
  }

  applyLighting(timeOfDay) {
    while (this.lightingGroup.children.length > 0) {
      const light = this.lightingGroup.children[0];
      this.lightingGroup.remove(light);
      if (light.dispose) light.dispose();
    }

    if (this.skyMesh) {
      this.scene.remove(this.skyMesh);
      this.skyMesh.geometry.dispose();
      this.skyMesh.material.dispose();
      this.skyMesh = null;
    }

    if (this.currentLevel === 'ajanta') {
      this.scene.background = new THREE.Color(0x050811);
      this.scene.fog = new THREE.FogExp2(0x050811, 0.025);

      const caveAmbient = new THREE.AmbientLight(0x18243b, 0.9);
      this.lightingGroup.add(caveAmbient);

      const centerPoint = new THREE.PointLight(0x00f0ff, 1.5, 30);
      centerPoint.position.set(0, 10, 0);
      this.lightingGroup.add(centerPoint);
      return;
    }

    if (timeOfDay === 'day') {
      this.scene.background = new THREE.Color(0xd6ecff);
      this.scene.fog = new THREE.Fog(0xd8ecff, 45, 160);

      const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd4c4a8, 1.25);
      hemiLight.position.set(0, 50, 0);
      this.lightingGroup.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfffaed, 2.5);
      sunLight.position.set(35, 55, 30);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      this.lightingGroup.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0x90c5fa, 0.85);
      fillLight.position.set(-30, 25, -30);
      this.lightingGroup.add(fillLight);

      this.createSkyDome(0x3898ec, 0xeef6ff);

    } else if (timeOfDay === 'sunset') {
      this.scene.background = new THREE.Color(0x3b1d28);
      this.scene.fog = new THREE.Fog(0x4a2231, 35, 140);

      const hemiLight = new THREE.HemisphereLight(0xffaa77, 0x552233, 1.1);
      hemiLight.position.set(0, 50, 0);
      this.lightingGroup.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xff7733, 3.2);
      sunLight.position.set(55, 18, 20);
      sunLight.castShadow = true;
      this.lightingGroup.add(sunLight);

      this.createSkyDome(0x6b1d3d, 0xff9944);

    } else if (timeOfDay === 'night') {
      this.scene.background = new THREE.Color(0x04060d);
      this.scene.fog = new THREE.Fog(0x060914, 30, 110);

      const hemiLight = new THREE.HemisphereLight(0x1a2e4c, 0x050912, 0.6);
      hemiLight.position.set(0, 50, 0);
      this.lightingGroup.add(hemiLight);

      const moonLight = new THREE.DirectionalLight(0x60a5fa, 1.2);
      moonLight.position.set(-30, 50, 20);
      moonLight.castShadow = true;
      this.lightingGroup.add(moonLight);

      this.createSkyDome(0x060c1c, 0x111c33);
    }
  }

  createSkyDome(topColorHex, bottomColorHex) {
    const vertexShader = `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + offset).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
      }
    `;

    const uniforms = {
      topColor: { value: new THREE.Color(topColorHex) },
      bottomColor: { value: new THREE.Color(bottomColorHex) },
      offset: { value: 33 },
      exponent: { value: 0.6 }
    };

    const skyGeo = new THREE.SphereGeometry(180, 32, 15);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      side: THREE.BackSide
    });

    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);
  }

  update(delta, time) {
    // Torch flicker
    this.torches.forEach((torch, i) => {
      const flicker = Math.sin(time * 12 + i * 2.5) * 0.35 + Math.cos(time * 7 + i) * 0.2;
      torch.light.intensity = Math.max(0.8, torch.baseIntensity + flicker);
      torch.flame.scale.y = 1.0 + flicker * 0.3;
    });

    // Saffron banner wind wave
    this.banners.forEach((banner, i) => {
      banner.rotation.z = Math.sin(time * 3.5 + i) * 0.12;
      banner.rotation.y = Math.cos(time * 2.0 + i) * 0.15;
    });
  }

  checkCollision(nextPos, radius = 0.85) {
    const sphere = new THREE.Sphere(nextPos, radius);
    for (const box of this.colliders) {
      if (box.intersectsSphere(sphere)) {
        return true;
      }
    }
    return false;
  }
}
