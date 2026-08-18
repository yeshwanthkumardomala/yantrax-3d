import * as THREE from 'three';

export class PhysicsWorld {
  constructor(scene) {
    this.scene = scene;
    this.rigidBodies = [];
    this.gravity = -24.0;
    this.contactDamping = 0.65;
  }

  addRigidBody(mesh, options = {}) {
    const body = {
      mesh,
      mass: options.mass || 1.0,
      invMass: (options.mass || 1.0) > 0 ? 1.0 / (options.mass || 1.0) : 0,
      radius: options.radius || 0.6,
      halfSize: options.halfSize || new THREE.Vector3(0.5, 0.5, 0.5),
      type: options.type || 'box',
      position: mesh.position,
      velocity: new THREE.Vector3(0, 0, 0),
      angularVelocity: new THREE.Vector3(0, 0, 0),
      friction: options.friction || 0.85,
      restitution: options.restitution || 0.35,
      isStatic: options.mass === 0,
      isPushable: options.isPushable !== false,
      sleep: false
    };

    this.rigidBodies.push(body);
    return body;
  }

  clearDynamicBodies() {
    this.rigidBodies.forEach(b => {
      if (b.mesh && !b.isStatic) {
        this.scene.remove(b.mesh);
        if (b.mesh.geometry) b.mesh.geometry.dispose();
        if (b.mesh.material) {
          if (Array.isArray(b.mesh.material)) b.mesh.material.forEach(m => m.dispose());
          else b.mesh.material.dispose();
        }
      }
    });
    this.rigidBodies = this.rigidBodies.filter(b => b.isStatic);
  }

  update(delta, environment, robot) {
    const fixedDelta = Math.min(delta, 0.05);

    // 1. Update Dynamic Rigid Bodies
    for (let i = 0; i < this.rigidBodies.length; i++) {
      const b = this.rigidBodies[i];
      if (b.isStatic) continue;

      // Apply Gravity
      b.velocity.y += this.gravity * fixedDelta;

      // Position integration
      b.position.x += b.velocity.x * fixedDelta;
      b.position.y += b.velocity.y * fixedDelta;
      b.position.z += b.velocity.z * fixedDelta;

      // Angular rotation integration
      b.mesh.rotation.x += b.angularVelocity.x * fixedDelta;
      b.mesh.rotation.y += b.angularVelocity.y * fixedDelta;
      b.mesh.rotation.z += b.angularVelocity.z * fixedDelta;

      // Air damping
      b.velocity.x *= 0.96;
      b.velocity.z *= 0.96;
      b.angularVelocity.multiplyScalar(0.92);

      // 2. Terrain Floor & Ramp Collision Clamping
      const terrainH = environment.getTerrainHeight(b.position.x, b.position.z);
      const groundContactY = terrainH + (b.type === 'box' ? b.halfSize.y : b.radius);

      if (b.position.y <= groundContactY) {
        b.position.y = groundContactY;

        // Ground restitution bounce
        if (b.velocity.y < -0.8) {
          b.velocity.y = -b.velocity.y * b.restitution;
        } else {
          b.velocity.y = 0;
        }

        // Ground Friction
        b.velocity.x *= b.friction;
        b.velocity.z *= b.friction;

        // Align slightly with terrain slope normal
        const normal = environment.getTerrainNormal(b.position.x, b.position.z);
        if (normal.y < 0.98) {
          b.velocity.x += normal.x * -this.gravity * fixedDelta * 0.4;
          b.velocity.z += normal.z * -this.gravity * fixedDelta * 0.4;
        }
      }

      // 3. Wall Boundary Collision
      if (environment.checkCollision(b.position, b.radius)) {
        b.velocity.x = -b.velocity.x * 0.5;
        b.velocity.z = -b.velocity.z * 0.5;
        b.position.x += b.velocity.x * fixedDelta * 2;
        b.position.z += b.velocity.z * fixedDelta * 2;
      }

      // 4. Robot vs Rigid Body Interaction (Pushing Physics)
      this.resolveRobotInteraction(b, robot, fixedDelta);
    }

    // 5. Body vs Body Collision Resolution
    for (let i = 0; i < this.rigidBodies.length; i++) {
      for (let j = i + 1; j < this.rigidBodies.length; j++) {
        this.resolveBodyCollision(this.rigidBodies[i], this.rigidBodies[j]);
      }
    }
  }

  resolveRobotInteraction(body, robot, delta) {
    if (!robot || body.isStatic) return;

    const robotPos = robot.group.position;
    // Check vertical distance to avoid pushing across different platform tiers
    const dy = Math.abs(body.position.y - robotPos.y);
    if (dy > 1.8) return;

    const dx = body.position.x - robotPos.x;
    const dz = body.position.z - robotPos.z;
    const dist = Math.hypot(dx, dz);
    const minDist = 0.9 + body.radius;

    if (dist < minDist && dist > 0.001) {
      const overlap = minDist - dist;
      const nx = dx / dist;
      const nz = dz / dist;

      // Push object away
      body.position.x += nx * overlap * 0.85;
      body.position.z += nz * overlap * 0.85;

      // Transfer impulse from robot velocity
      const pushSpeed = Math.max(Math.abs(robot.linearSpeed), 1.5);
      const impulse = (pushSpeed * (robot.linearSpeed >= 0 ? 1 : -0.7)) / (body.mass + 0.5);

      body.velocity.x += nx * impulse * 1.8;
      body.velocity.z += nz * impulse * 1.8;

      // Add tumble torque
      body.angularVelocity.x += (Math.random() - 0.5) * impulse * 3;
      body.angularVelocity.z += (Math.random() - 0.5) * impulse * 3;
      body.angularVelocity.y += (Math.random() - 0.5) * impulse * 2;

      // Slight reactive deceleration on robot
      robot.linearSpeed *= 0.96;
    }
  }

  resolveBodyCollision(b1, b2) {
    if (b1.isStatic && b2.isStatic) return;

    const dy = Math.abs(b2.position.y - b1.position.y);
    if (dy > 1.5) return;

    const dx = b2.position.x - b1.position.x;
    const dz = b2.position.z - b1.position.z;
    const dist = Math.hypot(dx, dz);
    const minDist = b1.radius + b2.radius;

    if (dist < minDist && dist > 0.001) {
      const overlap = (minDist - dist) * 0.5;
      const nx = dx / dist;
      const nz = dz / dist;

      if (!b1.isStatic) {
        b1.position.x -= nx * overlap;
        b1.position.z -= nz * overlap;
      }
      if (!b2.isStatic) {
        b2.position.x += nx * overlap;
        b2.position.z += nz * overlap;
      }

      // Elastic impulse exchange
      const kx = b1.velocity.x - b2.velocity.x;
      const kz = b1.velocity.z - b2.velocity.z;
      const p = 2 * (nx * kx + nz * kz) / (b1.mass + b2.mass);

      if (!b1.isStatic) {
        b1.velocity.x -= p * b2.mass * nx * 0.7;
        b1.velocity.z -= p * b2.mass * nz * 0.7;
      }
      if (!b2.isStatic) {
        b2.velocity.x += p * b1.mass * nx * 0.7;
        b2.velocity.z += p * b1.mass * nz * 0.7;
      }
    }
  }
}
