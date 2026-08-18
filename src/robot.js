import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { audio } from './audio.js';

export class RobotController {
  constructor(scene, isCompanion = false) {
    this.scene = scene;
    this.isCompanion = isCompanion;

    // Root Group (handles world position (x, y, z) and heading (rotation.y))
    this.group = new THREE.Group();
    this.group.position.set(isCompanion ? 3.0 : 0, 0, isCompanion ? 9.0 : 6);
    this.scene.add(this.group);

    // Chassis Group (child of root group - handles local pitch & roll suspension without gimbal cross-talk)
    this.chassisGroup = new THREE.Group();
    this.group.add(this.chassisGroup);

    // Kinematics parameters
    this.velocity = new THREE.Vector3();
    this.heading = 0; // 0 radians = Forward (+Z)
    this.linearSpeed = 0;
    this.angularSpeed = 0;

    // Speed & Handling
    this.maxSpeed = isCompanion ? 7.0 : 8.5;
    this.acceleration = 18.0;
    this.deceleration = 20.0;
    this.brakeForce = 28.0;
    this.turnSpeed = 3.4;
    this.turnAcceleration = 14.0;

    // Wheel animation tracking
    this.wheelMeshes = [];
    this.wheelRotation = { left: 0, right: 0 };
    this.wheelRadius = 0.24;
    this.trackWidth = 0.96;

    // Suspension & Chassis Dynamics
    this.targetPitch = 0;
    this.targetRoll = 0;
    this.currentPitch = 0;
    this.currentRoll = 0;

    // IMU Telemetry
    this.imu = {
      gForce: 1.0,
      slopeDeg: 0,
      pitchDeg: 0,
      rollDeg: 0,
      odometryDrift: 0.0
    };

    // Battery system
    this.battery = 100.0;
    this.isCharging = false;

    // LiDAR Wave animation
    this.lidarWaves = [];
    this.lidarCooldown = 0;

    // Sensors & Visualizers
    this.lidarMesh = null;
    this.lidarBeam = null;
    this.headlight = null;
    this.sensorRays = [];

    // Autonomous Navigation System
    this.autoMode = isCompanion ? 'FOLLOW' : 'MANUAL';
    this.targetWaypoint = null;
    this.targetName = '';
    this.commandQueue = [];
    this.currentCommand = null;
    this.patrolIndex = 0;
    this.autoScanPending = false;
    this.autoScanTimer = 0;
    this.statusMessage = isCompanion ? 'COMPANION YANTRAX-02 ONLINE' : 'SYSTEM READY [MANUAL]';

    // Visual Path Line
    this.pathLineMesh = null;
    if (!isCompanion) {
      this.createPathVisualizer();
      this.createSensorRaysVisualizer();
    }

    this.modelLoaded = false;
    this.loadModel();
    this.createSensorAccessories();
  }

  loadModel() {
    const loader = new GLTFLoader();

    this.fallbackMesh = this.createFallbackRobot();
    this.chassisGroup.add(this.fallbackMesh);

    loader.load(
      '/models/yantrax_1_body.glb',
      (gltf) => {
        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        const targetHeight = 1.5;
        const scaleFactor = targetHeight / Math.max(size.y, 0.1);
        model.scale.setScalar(scaleFactor);

        // Center on base
        model.position.set(
          -center.x * scaleFactor,
          -box.min.y * scaleFactor,
          -center.z * scaleFactor
        );

        // Model Face Alignment: Dedicated centered pivot wrapper rotated 180° so the front face/chest points FORWARD (+Z)
        const pivotWrapper = new THREE.Group();
        pivotWrapper.add(model);
        pivotWrapper.rotation.y = Math.PI;

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.roughness = 0.3;
              child.material.metalness = 0.7;
              if (this.isCompanion) {
                child.material.color = new THREE.Color(0xffaa22);
              }
              if (child.material.map) {
                child.material.map.colorSpace = THREE.SRGBColorSpace;
              }
            }
          }
        });

        if (this.fallbackMesh) {
          this.chassisGroup.remove(this.fallbackMesh);
          this.fallbackMesh = null;
        }

        this.chassisGroup.add(pivotWrapper);
        this.modelMesh = pivotWrapper;
        this.modelLoaded = true;
      },
      undefined,
      (error) => {
        console.warn('GLB load fallback used:', error);
      }
    );
  }

  createFallbackRobot() {
    const group = new THREE.Group();

    // Sleek White/Silver & Cyber-Cyan Main Body
    const bodyGeo = new THREE.BoxGeometry(0.85, 0.8, 0.65);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: this.isCompanion ? 0x223344 : 0xf0f4f8,
      metalness: 0.8,
      roughness: 0.2
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.55;
    body.castShadow = true;
    group.add(body);

    // Front Screen (+Z is Front)
    const screenGeo = new THREE.PlaneGeometry(0.5, 0.65);
    const screenMat = new THREE.MeshStandardMaterial({
      color: this.isCompanion ? 0xffb703 : 0x00f0ff,
      emissive: this.isCompanion ? 0xff9900 : 0x00c8ff,
      emissiveIntensity: 0.8,
      roughness: 0.1
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 0.6, 0.33);
    group.add(screen);

    // Front Green/Cyan Navigation LED Strip
    const ledGeo = new THREE.BoxGeometry(0.4, 0.05, 0.05);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(0, 0.95, 0.34);
    group.add(led);

    // Left & Right Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.5 });
    
    const leftWheel = new THREE.Mesh(wheelGeo, wheelMat);
    leftWheel.rotation.z = Math.PI / 2;
    leftWheel.position.set(-0.48, 0.24, 0);
    leftWheel.castShadow = true;
    group.add(leftWheel);
    this.wheelMeshes.push({ mesh: leftWheel, side: 'left' });

    const rightWheel = leftWheel.clone();
    rightWheel.position.set(0.48, 0.24, 0);
    group.add(rightWheel);
    this.wheelMeshes.push({ mesh: rightWheel, side: 'right' });

    // Front & Rear Caster Wheels
    const casterGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const casterMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9 });
    const frontCaster = new THREE.Mesh(casterGeo, casterMat);
    frontCaster.position.set(0, 0.08, 0.35);
    group.add(frontCaster);

    const rearCaster = new THREE.Mesh(casterGeo, casterMat);
    rearCaster.position.set(0, 0.08, -0.35);
    group.add(rearCaster);

    return group;
  }

  createSensorAccessories() {
    // 1. RPLiDAR A1 Elevated Dome
    const lidarGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.14, 20);
    const lidarMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.1
    });
    this.lidarMesh = new THREE.Mesh(lidarGeo, lidarMat);
    this.lidarMesh.position.set(0, 1.55, 0);
    this.chassisGroup.add(this.lidarMesh);

    // Visible Laser Ray
    const beamGeo = new THREE.ConeGeometry(0.04, 3.0, 8);
    const beamMat = new THREE.MeshBasicMaterial({
      color: this.isCompanion ? 0xffb703 : 0x00f0ff,
      transparent: true,
      opacity: 0.7
    });
    this.lidarBeam = new THREE.Mesh(beamGeo, beamMat);
    this.lidarBeam.rotation.x = Math.PI / 2;
    this.lidarBeam.position.set(0, 0, 1.5);
    this.lidarMesh.add(this.lidarBeam);

    // Dual Forward Headlights pointing directly forward (+Z)
    this.headlight = new THREE.SpotLight(0xffffff, 3.5, 26, Math.PI / 4.5, 0.35, 1.2);
    this.headlight.position.set(0, 1.3, 0.35);
    this.headlight.target.position.set(0, 0.2, 10);
    this.chassisGroup.add(this.headlight);
    this.chassisGroup.add(this.headlight.target);
  }

  createPathVisualizer() {
    const maxPoints = 50;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(maxPoints * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.LineDashedMaterial({
      color: 0x06d6a0,
      linewidth: 3,
      scale: 1,
      dashSize: 0.6,
      gapSize: 0.3,
      transparent: true,
      opacity: 0.9
    });

    this.pathLineMesh = new THREE.Line(geometry, material);
    this.pathLineMesh.computeLineDistances();
    this.scene.add(this.pathLineMesh);
    this.pathLineMesh.visible = false;
  }

  createSensorRaysVisualizer() {
    this.sensorRayGroup = new THREE.Group();
    this.chassisGroup.add(this.sensorRayGroup);

    const rayAngles = [-0.65, -0.32, 0, 0.32, 0.65];
    this.sensorRayData = rayAngles.map(angle => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.sin(angle) * 4.0, 0, Math.cos(angle) * 4.0)
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.45
      });
      const line = new THREE.Line(geo, mat);
      line.position.set(0, 0.5, 0.3);
      this.sensorRayGroup.add(line);
      return { angle, line, mat };
    });
  }

  update(delta, keys, environment, relicManager, pointCloudManager = null, leaderRobot = null) {
    if (this.lidarCooldown > 0) {
      this.lidarCooldown -= delta;
    }

    // Kinematics & Movement
    if (this.isCompanion && leaderRobot) {
      this.updateCompanionFollow(delta, leaderRobot, environment);
    } else if (this.autoMode !== 'MANUAL') {
      this.updateAutonomousLogic(delta, environment, relicManager, pointCloudManager);
    } else {
      this.updateManualKinematics(delta, keys, environment);
      if (this.pathLineMesh) this.pathLineMesh.visible = false;
    }

    // Suspension & Terrain Slope Physics
    this.updateSuspensionAndTerrain(delta, environment);

    // Sensor Rays Obstacle Check
    if (!this.isCompanion) {
      this.updateSensorRays(environment);
    }

    // Rotate RPLiDAR Dome
    if (this.lidarMesh) {
      this.lidarMesh.rotation.y += delta * 15;
    }

    // Solar Charging Check
    const distToCharger = this.group.position.distanceTo(environment.chargerPosition);
    if (distToCharger < 2.8) {
      if (!this.isCharging && !this.isCompanion) {
        audio.playRecharge();
      }
      this.isCharging = true;
      this.battery = Math.min(100.0, this.battery + 22.0 * delta);
    } else {
      this.isCharging = false;
      this.battery = Math.max(0, this.battery - 0.018 * delta);
    }

    // Motor Sound
    if (!this.isCompanion) {
      audio.updateMotorSound(this.linearSpeed / this.maxSpeed);
    }

    // LiDAR Wave Expansion
    this.updateLidarWaves(delta, relicManager);
  }

  updateSuspensionAndTerrain(delta, environment) {
    const posX = this.group.position.x;
    const posZ = this.group.position.z;

    const targetY = environment.getTerrainHeight(posX, posZ);
    const terrainNormal = environment.getTerrainNormal(posX, posZ);

    // Smooth spring suspension interpolation
    this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, targetY, delta * 12);

    // Slope Pitch calculation: Project terrain normal onto robot's forward vector
    const forwardVec = new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
    const rightVec = new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));

    const slopePitch = forwardVec.dot(new THREE.Vector3(-terrainNormal.x, 0, -terrainNormal.z)) * 0.9;
    const slopeRoll = rightVec.dot(new THREE.Vector3(-terrainNormal.x, 0, -terrainNormal.z)) * 0.9;

    const accelPitch = (this.linearSpeed / this.maxSpeed) * -0.06;
    const turnCentrifugalRoll = (this.angularSpeed / this.turnSpeed) * (this.linearSpeed / this.maxSpeed) * 0.12;

    this.targetPitch = slopePitch + accelPitch;
    this.targetRoll = slopeRoll + turnCentrifugalRoll;

    this.currentPitch = THREE.MathUtils.lerp(this.currentPitch, this.targetPitch, delta * 8);
    this.currentRoll = THREE.MathUtils.lerp(this.currentRoll, this.targetRoll, delta * 8);

    // Apply local pitch and roll directly to chassis group (independent of heading)
    this.chassisGroup.rotation.x = this.currentPitch;
    this.chassisGroup.rotation.z = this.currentRoll;

    // Update IMU Telemetry
    const slopeAngleRad = Math.acos(THREE.MathUtils.clamp(terrainNormal.y, -1, 1));
    this.imu.slopeDeg = Math.round(THREE.MathUtils.radToDeg(slopeAngleRad));
    this.imu.pitchDeg = Math.round(THREE.MathUtils.radToDeg(this.currentPitch));
    this.imu.rollDeg = Math.round(THREE.MathUtils.radToDeg(this.currentRoll));

    const accelG = Math.abs(this.linearSpeed / this.maxSpeed) * 0.6;
    const turnG = Math.abs((this.angularSpeed * this.linearSpeed) / 10.0);
    this.imu.gForce = parseFloat((1.0 + Math.hypot(accelG, turnG)).toFixed(2));

    if (Math.abs(this.linearSpeed) > 0.5) {
      this.imu.odometryDrift = Math.min(4.8, this.imu.odometryDrift + Math.abs(this.linearSpeed) * 0.0004 * delta);
    }
  }

  updateCompanionFollow(delta, leader, environment) {
    const offsetDistance = 3.5;
    const targetPos = leader.group.position.clone().add(new THREE.Vector3(
      -Math.sin(leader.heading) * offsetDistance + 1.2,
      0,
      -Math.cos(leader.heading) * offsetDistance
    ));

    const dx = targetPos.x - this.group.position.x;
    const dz = targetPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 1.0) {
      const targetAngle = Math.atan2(dx, dz);
      let angleDiff = targetAngle - this.heading;
      angleDiff = (angleDiff + Math.PI) % (2 * Math.PI) - Math.PI;

      this.angularSpeed = Math.sign(angleDiff) * Math.min(this.turnSpeed, Math.abs(angleDiff) * 3.5);
      this.heading += this.angularSpeed * delta;
      this.heading = (this.heading + Math.PI) % (2 * Math.PI) - Math.PI;
      this.group.rotation.y = this.heading;

      const targetSpeed = Math.min(this.maxSpeed * 0.9, dist * 2.0);
      this.linearSpeed = THREE.MathUtils.lerp(this.linearSpeed, targetSpeed, delta * 4.0);
      this.applyMovementWithCollision(this.linearSpeed * delta, environment);
      this.animateWheels(delta);
    } else {
      this.linearSpeed = 0;
      this.angularSpeed = 0;
    }
  }

  updateManualKinematics(delta, keys, environment) {
    let targetLinear = 0;
    let targetAngular = 0;

    if (this.battery > 0) {
      // Forward moves the FRONT of the robot (+Z)
      if (keys.forward) targetLinear += 1.0;
      // Backward reverses the robot (-Z)
      if (keys.backward) targetLinear -= 1.0;
      // Left turns counter-clockwise towards -X
      if (keys.left) targetAngular -= 1.0;
      // Right turns clockwise towards +X
      if (keys.right) targetAngular += 1.0;
    }

    if (targetLinear > 0) {
      if (this.linearSpeed < 0) {
        this.linearSpeed = Math.min(0, this.linearSpeed + this.brakeForce * delta);
      } else {
        this.linearSpeed = Math.min(this.maxSpeed, this.linearSpeed + this.acceleration * delta);
      }
      this.battery = Math.max(0, this.battery - 0.28 * delta);
    } else if (targetLinear < 0) {
      if (this.linearSpeed > 0) {
        this.linearSpeed = Math.max(0, this.linearSpeed - this.brakeForce * delta);
      } else {
        this.linearSpeed = Math.max(-this.maxSpeed * 0.55, this.linearSpeed - this.acceleration * 0.8 * delta);
      }
      this.battery = Math.max(0, this.battery - 0.22 * delta);
    } else {
      if (this.linearSpeed > 0) {
        this.linearSpeed = Math.max(0, this.linearSpeed - this.deceleration * delta);
      } else if (this.linearSpeed < 0) {
        this.linearSpeed = Math.min(0, this.linearSpeed + this.deceleration * delta);
      }
    }

    const targetAngularVel = targetAngular * this.turnSpeed;
    this.angularSpeed = THREE.MathUtils.lerp(this.angularSpeed, targetAngularVel, delta * this.turnAcceleration);

    this.heading += this.angularSpeed * delta;
    this.heading = (this.heading + Math.PI) % (2 * Math.PI) - Math.PI;
    this.group.rotation.y = this.heading;

    this.applyMovementWithCollision(this.linearSpeed * delta, environment);
    this.animateWheels(delta);
  }

  applyMovementWithCollision(moveDist, environment) {
    if (Math.abs(moveDist) < 0.0001) return;

    // Movement vector in world space based on heading
    const forwardVec = new THREE.Vector3(
      Math.sin(this.heading) * moveDist,
      0,
      Math.cos(this.heading) * moveDist
    );

    const targetPos = this.group.position.clone().add(forwardVec);
    targetPos.y = environment.getTerrainHeight(targetPos.x, targetPos.z);

    if (!environment.checkCollision(targetPos, 0.85)) {
      this.group.position.copy(targetPos);
      return;
    }

    // Slide along X
    const posX = this.group.position.clone().add(new THREE.Vector3(forwardVec.x, 0, 0));
    posX.y = environment.getTerrainHeight(posX.x, posX.z);
    if (!environment.checkCollision(posX, 0.85)) {
      this.group.position.copy(posX);
      return;
    }

    // Slide along Z
    const posZ = this.group.position.clone().add(new THREE.Vector3(0, 0, forwardVec.z));
    posZ.y = environment.getTerrainHeight(posZ.x, posZ.z);
    if (!environment.checkCollision(posZ, 0.85)) {
      this.group.position.copy(posZ);
      return;
    }

    this.linearSpeed = 0;
  }

  animateWheels(delta) {
    const v = this.linearSpeed;
    const w = this.angularSpeed;

    const vL = v - w * (this.trackWidth / 2);
    const vR = v + w * (this.trackWidth / 2);

    this.wheelRotation.left += (vL / this.wheelRadius) * delta;
    this.wheelRotation.right += (vR / this.wheelRadius) * delta;

    this.wheelMeshes.forEach(wItem => {
      if (wItem.mesh) {
        const rot = wItem.side === 'left' ? this.wheelRotation.left : this.wheelRotation.right;
        wItem.mesh.rotation.x = rot;
      }
    });
  }

  updateSensorRays(environment) {
    if (!this.sensorRayGroup) return;

    const rayDist = 4.0;
    this.sensorRayData.forEach(({ angle, line, mat }) => {
      const totalAngle = this.heading + angle;
      const endWorld = new THREE.Vector3(
        this.group.position.x + Math.sin(totalAngle) * rayDist,
        this.group.position.y + 0.5,
        this.group.position.z + Math.cos(totalAngle) * rayDist
      );

      const hasObstacle = environment.checkCollision(endWorld, 0.5);

      if (hasObstacle) {
        mat.color.setHex(0xef476f);
        mat.opacity = 0.85;
      } else {
        mat.color.setHex(0x00f0ff);
        mat.opacity = 0.35;
      }
    });
  }

  setAutonomousDestination(target, name = 'Target Waypoint') {
    this.targetWaypoint = target.clone();
    this.targetName = name;
    this.autoMode = 'GOTO';
    this.statusMessage = `AUTONOMOUS: NAVIGATING TO ${name.toUpperCase()}`;
    this.updatePathLine();
  }

  startAutonomousPatrol(relicManager) {
    this.autoMode = 'PATROL';
    this.patrolIndex = 0;
    this.statusMessage = 'AUTONOMOUS: HERITAGE PATROL TOUR STARTED';
    this.nextPatrolWaypoint(relicManager);
  }

  startAutonomousDocking(environment) {
    this.targetWaypoint = environment.chargerPosition.clone();
    this.targetName = 'Solar Charging Station';
    this.autoMode = 'DOCK';
    this.statusMessage = 'AUTONOMOUS: DOCKING AT SOLAR CHARGER';
    this.updatePathLine();
  }

  cancelAutonomous() {
    this.autoMode = 'MANUAL';
    this.targetWaypoint = null;
    this.commandQueue = [];
    this.currentCommand = null;
    this.linearSpeed = 0;
    this.angularSpeed = 0;
    this.statusMessage = 'MANUAL CONTROL ACTIVE';
    if (this.pathLineMesh) this.pathLineMesh.visible = false;
  }

  nextPatrolWaypoint(relicManager) {
    const unarchived = relicManager.relics.filter(r => !r.archived);
    if (unarchived.length === 0) {
      this.statusMessage = 'AUTONOMOUS: ALL RELICS DOCUMENTED! RETURNING TO BASE...';
      this.autoMode = 'DOCK';
      this.targetWaypoint = new THREE.Vector3(0, 0, 0);
      this.updatePathLine();
      return;
    }

    const nextRelic = unarchived[this.patrolIndex % unarchived.length];
    this.patrolIndex++;
    this.targetWaypoint = nextRelic.position.clone();
    this.targetName = nextRelic.data.name;
    this.statusMessage = `AUTONOMOUS PATROL: TARGET -> ${nextRelic.data.name}`;
    this.updatePathLine();
  }

  updateAutonomousLogic(delta, environment, relicManager, pointCloudManager = null) {
    if (!this.targetWaypoint) {
      this.cancelAutonomous();
      return;
    }

    if (this.autoScanPending) {
      this.linearSpeed = 0;
      this.angularSpeed = 0;
      this.autoScanTimer += delta;
      if (this.autoScanTimer > 2.2) {
        this.autoScanPending = false;
        this.autoScanTimer = 0;
        if (this.autoMode === 'PATROL') {
          this.nextPatrolWaypoint(relicManager);
        } else {
          this.statusMessage = `AUTONOMOUS: REACHED ${this.targetName.toUpperCase()}`;
          this.cancelAutonomous();
        }
      }
      return;
    }

    const currentPos = this.group.position;
    const dx = this.targetWaypoint.x - currentPos.x;
    const dz = this.targetWaypoint.z - currentPos.z;
    const dist = Math.hypot(dx, dz);

    this.updatePathLine();

    const arrivalThreshold = (this.autoMode === 'DOCK') ? 1.5 : 3.8;
    if (dist < arrivalThreshold) {
      this.linearSpeed = 0;
      this.angularSpeed = 0;

      if (this.autoMode === 'PATROL' || this.autoMode === 'GOTO') {
        this.triggerLidarPulse(relicManager, pointCloudManager, environment);
        this.autoScanPending = true;
        this.statusMessage = `AUTONOMOUS: SCANNING & ARCHIVING ${this.targetName.toUpperCase()}...`;
        return;
      }

      if (this.autoMode === 'DOCK') {
        this.statusMessage = 'AUTONOMOUS: DOCKED AT SOLAR CHARGER [CHARGING]';
        this.autoMode = 'MANUAL';
        if (this.pathLineMesh) this.pathLineMesh.visible = false;
        return;
      }
    }

    const targetAngle = Math.atan2(dx, dz);
    let angleDiff = targetAngle - this.heading;
    angleDiff = (angleDiff + Math.PI) % (2 * Math.PI) - Math.PI;

    let avoidanceAngle = 0;
    const checkAngles = [-0.5, 0, 0.5];
    for (const ca of checkAngles) {
      const probeAngle = this.heading + ca;
      const probePos = currentPos.clone().add(new THREE.Vector3(
        Math.sin(probeAngle) * 3.2,
        0,
        Math.cos(probeAngle) * 3.2
      ));
      if (environment.checkCollision(probePos, 0.8)) {
        avoidanceAngle += (ca <= 0 ? 0.9 : -0.9);
      }
    }

    const finalTargetAngle = angleDiff + avoidanceAngle;

    if (Math.abs(finalTargetAngle) > 0.15) {
      this.angularSpeed = Math.sign(finalTargetAngle) * Math.min(this.turnSpeed, Math.abs(finalTargetAngle) * 3.0);
    } else {
      this.angularSpeed = 0;
    }

    this.heading += this.angularSpeed * delta;
    this.heading = (this.heading + Math.PI) % (2 * Math.PI) - Math.PI;
    this.group.rotation.y = this.heading;

    const alignmentFactor = Math.max(0, Math.cos(finalTargetAngle));
    const targetSpeed = Math.min(this.maxSpeed * 0.75, dist * 1.5) * alignmentFactor;

    this.linearSpeed = THREE.MathUtils.lerp(this.linearSpeed, targetSpeed, delta * 4.0);
    this.applyMovementWithCollision(this.linearSpeed * delta, environment);
    this.animateWheels(delta);

    this.battery = Math.max(0, this.battery - 0.22 * delta);
  }

  updatePathLine() {
    if (!this.pathLineMesh || !this.targetWaypoint) return;
    this.pathLineMesh.visible = true;

    const currentPos = this.group.position;
    const posAttr = this.pathLineMesh.geometry.attributes.position;

    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = THREE.MathUtils.lerp(currentPos.x, this.targetWaypoint.x, t);
      const pz = THREE.MathUtils.lerp(currentPos.z, this.targetWaypoint.z, t);
      posAttr.setXYZ(i, px, currentPos.y + 0.05, pz);
    }

    posAttr.needsUpdate = true;
    this.pathLineMesh.geometry.setDrawRange(0, steps + 1);
  }

  executeCommandString(cmdStr, environment, relicManager, pointCloudManager = null) {
    const raw = cmdStr.trim().toLowerCase();
    if (!raw) return { success: false, msg: 'Empty command.' };

    const parts = raw.split(/\s+/);
    const cmd = parts[0];
    const arg1 = parts[1];
    const arg2 = parts[2];

    if (cmd === 'help') {
      return {
        success: true,
        msg: `Commands: forward <m>, back <m>, turn <deg>, goto <relic/x z>, patrol, dock, scan, reset, stop`
      };
    }

    if (cmd === 'stop' || cmd === 'cancel') {
      this.cancelAutonomous();
      return { success: true, msg: 'Autonomous execution stopped. Manual mode active.' };
    }

    if (cmd === 'patrol' || cmd === 'explore') {
      this.startAutonomousPatrol(relicManager);
      return { success: true, msg: 'Started autonomous heritage exploration patrol.' };
    }

    if (cmd === 'dock' || cmd === 'charge' || cmd === 'home') {
      this.startAutonomousDocking(environment);
      return { success: true, msg: 'Autonomous docking route planned to Solar Station.' };
    }

    if (cmd === 'scan' || cmd === 'lidar') {
      const pulsed = this.triggerLidarPulse(relicManager, pointCloudManager, environment);
      return {
        success: pulsed,
        msg: pulsed ? 'LiDAR 360° SLAM pulse & point cloud emitted.' : 'Scan failed: Low battery or cooling down.'
      };
    }

    if (cmd === 'reset') {
      this.resetPosition();
      return { success: true, msg: 'Robot repositioned to starting coordinates.' };
    }

    if (cmd === 'forward' || cmd === 'fwd') {
      const dist = parseFloat(arg1) || 3.0;
      const targetPos = this.group.position.clone().add(new THREE.Vector3(
        Math.sin(this.heading) * dist,
        0,
        Math.cos(this.heading) * dist
      ));
      this.setAutonomousDestination(targetPos, `Forward ${dist}m`);
      return { success: true, msg: `Moving forward ${dist} meters.` };
    }

    if (cmd === 'backward' || cmd === 'back') {
      const dist = parseFloat(arg1) || 3.0;
      const targetPos = this.group.position.clone().add(new THREE.Vector3(
        -Math.sin(this.heading) * dist,
        0,
        -Math.cos(this.heading) * dist
      ));
      this.setAutonomousDestination(targetPos, `Reverse ${dist}m`);
      return { success: true, msg: `Reversing ${dist} meters.` };
    }

    if (cmd === 'turn' || cmd === 'left' || cmd === 'right') {
      let deg = parseFloat(arg1) || 90;
      if (cmd === 'left') deg = -Math.abs(deg);
      if (cmd === 'right') deg = Math.abs(deg);
      const rad = THREE.MathUtils.degToRad(deg);
      this.heading += rad;
      this.heading = (this.heading + Math.PI) % (2 * Math.PI) - Math.PI;
      this.group.rotation.y = this.heading;
      return { success: true, msg: `Turned ${deg}° (Heading: ${Math.round(THREE.MathUtils.radToDeg(this.heading))}°)` };
    }

    if (cmd === 'goto' || cmd === 'nav') {
      if (!arg1) return { success: false, msg: 'Specify relic name (e.g. "goto nataraja") or coordinates "goto 10 -15"' };

      const x = parseFloat(arg1);
      const z = parseFloat(arg2);
      if (!isNaN(x) && !isNaN(z)) {
        this.setAutonomousDestination(new THREE.Vector3(x, 0, z), `Coords (${x}, ${z})`);
        return { success: true, msg: `Navigating to coordinates (${x}, ${z}).` };
      }

      const query = parts.slice(1).join(' ');
      const match = relicManager.relics.find(r =>
        r.data.name.toLowerCase().includes(query) ||
        r.data.id.toLowerCase().includes(query)
      );

      if (match) {
        this.setAutonomousDestination(match.position, match.data.name);
        return { success: true, msg: `Navigating to ${match.data.name}...` };
      } else {
        return { success: false, msg: `Relic matching "${query}" not found in database.` };
      }
    }

    return { success: false, msg: `Unknown command "${cmd}". Type "help" for command list.` };
  }

  triggerLidarPulse(relicManager, pointCloudManager = null, environment = null) {
    if (this.lidarCooldown > 0 || this.battery < 2.0) return false;

    this.lidarCooldown = 1.2;
    this.battery = Math.max(0, this.battery - 2.5);
    this.imu.odometryDrift = 0.0;
    audio.playLidarPulse();

    const waveGeo = new THREE.RingGeometry(0.3, 0.8, 64);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI / 2;
    waveMesh.position.copy(this.group.position);
    waveMesh.position.y += 0.3;
    this.scene.add(waveMesh);

    this.lidarWaves.push({
      mesh: waveMesh,
      radius: 0.5,
      maxRadius: 30.0,
      center: this.group.position.clone(),
      opacity: 0.95,
      speed: 26.0
    });

    if (pointCloudManager && environment) {
      pointCloudManager.addScanCloud(this.group.position, 24.0, 300, environment);
    }

    return true;
  }

  updateLidarWaves(delta, relicManager) {
    for (let i = this.lidarWaves.length - 1; i >= 0; i--) {
      const wave = this.lidarWaves[i];
      wave.radius += wave.speed * delta;
      wave.opacity = 1.0 - (wave.radius / wave.maxRadius);

      wave.mesh.scale.set(wave.radius, wave.radius, 1);
      wave.mesh.material.opacity = Math.max(0, wave.opacity);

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
    this.cancelAutonomous();
    this.group.position.set(0, 0, 6);
    this.linearSpeed = 0;
    this.angularSpeed = 0;
    this.heading = 0;
    this.currentPitch = 0;
    this.currentRoll = 0;
    this.group.rotation.set(0, 0, 0);
    this.chassisGroup.rotation.set(0, 0, 0);
  }
}
