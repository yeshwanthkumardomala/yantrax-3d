import * as THREE from 'three';

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.torches = [];
    this.currentLevel = 'hampi'; // 'hampi', 'ajanta', 'nalanda'
    this.timeOfDay = 'day'; // 'day', 'sunset', 'night'
    this.chargerPosition = new THREE.Vector3(0, 0, 0);

    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);

    this.lightingGroup = new THREE.Group();
    this.scene.add(this.lightingGroup);

    this.buildLevel('hampi');
    this.applyLighting(this.timeOfDay);
  }

  clearEnvironment() {
    this.colliders = [];
    this.torches = [];

    // Remove old environment objects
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
    this.applyLighting(this.timeOfDay);
  }

  setTimeOfDay(time) {
    this.timeOfDay = time;
    this.applyLighting(time);
  }

  applyLighting(timeOfDay) {
    // Clear old lighting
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
      // Subterranean Cavern Lighting (Moody, dark with glowing crystal lights)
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
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 130;
      sunLight.shadow.camera.left = -45;
      sunLight.shadow.camera.right = 45;
      sunLight.shadow.camera.top = 45;
      sunLight.shadow.camera.bottom = -45;
      sunLight.shadow.bias = -0.0005;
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
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.bias = -0.0005;
      this.lightingGroup.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0x993366, 1.2);
      fillLight.position.set(-35, 15, -25);
      this.lightingGroup.add(fillLight);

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
      moonLight.shadow.mapSize.width = 2048;
      moonLight.shadow.mapSize.height = 2048;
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

  // ==========================================
  // LEVEL 1: HAMPI TEMPLE COURTYARD
  // ==========================================
  buildHampiCourtyard() {
    // Floor
    const groundGeo = new THREE.PlaneGeometry(90, 90, 45, 45);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xdfd3be, roughness: 0.75, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    // Stone pathway cross
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xbaa892, roughness: 0.65 });
    const pathH = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), pathMat);
    pathH.rotation.x = -Math.PI / 2;
    pathH.position.y = 0.015;
    pathH.receiveShadow = true;
    this.envGroup.add(pathH);

    const pathV = new THREE.Mesh(new THREE.PlaneGeometry(8, 80), pathMat);
    pathV.rotation.x = -Math.PI / 2;
    pathV.position.y = 0.015;
    pathV.receiveShadow = true;
    this.envGroup.add(pathV);

    const gridHelper = new THREE.GridHelper(80, 40, 0x3898ec, 0x8898aa);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    // Boundary walls
    this.createBoundaryWalls(0xc8bba6);

    // Classical Indian temple pillars
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b0, roughness: 0.65, metalness: 0.2 });
    const carvedMat = new THREE.MeshStandardMaterial({ color: 0xa8967e, roughness: 0.5, metalness: 0.3 });

    const pillarPositions = [
      { x: -10, z: -10 }, { x: 10, z: -10 },
      { x: -10, z: 10 },  { x: 10, z: 10 },
      { x: -26, z: -18 }, { x: -26, z: 18 },
      { x: 26, z: -18 },  { x: 26, z: 18 },
      { x: -18, z: -26 }, { x: 18, z: -26 },
      { x: -18, z: 26 },  { x: 18, z: 26 },
      { x: -30, z: 0 },   { x: 30, z: 0 }
    ];

    pillarPositions.forEach(pos => {
      this.createTemplePillar(pos.x, pos.z, stoneMat, carvedMat);
    });

    // Torana archways
    [-10, 10].forEach(z => {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(20, 1.2, 2.2), stoneMat);
      arch.position.set(0, 7.3, z);
      arch.castShadow = true;
      arch.receiveShadow = true;
      this.envGroup.add(arch);
    });

    // Central Temple Shrine Pavilion
    const shrine = new THREE.Group();
    shrine.position.set(0, 0, -28);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(12, 0.6, 12), stoneMat);
    steps.position.y = 0.3;
    steps.receiveShadow = true;
    shrine.add(steps);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7, 4, 4), carvedMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 6.5;
    roof.castShadow = true;
    shrine.add(roof);
    this.envGroup.add(shrine);
    this.colliders.push(new THREE.Box3().setFromObject(shrine));

    // Trees
    this.createVegetation();
  }

  // ==========================================
  // LEVEL 2: AJANTA & ELLORA CAVE VAULT
  // ==========================================
  buildAjantaCaves() {
    // Dark volcanic basalt ground
    const groundGeo = new THREE.PlaneGeometry(90, 90, 30, 30);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1a2130,
      roughness: 0.9,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    // Cave Grid
    const gridHelper = new THREE.GridHelper(80, 40, 0x00f0ff, 0x1e3a5f);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    // Cave Stone Cavern Walls & Arched Ceiling
    const caveRockMat = new THREE.MeshStandardMaterial({
      color: 0x151c28,
      roughness: 0.95,
      metalness: 0.1
    });

    this.createBoundaryWalls(0x151c28, 7.5);

    // Rock-cut monolithic Buddhist/Hindu Chaitya Pillars
    const chaityaMat = new THREE.MeshStandardMaterial({ color: 0x222c3d, roughness: 0.85, metalness: 0.15 });
    const pillarPositions = [
      { x: -14, z: -14 }, { x: 14, z: -14 },
      { x: -14, z: 14 },  { x: 14, z: 14 },
      { x: -24, z: 0 },   { x: 24, z: 0 },
      { x: 0, z: -24 },   { x: 0, z: 24 }
    ];

    pillarPositions.forEach(pos => {
      const pGroup = new THREE.Group();
      pGroup.position.set(pos.x, 0, pos.z);

      const base = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), chaityaMat);
      base.position.y = 1.0;
      base.castShadow = true;
      pGroup.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 7.0, 8), chaityaMat);
      shaft.position.y = 4.0;
      shaft.castShadow = true;
      pGroup.add(shaft);

      // Glowing mineral crystal cluster atop pillar
      const crystalGeo = new THREE.DodecahedronGeometry(0.65);
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00c8ff,
        emissiveIntensity: 0.9,
        roughness: 0.1
      });
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.y = 7.8;
      pGroup.add(crystal);

      // Point light from crystal
      const pLight = new THREE.PointLight(0x00f0ff, 1.2, 12);
      pLight.position.y = 8.0;
      pGroup.add(pLight);

      this.envGroup.add(pGroup);
      this.colliders.push(new THREE.Box3().setFromObject(pGroup));
    });

    // Flickering Wall Torches
    this.createWallTorches();
  }

  // ==========================================
  // LEVEL 3: NALANDA SACRED LIBRARY & VAULT
  // ==========================================
  buildNalandaLibrary() {
    // Polished Red Terracotta Brick Floor
    const groundGeo = new THREE.PlaneGeometry(90, 90, 30, 30);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x8a3324, // Terracotta red brick
      roughness: 0.55,
      metalness: 0.15
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    const gridHelper = new THREE.GridHelper(80, 40, 0xffb703, 0x5a2318);
    gridHelper.position.y = 0.02;
    this.envGroup.add(gridHelper);

    this.createBoundaryWalls(0x6b281d, 5.0);

    // Ancient Library Manuscript Bookcases & Astrolabes
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.7, metalness: 0.1 });
    const bookMat = new THREE.MeshStandardMaterial({ color: 0xdfb548, roughness: 0.6 });

    const shelfPositions = [
      { x: -16, z: -16, rot: 0 },
      { x: 16, z: -16, rot: 0 },
      { x: -16, z: 16, rot: 0 },
      { x: 16, z: 16, rot: 0 },
      { x: -28, z: 0, rot: Math.PI / 2 },
      { x: 28, z: 0, rot: Math.PI / 2 }
    ];

    shelfPositions.forEach(pos => {
      const shelf = new THREE.Group();
      shelf.position.set(pos.x, 0, pos.z);
      shelf.rotation.y = pos.rot;

      // Wooden bookcase frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.0, 1.2), woodMat);
      frame.position.y = 2.5;
      frame.castShadow = true;
      frame.receiveShadow = true;
      shelf.add(frame);

      // Glowing ancient scrolls & manuscript bundles
      for (let row = 0; row < 3; row++) {
        const bookRoll = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.4, 0.9), bookMat);
        bookRoll.position.set(0, 1.2 + row * 1.3, 0);
        shelf.add(bookRoll);
      }

      this.envGroup.add(shelf);
      this.colliders.push(new THREE.Box3().setFromObject(shelf));
    });

    // Central Celestial Globe / Astrolabe
    const astroGroup = new THREE.Group();
    astroGroup.position.set(0, 0, -26);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.0, 1.2, 16), woodMat);
    base.position.y = 0.6;
    astroGroup.add(base);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 16, 32), new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9 }));
    ring1.position.y = 3.2;
    astroGroup.add(ring1);

    const ring2 = ring1.clone();
    ring2.rotation.x = Math.PI / 3;
    astroGroup.add(ring2);

    this.envGroup.add(astroGroup);
    this.colliders.push(new THREE.Box3().setFromObject(astroGroup));
  }

  createTemplePillar(x, z, stoneMat, carvedMat) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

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
      { x: -36, z: 0 },   { x: 36, z: 0 },
      { x: 0, z: 36 }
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

  update(delta, time) {
    // Animate Torch Flickering
    this.torches.forEach((torch, i) => {
      const flicker = Math.sin(time * 12 + i * 2.5) * 0.35 + Math.cos(time * 7 + i) * 0.2;
      torch.light.intensity = Math.max(0.8, torch.baseIntensity + flicker);
      torch.flame.scale.y = 1.0 + flicker * 0.3;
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
