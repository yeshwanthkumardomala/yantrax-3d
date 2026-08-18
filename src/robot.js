import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { audio } from './audio.js';

export class RobotController {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Initial position & kinematics
    this.group.position.set(0, 0, 5);
    this.velocity = new THREE.Vector3();
    this.heading = 0; // Radians
    this.linearSpeed = 0;
    this.angularSpeed = 0;

    // Movement physics parameters
    this.maxSpeed = 8.0;
    this.acceleration = 16.0;
    this.deceleration = 12.0;
    this.turnSpeed = 3.2;

    // Battery system (from 12V 20Ah Jetson BOM)
    this.battery = 100.0;
    this.isCharging = false;

    // LiDAR Wave animation
    this.lidarWaves = [];
    this.lidarCooldown = 0;

    // Sensors
    this.lidarMesh = null;
    this.lidarBeam = null;
    this.cameraSensorLight = null;

    // Robot 3D Mesh
    this.modelLoaded = false;
    this.loadModel();
    this.createSensorAccessories();
  }

  loadModel() {
    const loader = new GLTFLoader();

    // Fallback procedural chassis while loading or if model needs centering
    this.fallbackMesh = this.createFallbackRobot();
    this.group.add(this.fallbackMesh);

    loader.load(
      '/models/yantrax_1_body.glb',
      (gltf) => {
        const model = gltf.scene;

        // Auto-scale and center model
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // Target height ~ 1.2m
        const targetHeight = 1.4;
        const scaleFactor = targetHeight / Math.max(size.y, 0.1);
        model.scale.setScalar(scaleFactor);

        // Center pivot
        model.position.x = -center.x * scaleFactor;
        model.position.y = -box.min.y * scaleFactor;
        model.position.z = -center.z * scaleFactor;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.roughness = 0.4;
              child.material.metalness = 0.6;
            }
          }
        });

        // Replace fallback with loaded GLB
        if (this.fallbackMesh) {
          this.group.remove(this.fallbackMesh);
          this.fallbackMesh = null;
        }

        this.group.add(model);
        this.modelMesh = model;
        this.modelLoaded = true;
      },
      undefined,
      (error) => {
        console.warn('GLB load error or fallback used:', error);
      }
    );
  }

  createFallbackRobot() {
    const group = new THREE.Group();

    // Main Chassis Body (Jetson + Battery Compartment)
    const bodyGeo = new THREE.BoxGeometry(0.8, 0.7, 0.6);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.3
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.5;
    body.castShadow = true;
    group.add(body);

    // Front 17-inch Portrait Screen
    const screenGeo = new THREE.PlaneGeometry(0.45, 0.6);
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 0.55, 0.305);
    group.add(screen);

    // Left & Right Drive Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const leftWheel = new THREE.Mesh(wheelGeo, wheelMat);
    leftWheel.rotation.z = Math.PI / 2;
    leftWheel.position.set(-0.46, 0.22, 0);
    leftWheel.castShadow = true;
    group.add(leftWheel);

    const rightWheel = leftWheel.clone();
    rightWheel.position.set(0.46, 0.22, 0);
    group.add(rightWheel);

    return group;
  }

  createSensorAccessories() {
    // 1. RPLiDAR A1 Rotating Dome Sensor
    const lidarGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.12, 16);
    const lidarMat = new THREE.MeshStandardMaterial({
      color: 0x0a0f1d,
      metalness: 0.9,
      roughness: 0.2
    });
    this.lidarMesh = new THREE.Mesh(lidarGeo, lidarMat);
    this.lidarMesh.position.set(0, 1.45, 0);
    this.group.add(this.lidarMesh);

    // Laser Ray line emitting from LiDAR
    const beamGeo = new THREE.ConeGeometry(0.04, 2.5, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.6
    });
    this.lidarBeam = new THREE.Mesh(beamGeo, beamMat);
    this.lidarBeam.rotation.x = Math.PI / 2;
    this.lidarBeam.position.set(0, 0, 1.25);
    this.lidarMesh.add(this.lidarBeam);

    // Headlight / YOLO camera spotlight
    this.cameraSensorLight = new THREE.SpotLight(0x00f0ff, 2.5, 18, Math.PI / 4, 0.4, 1.5);
    this.cameraSensorLight.position.set(0, 1.2, 0.3);
    this.cameraSensorLight.target.position.set(0, 0.2, 5);
    this.group.add(this.cameraSensorLight);
    this.group.add(this.cameraSensorLight.target);
  }

  update(delta, keys, environment, relicManager) {
    // Handle LiDAR cooldown
    if (this.lidarCooldown > 0) {
      this.lidarCooldown -= delta;
    }

    // Process Driving Input
    let targetLinear = 0;
    let targetAngular = 0;

    if (this.battery > 0) {
      if (keys.forward) targetLinear += 1;
      if (keys.backward) targetLinear -= 0.6;
      if (keys.left) targetAngular += 1;
      if (keys.right) targetAngular -= 1;
    }

    // Accelerate / Decelerate Linear Speed
    if (targetLinear !== 0) {
      this.linearSpeed = THREE.MathUtils.clamp(
        this.linearSpeed + targetLinear * this.acceleration * delta,
        -this.maxSpeed * 0.5,
        this.maxSpeed
      );
      this.battery = Math.max(0, this.battery - 0.25 * delta);
    } else {
      if (this.linearSpeed > 0) {
        this.linearSpeed = Math.max(0, this.linearSpeed - this.deceleration * delta);
      } else if (this.linearSpeed < 0) {
        this.linearSpeed = Math.min(0, this.linearSpeed + this.deceleration * delta);
      }
    }

    // Turn Angular Speed
    this.angularSpeed = targetAngular * this.turnSpeed;
    this.heading += this.angularSpeed * delta;
    this.group.rotation.y = this.heading;

    // Calculate displacement & test collision
    const moveDist = this.linearSpeed * delta;
    const forwardVec = new THREE.Vector3(
      Math.sin(this.heading) * moveDist,
      0,
      Math.cos(this.heading) * moveDist
    );

    const nextPos = this.group.position.clone().add(forwardVec);
    if (!environment.checkCollision(nextPos, 0.8)) {
      this.group.position.copy(nextPos);
    } else {
      this.linearSpeed = 0; // Halt on obstacle
    }

    // Pitch tilt for realistic acceleration feel
    const targetPitch = (this.linearSpeed / this.maxSpeed) * -0.06;
    this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, targetPitch, 0.1);

    // Rotate RPLiDAR dome
    if (this.lidarMesh) {
      this.lidarMesh.rotation.y += delta * 12; // Rapid 360 rotation
    }

    // Check Solar Charging Station
    const distToCharger = this.group.position.distanceTo(environment.chargerPosition);
    if (distToCharger < 2.5) {
      this.isCharging = true;
      this.battery = Math.min(100.0, this.battery + 18.0 * delta);
    } else {
      this.isCharging = false;
      this.battery = Math.max(0, this.battery - 0.02 * delta); // Idle drain
    }

    // Update Motor Audio
    audio.updateMotorSound(this.linearSpeed / this.maxSpeed);

    // Update Expanding LiDAR Waves
    this.updateLidarWaves(delta, relicManager);
  }

  triggerLidarPulse(relicManager) {
    if (this.lidarCooldown > 0 || this.battery < 2.0) return false;

    this.lidarCooldown = 1.2;
    this.battery = Math.max(0, this.battery - 2.5);
    audio.playLidarPulse();

    // Create 3D Cylindrical Laser Wave Ring
    const waveGeo = new THREE.RingGeometry(0.2, 0.6, 48);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI / 2;
    waveMesh.position.copy(this.group.position);
    waveMesh.position.y = 0.25;
    this.scene.add(waveMesh);

    this.lidarWaves.push({
      mesh: waveMesh,
      radius: 0.5,
      maxRadius: 28.0,
      center: this.group.position.clone(),
      opacity: 0.9,
      speed: 24.0
    });

    return true;
  }

  updateLidarWaves(delta, relicManager) {
    for (let i = this.lidarWaves.length - 1; i >= 0; i--) {
      const wave = this.lidarWaves[i];
      wave.radius += wave.speed * delta;
      wave.opacity = 1.0 - (wave.radius / wave.maxRadius);

      wave.mesh.scale.set(wave.radius, wave.radius, 1);
      wave.mesh.material.opacity = Math.max(0, wave.opacity);

      // Check relic intersection
      relicManager.triggerLidarHighlight(wave.center, wave.radius, performance.now() / 1000);

      if (wave.radius >= wave.maxRadius) {
        this.scene.remove(wave.mesh);
        wave.mesh.geometry.dispose();
        wave.mesh.material.dispose();
        this.lidarWaves.splice(i, 1);
      }
    }
  }

  resetPosition() {
    this.group.position.set(0, 0, 5);
    this.linearSpeed = 0;
    this.angularSpeed = 0;
    this.heading = 0;
    this.group.rotation.set(0, 0, 0);
  }
}
