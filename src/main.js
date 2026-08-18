import * as THREE from 'three';
import { Environment } from './environment.js';
import { RobotController } from './robot.js';
import { RelicManager } from './artifacts.js';
import { Radar } from './radar.js';
import { UIManager } from './ui.js';
import { audio } from './audio.js';

class YantraxGame {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    // Input States
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false
    };

    // Camera modes: 0: Third-person, 1: Isometric Top-down, 2: First-person sensor
    this.cameraMode = 0;
    this.cameraModesNames = ['3RD PERSON', 'TOP-DOWN SLAM', 'SENSOR FPV'];

    // Game state
    this.isStarted = false;
    this.isGameOver = false;

    this.initThree();
    this.initComponents();
    this.setupEvents();
    this.setupLoadingScreen();

    // Start render loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 8, 14);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.container.appendChild(this.renderer.domElement);
  }

  initComponents() {
    this.ui = new UIManager();
    this.environment = new Environment(this.scene);
    this.robot = new RobotController(this.scene);
    this.relicManager = new RelicManager(this.scene);
    this.radar = new Radar('radar-canvas');
  }

  setupLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    const startBtn = document.getElementById('start-btn');
    const progressBarFill = document.getElementById('progress-bar-fill');
    const loadingPercentage = document.getElementById('loading-percentage');
    const loadingStatus = document.getElementById('loading-status');

    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      if (progressBarFill) progressBarFill.style.width = `${progress}%`;
      if (loadingPercentage) loadingPercentage.textContent = `${progress}%`;

      if (progress === 50) {
        if (loadingStatus) loadingStatus.textContent = 'LOADING 3D YANTRAX CHASSIS & SENSORS...';
      } else if (progress === 75) {
        if (loadingStatus) loadingStatus.textContent = 'INITIALIZING RPLIDAR & HERITAGE DATABASE...';
      } else if (progress >= 100) {
        clearInterval(interval);
        if (loadingStatus) loadingStatus.textContent = 'SYSTEM READY [ONLINE]';
        if (startBtn) {
          startBtn.classList.remove('hidden');
          startBtn.disabled = false;
        }
      }
    }, 200);

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        audio.init();
        if (loadingScreen) {
          loadingScreen.style.opacity = '0';
          setTimeout(() => {
            loadingScreen.classList.add('hidden');
          }, 600);
        }
        this.isStarted = true;
        this.ui.showDialogue('Yantrax autonomous navigation online. Ready to document ancient heritage relics.', 5000);
      });
    }
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (!this.isStarted) return;
      const key = e.key.toLowerCase();

      if (key === 'w' || key === 'arrowup') this.keys.forward = true;
      if (key === 's' || key === 'arrowdown') this.keys.backward = true;
      if (key === 'a' || key === 'arrowleft') this.keys.left = true;
      if (key === 'd' || key === 'arrowright') this.keys.right = true;

      // Space or E: LiDAR Pulse
      if (e.code === 'Space' || key === 'e') {
        e.preventDefault();
        this.triggerLidar();
      }

      // F: Scan & Archive Relic
      if (key === 'f') {
        this.scanAndArchiveRelic();
      }

      // C: Switch Camera
      if (key === 'c') {
        this.cycleCamera();
      }

      // R: Reset robot
      if (key === 'r') {
        this.robot.resetPosition();
        this.ui.showToast('Robot position reset to origin');
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') this.keys.forward = false;
      if (key === 's' || key === 'arrowdown') this.keys.backward = false;
      if (key === 'a' || key === 'arrowleft') this.keys.left = false;
      if (key === 'd' || key === 'arrowright') this.keys.right = false;
    });

    // UI Buttons
    const camBtn = document.getElementById('cam-btn');
    if (camBtn) camBtn.onclick = () => this.cycleCamera();

    const lidarBtn = document.getElementById('lidar-btn');
    if (lidarBtn) lidarBtn.onclick = () => this.triggerLidar();

    const journalBtn = document.getElementById('journal-btn');
    if (journalBtn) {
      journalBtn.onclick = () => {
        const archived = this.relicManager.relics.find(r => r.archived);
        if (archived) {
          this.ui.openRelicModal(archived);
        } else {
          this.ui.showToast('No relics archived yet. Scan relics nearby with [F]!');
        }
      };
    }

    const mobileLidarBtn = document.getElementById('mobile-lidar-btn');
    if (mobileLidarBtn) mobileLidarBtn.onclick = () => this.triggerLidar();

    const mobileScanBtn = document.getElementById('mobile-scan-btn');
    if (mobileScanBtn) mobileScanBtn.onclick = () => this.scanAndArchiveRelic();

    // Restart game button
    const restartBtn = document.getElementById('restart-game-btn');
    if (restartBtn) {
      restartBtn.onclick = () => {
        location.reload();
      };
    }

    this.setupMobileJoystick();
  }

  setupMobileJoystick() {
    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !knob) return;

    let touchId = null;
    let startX = 0;
    let startY = 0;

    const handleStart = (clientX, clientY, id) => {
      touchId = id;
      const rect = zone.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
      handleMove(clientX, clientY);
    };

    const handleMove = (clientX, clientY) => {
      const dx = clientX - startX;
      const dy = clientY - startY;
      const dist = Math.hypot(dx, dy);
      const maxDist = 45;
      const angle = Math.atan2(dy, dx);

      const clampedDist = Math.min(dist, maxDist);
      const knobX = Math.cos(angle) * clampedDist;
      const knobY = Math.sin(angle) * clampedDist;

      knob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;

      const normX = knobX / maxDist;
      const normY = knobY / maxDist;

      this.keys.forward = normY < -0.3;
      this.keys.backward = normY > 0.3;
      this.keys.left = normX < -0.3;
      this.keys.right = normX > 0.3;
    };

    const handleEnd = () => {
      touchId = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.keys.forward = false;
      this.keys.backward = false;
      this.keys.left = false;
      this.keys.right = false;
    };

    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      handleStart(touch.clientX, touch.clientY, touch.identifier);
    });

    window.addEventListener('touchmove', (e) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          handleMove(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
          break;
        }
      }
    });

    window.addEventListener('touchend', (e) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          handleEnd();
          break;
        }
      }
    });
  }

  triggerLidar() {
    const pulsed = this.robot.triggerLidarPulse(this.relicManager);
    if (pulsed) {
      this.ui.showToast('RPLiDAR 360° Wave Emitted! Scanning surroundings...');
    } else if (this.robot.battery < 2.0) {
      this.ui.showToast('Low battery! Return to Solar Charging station to recharge.');
    }
  }

  scanAndArchiveRelic() {
    const closest = this.relicManager.getClosestRelic(this.robot.group.position, 4.5);
    if (closest) {
      if (!closest.archived) {
        closest.archived = true;
        closest.discovered = true;
        audio.playArtifactFound();
        this.ui.showToast(`[ARCHIVED] ${closest.data.name}`);
        this.ui.openRelicModal(closest);
        this.ui.showDialogue(`Identified and digitized: ${closest.data.name}. Origin: ${closest.data.origin}.`, 6000);

        // Check victory
        const remaining = this.relicManager.relics.filter(r => !r.archived).length;
        if (remaining === 0 && !this.isGameOver) {
          this.isGameOver = true;
          setTimeout(() => {
            this.ui.showVictory(this.relicManager.relics.length, this.robot.battery);
          }, 1200);
        }
      } else {
        this.ui.openRelicModal(closest);
      }
    } else {
      this.ui.showToast('No artifact in YOLO camera range. Move closer to inspect.');
    }
  }

  cycleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    if (this.ui.camName) {
      this.ui.camName.textContent = this.cameraModesNames[this.cameraMode];
    }
    this.ui.showToast(`Camera switched to: ${this.cameraModesNames[this.cameraMode]}`);
  }

  updateCamera(delta) {
    const robotPos = this.robot.group.position;
    const robotHeading = this.robot.heading;

    if (this.cameraMode === 0) {
      // 3rd Person Dynamic Chase Camera
      const dist = 7.0;
      const height = 4.5;
      const targetPos = new THREE.Vector3(
        robotPos.x - Math.sin(robotHeading) * dist,
        robotPos.y + height,
        robotPos.z - Math.cos(robotHeading) * dist
      );

      this.camera.position.lerp(targetPos, delta * 5);
      const lookTarget = robotPos.clone().add(new THREE.Vector3(0, 1.2, 0));
      this.camera.lookAt(lookTarget);
    } else if (this.cameraMode === 1) {
      // Top-Down SLAM View
      const targetPos = new THREE.Vector3(robotPos.x, 32, robotPos.z + 0.1);
      this.camera.position.lerp(targetPos, delta * 4);
      this.camera.lookAt(robotPos);
    } else if (this.cameraMode === 2) {
      // First Person Sensor View
      const eyePos = robotPos.clone().add(new THREE.Vector3(0, 1.3, 0));
      const lookDist = 10;
      const targetLook = new THREE.Vector3(
        robotPos.x + Math.sin(robotHeading) * lookDist,
        robotPos.y + 1.2,
        robotPos.z + Math.cos(robotHeading) * lookDist
      );
      this.camera.position.copy(eyePos);
      this.camera.lookAt(targetLook);
    }
  }

  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();

    if (this.isStarted) {
      this.robot.update(delta, this.keys, this.environment, this.relicManager);
      this.environment.update(delta, time);
      this.relicManager.update(delta, time, this.robot.group.position);
      this.radar.update(
        this.robot.group.position,
        this.robot.heading,
        this.relicManager.relics,
        this.environment.chargerPosition
      );
      this.ui.updateHUD(this.robot, this.relicManager);
    }

    this.updateCamera(delta);
    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  new YantraxGame();
});
