import * as THREE from 'three';

export class PointCloudManager {
  constructor(scene) {
    this.scene = scene;
    this.maxPoints = 3500;
    this.currentCount = 0;

    const geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.maxPoints * 3);
    this.colors = new Float32Array(this.maxPoints * 3);
    this.lifetimes = new Float32Array(this.maxPoints);

    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.28,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    this.pointsMesh = new THREE.Points(geometry, material);
    this.scene.add(this.pointsMesh);
  }

  addScanCloud(center, radius = 22, count = 250, environment) {
    for (let i = 0; i < count; i++) {
      if (this.currentCount >= this.maxPoints) {
        this.currentCount = 0; // Wrap around ring buffer
      }

      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      const x = center.x + Math.sin(angle) * r;
      const z = center.z + Math.cos(angle) * r;
      const y = Math.random() * 4.5;

      const idx = this.currentCount * 3;
      this.positions[idx] = x;
      this.positions[idx + 1] = y;
      this.positions[idx + 2] = z;

      // Color coding: green near ground, bright cyan in midair, gold near obstacles
      const isObstacle = environment.checkCollision(new THREE.Vector3(x, y, z), 0.5);
      if (isObstacle) {
        this.colors[idx] = 1.0;     // R
        this.colors[idx + 1] = 0.7; // G
        this.colors[idx + 2] = 0.0; // B
      } else {
        this.colors[idx] = 0.0;     // R
        this.colors[idx + 1] = 0.95;// G
        this.colors[idx + 2] = 1.0; // B
      }

      this.lifetimes[this.currentCount] = 8.0; // 8 seconds persistence
      this.currentCount++;
    }

    this.pointsMesh.geometry.attributes.position.needsUpdate = true;
    this.pointsMesh.geometry.attributes.color.needsUpdate = true;
  }

  update(delta) {
    // Fade points over time
    let active = false;
    for (let i = 0; i < this.maxPoints; i++) {
      if (this.lifetimes[i] > 0) {
        this.lifetimes[i] -= delta;
        active = true;
      }
    }
  }

  clear() {
    this.positions.fill(0);
    this.colors.fill(0);
    this.lifetimes.fill(0);
    this.currentCount = 0;
    this.pointsMesh.geometry.attributes.position.needsUpdate = true;
    this.pointsMesh.geometry.attributes.color.needsUpdate = true;
  }
}
