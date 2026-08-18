import * as THREE from 'three';

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.torches = [];
    this.chargerPosition = new THREE.Vector3(0, 0, 0);

    this.createGround();
    this.createPillarsAndArches();
    this.createSolarChargingStation();
    this.createTorches();
    this.createAtmosphericParticles();
    this.setupLighting();
  }

  createGround() {
    // 1. Main Ground Plane
    const groundGeo = new THREE.PlaneGeometry(80, 80, 40, 40);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x181e28,
      roughness: 0.85,
      metalness: 0.15
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Stone Tile Grid Floor Inlay
    const gridHelper = new THREE.GridHelper(80, 40, 0x00f0ff, 0x1f2e45);
    gridHelper.position.y = 0.02;
    this.scene.add(gridHelper);

    // 3. Ancient Temple Boundary Wall Outer Colliders
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.9,
      metalness: 0.1
    });

    const createWall = (x, z, width, depth, height = 4) => {
      const geo = new THREE.BoxGeometry(width, height, depth);
      const wall = new THREE.Mesh(geo, wallMat);
      wall.position.set(x, height / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliders.push(new THREE.Box3().setFromObject(wall));
    };

    // Perimeter walls (80x80 arena)
    createWall(0, -40, 80, 2);
    createWall(0, 40, 80, 2);
    createWall(-40, 0, 2, 80);
    createWall(40, 0, 2, 80);
  }

  createPillarsAndArches() {
    const pillarGeo = new THREE.CylinderGeometry(0.7, 0.8, 7, 12);
    const capitalGeo = new THREE.BoxGeometry(2, 0.6, 2);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x2c3848,
      roughness: 0.8,
      metalness: 0.2
    });

    const pillarPositions = [
      { x: -8, z: -8 }, { x: 8, z: -8 },
      { x: -8, z: 8 },  { x: 8, z: 8 },
      { x: -24, z: -16 }, { x: -24, z: 16 },
      { x: 24, z: -16 },  { x: 24, z: 16 },
      { x: -16, z: -24 }, { x: 16, z: -24 },
      { x: -16, z: 24 },  { x: 16, z: 24 },
      { x: -28, z: 0 },   { x: 28, z: 0 }
    ];

    pillarPositions.forEach(pos => {
      const group = new THREE.Group();
      group.position.set(pos.x, 0, pos.z);

      const shaft = new THREE.Mesh(pillarGeo, pillarMat);
      shaft.position.y = 3.5;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      group.add(shaft);

      const base = new THREE.Mesh(capitalGeo, pillarMat);
      base.position.y = 0.3;
      base.castShadow = true;
      group.add(base);

      const top = new THREE.Mesh(capitalGeo, pillarMat);
      top.position.y = 7;
      top.castShadow = true;
      group.add(top);

      this.scene.add(group);

      // Add cylinder collider for robot
      const box = new THREE.Box3().setFromObject(group);
      this.colliders.push(box);
    });

    // Archway structures
    const archGeo = new THREE.BoxGeometry(16, 0.8, 1.6);
    [-8, 8].forEach(z => {
      const arch = new THREE.Mesh(archGeo, pillarMat);
      arch.position.set(0, 7, z);
      arch.castShadow = true;
      this.scene.add(arch);
    });
  }

  createSolarChargingStation() {
    const chargerGroup = new THREE.Group();
    chargerGroup.position.copy(this.chargerPosition);

    // Solar Platform
    const padGeo = new THREE.CylinderGeometry(2.4, 2.6, 0.2, 16);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x06d6a0,
      roughness: 0.3,
      metalness: 0.7,
      emissive: 0x06d6a0,
      emissiveIntensity: 0.3
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.1;
    pad.receiveShadow = true;
    chargerGroup.add(pad);

    // Glowing Solar Ring
    const ringGeo = new THREE.RingGeometry(2.1, 2.4, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06d6a0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.22;
    chargerGroup.add(ring);

    // Station Beacon Pillar
    const beaconGeo = new THREE.CylinderGeometry(0.15, 0.15, 3.2, 8);
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8 });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(2.0, 1.6, 0);
    beacon.castShadow = true;
    chargerGroup.add(beacon);

    const beaconLight = new THREE.PointLight(0x06d6a0, 1.2, 8);
    beaconLight.position.set(2.0, 3.2, 0);
    chargerGroup.add(beaconLight);

    this.scene.add(chargerGroup);
  }

  createTorches() {
    const torchPositions = [
      { x: -8, y: 3.5, z: -7.2 },
      { x: 8, y: 3.5, z: -7.2 },
      { x: -8, y: 3.5, z: 7.2 },
      { x: 8, y: 3.5, z: 7.2 },
      { x: -24, y: 3.5, z: -15.2 },
      { x: 24, y: 3.5, z: -15.2 },
      { x: 0, y: 3.5, z: -28 },
      { x: 0, y: 3.5, z: 28 }
    ];

    torchPositions.forEach(pos => {
      const light = new THREE.PointLight(0xffa040, 1.2, 14, 2);
      light.position.set(pos.x, pos.y, pos.z);
      light.castShadow = false;
      this.scene.add(light);

      // Flame glow mesh
      const flameGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa33 });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(pos.x, pos.y, pos.z);
      this.scene.add(flame);

      this.torches.push({ light, flame, baseIntensity: 1.2 });
    });
  }

  createAtmosphericParticles() {
    const count = 300;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 70;
      positions[i + 1] = Math.random() * 8 + 0.5;
      positions[i + 2] = (Math.random() - 0.5) * 70;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  setupLighting() {
    // Ambient soft temple moonlight
    const ambientLight = new THREE.AmbientLight(0x101b2b, 1.0);
    this.scene.add(ambientLight);

    // Directional celestial moonlight with real-time shadows
    const dirLight = new THREE.DirectionalLight(0xa5c4e8, 1.4);
    dirLight.position.set(30, 45, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 100;
    dirLight.shadow.camera.left = -40;
    dirLight.shadow.camera.right = 40;
    dirLight.shadow.camera.top = 40;
    dirLight.shadow.camera.bottom = -40;
    dirLight.shadow.bias = -0.001;
    this.scene.add(dirLight);

    // Fog for deep atmosphere
    this.scene.fog = new THREE.FogExp2(0x070b12, 0.022);
  }

  update(delta, time) {
    // Torch light flicker
    this.torches.forEach((torch, idx) => {
      const flicker = Math.sin(time * 12 + idx * 3) * 0.15 + Math.cos(time * 7 + idx) * 0.1;
      torch.light.intensity = torch.baseIntensity + flicker;
    });

    // Particle drift
    if (this.particles) {
      const positions = this.particles.geometry.attributes.position.array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += Math.sin(time + positions[i]) * 0.005;
        if (positions[i] > 9) positions[i] = 0.5;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }
  }

  checkCollision(nextPos, radius = 0.8) {
    const sphere = new THREE.Sphere(nextPos, radius);
    for (const box of this.colliders) {
      if (box.intersectsSphere(sphere)) {
        return true;
      }
    }
    return false;
  }
}
