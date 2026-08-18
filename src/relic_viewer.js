import * as THREE from 'three';

export class RelicViewer3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 1.2, 3.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.container.appendChild(this.renderer.domElement);

    // Setup Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    this.scene.add(ambient);

    this.mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
    this.mainLight.position.set(5, 8, 5);
    this.scene.add(this.mainLight);

    const backLight = new THREE.PointLight(0x00f0ff, 2.0, 10);
    backLight.position.set(-3, -2, -3);
    this.scene.add(backLight);

    // Relic mesh container
    this.meshGroup = new THREE.Group();
    this.scene.add(this.meshGroup);

    // Grid platform
    const grid = new THREE.GridHelper(4, 16, 0x00f0ff, 0x334155);
    grid.position.y = -0.9;
    this.scene.add(grid);

    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.rotationSpeed = { x: 0, y: 0.008 };
    this.isWireframe = false;
    this.isActive = false;

    this.setupInteractions();
    this.resize();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  resize() {
    if (!this.container) return;
    const width = this.container.clientWidth || 280;
    const height = this.container.clientHeight || 220;
    if (width > 0 && height > 0) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    }
  }

  loadRelic(relicData) {
    this.isActive = true;

    // Clear old mesh
    while (this.meshGroup.children.length > 0) {
      const child = this.meshGroup.children[0];
      this.meshGroup.remove(child);
      child.traverse(c => {
        if (c.isMesh) {
          if (c.geometry) c.geometry.dispose();
          if (c.material) {
            if (Array.isArray(c.material)) c.material.forEach(m => m.dispose());
            else c.material.dispose();
          }
        }
      });
    }

    const mesh = this.createRelicGeometry(relicData);
    this.meshGroup.add(mesh);
    this.meshGroup.rotation.set(0, 0, 0);
    this.meshGroup.position.set(0, 0.1, 0);
    this.resize();
  }

  createRelicGeometry(data) {
    const mat = new THREE.MeshStandardMaterial({
      color: data.color || 0xdfb548,
      metalness: 0.75,
      roughness: 0.25,
      wireframe: this.isWireframe
    });

    if (data.shape === 'ring_statue') {
      const group = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 16, 32), mat);
      const center = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 8), mat);
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), mat);
      arm1.rotation.z = Math.PI / 3;
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), mat);
      arm2.rotation.z = -Math.PI / 3;
      group.add(ring);
      group.add(center);
      group.add(arm1);
      group.add(arm2);
      return group;
    } else if (data.shape === 'pillar') {
      const group = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.6, 16), mat);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), mat);
      top.position.y = 0.9;
      const lion = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), mat);
      lion.position.y = 1.35;
      group.add(p);
      group.add(top);
      group.add(lion);
      return group;
    } else if (data.shape === 'seal_tablet') {
      return new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.35), mat);
    } else if (data.shape === 'scroll') {
      const group = new THREE.Group();
      const roll1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.4, 16), mat);
      roll1.rotation.z = Math.PI / 4;
      group.add(roll1);
      return group;
    } else if (data.shape === 'wheel') {
      const group = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.14, 16, 24), mat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 12), mat);
      hub.rotation.x = Math.PI / 2;
      group.add(ring);
      group.add(hub);
      return group;
    } else {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.15, 32), mat);
      mesh.rotation.x = Math.PI / 4;
      return mesh;
    }
  }

  toggleWireframe() {
    this.isWireframe = !this.isWireframe;
    this.meshGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.wireframe = this.isWireframe;
      }
    });
  }

  setupInteractions() {
    if (!this.container) return;

    this.container.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.previousMousePosition.x;
      const deltaY = e.clientY - this.previousMousePosition.y;

      this.meshGroup.rotation.y += deltaX * 0.015;
      this.meshGroup.rotation.x += deltaY * 0.015;

      this.previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camera.position.z = THREE.MathUtils.clamp(
        this.camera.position.z + e.deltaY * 0.005,
        1.8,
        6.0
      );
    }, { passive: false });
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (this.isActive) {
      if (!this.isDragging) {
        this.meshGroup.rotation.y += this.rotationSpeed.y;
      }
      this.renderer.render(this.scene, this.camera);
    }
  }
}
