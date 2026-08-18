import * as THREE from 'three';

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.trees = [];
    this.chargerPosition = new THREE.Vector3(0, 0, 0);

    this.createSky();
    this.setupBrightDayLighting();
    this.createCourtyardGround();
    this.createTempleArchitecture();
    this.createSolarChargingStation();
    this.createVegetation();
  }

  createSky() {
    // Beautiful Bright Sunny Sky Dome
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
      topColor: { value: new THREE.Color(0x3898ec) }, // Vivid Sky Blue
      bottomColor: { value: new THREE.Color(0xeef6ff) }, // Bright Horizon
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

    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(sky);

    // Sunny, light distance mist
    this.scene.fog = new THREE.Fog(0xd8ecff, 40, 150);
  }

  setupBrightDayLighting() {
    // 1. Hemisphere Light for natural ambient bounce (Sky blue + Sand warm bounce)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd4c4a8, 1.2);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // 2. Primary Warm Golden Sunlight with crisp high-res shadows
    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.4);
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
    this.scene.add(sunLight);

    // 3. Fill sun bounce light from opposite side
    const fillLight = new THREE.DirectionalLight(0x90c5fa, 0.8);
    fillLight.position.set(-30, 25, -30);
    this.scene.add(fillLight);
  }

  createCourtyardGround() {
    // 1. Main Courtyard Sandstone Floor
    const groundGeo = new THREE.PlaneGeometry(90, 90, 45, 45);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xdfd3be, // Warm sandstone
      roughness: 0.75,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Central Stone Pathway (Cross Layout)
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0xbaa892, // Darker paved stone
      roughness: 0.65,
      metalness: 0.15
    });

    const pathH = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), pathMat);
    pathH.rotation.x = -Math.PI / 2;
    pathH.position.y = 0.015;
    pathH.receiveShadow = true;
    this.scene.add(pathH);

    const pathV = new THREE.Mesh(new THREE.PlaneGeometry(8, 80), pathMat);
    pathV.rotation.x = -Math.PI / 2;
    pathV.position.y = 0.015;
    pathV.receiveShadow = true;
    this.scene.add(pathV);

    // 3. Subtle grid lines for SLAM laser reference
    const gridHelper = new THREE.GridHelper(80, 40, 0x3898ec, 0x8898aa);
    gridHelper.position.y = 0.02;
    this.scene.add(gridHelper);

    // 4. Perimeter Stone Boundary Walls with decorative battlements
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xc8bba6,
      roughness: 0.7,
      metalness: 0.15
    });

    const createWall = (x, z, width, depth, height = 3.5) => {
      const geo = new THREE.BoxGeometry(width, height, depth);
      const wall = new THREE.Mesh(geo, wallMat);
      wall.position.set(x, height / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliders.push(new THREE.Box3().setFromObject(wall));
    };

    createWall(0, -42, 84, 3);
    createWall(0, 42, 84, 3);
    createWall(-42, 0, 3, 84);
    createWall(42, 0, 3, 84);
  }

  createTempleArchitecture() {
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xd6c7b0,
      roughness: 0.65,
      metalness: 0.2
    });
    const carvedTrimMat = new THREE.MeshStandardMaterial({
      color: 0xa8967e,
      roughness: 0.5,
      metalness: 0.3
    });

    // 1. Classical Indian Temple Pillars (Carved square base + Fluted shaft + Capital)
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
      const group = new THREE.Group();
      group.position.set(pos.x, 0, pos.z);

      // Base
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 2.0), carvedTrimMat);
      base.position.y = 0.4;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      // Shaft
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 6.5, 16), stoneMat);
      shaft.position.y = 3.65;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      group.add(shaft);

      // Ornate Capital (Lotus Bracket)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 2.2), carvedTrimMat);
      cap.position.y = 7.3;
      cap.castShadow = true;
      group.add(cap);

      this.scene.add(group);
      this.colliders.push(new THREE.Box3().setFromObject(group));
    });

    // 2. Grand Torana Archways (Indian Heritage Gateway)
    [-10, 10].forEach(z => {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(20, 1.2, 2.2), stoneMat);
      arch.position.set(0, 7.3, z);
      arch.castShadow = true;
      arch.receiveShadow = true;
      this.scene.add(arch);
    });

    // 3. Central Temple Pavilion Shrine Canopy
    const shrineGroup = new THREE.Group();
    shrineGroup.position.set(0, 0, -28);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(12, 0.6, 12), stoneMat);
    steps.position.y = 0.3;
    steps.receiveShadow = true;
    shrineGroup.add(steps);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(7, 4, 4), carvedTrimMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 6.5;
    roof.castShadow = true;
    shrineGroup.add(roof);

    this.scene.add(shrineGroup);
    this.colliders.push(new THREE.Box3().setFromObject(shrineGroup));
  }

  createSolarChargingStation() {
    const chargerGroup = new THREE.Group();
    chargerGroup.position.copy(this.chargerPosition);

    // Bright Solar Platform with Clean Green & Cyan Emissive Solar Cells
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

    // Glowing Solar Circuit Ring
    const ringGeo = new THREE.RingGeometry(2.4, 2.8, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.26;
    chargerGroup.add(ring);

    // Solar Tower Pylon
    const pylon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 3.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9 })
    );
    pylon.position.set(2.4, 1.9, 0);
    pylon.castShadow = true;
    chargerGroup.add(pylon);

    // Bright Solar Beacon Light
    const beaconLight = new THREE.PointLight(0x06d6a0, 2.0, 10);
    beaconLight.position.set(2.4, 3.8, 0);
    chargerGroup.add(beaconLight);

    this.scene.add(chargerGroup);
  }

  createVegetation() {
    // Palm trees and decorative temple shrubs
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

      this.scene.add(tree);
      this.colliders.push(new THREE.Box3().setFromObject(tree));
    });
  }

  update(delta, time) {
    // Dynamic sun reflection/slight wind effect if needed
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
