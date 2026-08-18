import * as THREE from 'three';
import { Environment } from './environment.js';
import { RobotController } from './robot.js';
import { RelicManager } from './artifacts.js';
import { Radar } from './radar.js';
import { UIManager } from './ui.js';
import { audio } from './audio.js';
import { PointCloudManager } from './pointcloud.js';
import { PhysicsWorld } from './physics.js';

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
    this.cameraModesNames = ['3RD PERSON CHASE', 'TOP-DOWN SLAM', 'SENSOR FPV'];

    // Time of day modes
    this.timeModes = ['day', 'sunset', 'night'];
    this.timeModeIndex = 0;

    // Game state
    this.isStarted = false;
    this.isGameOver = false;

    // Companion Robot
    this.companionRobot = null;

    // Raycaster for click-to-move waypoint
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.initThree();
    this.initComponents();
    this.setupEvents();
    this.setupLoadingScreen();

    // Start render loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd6ecff);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );
    this.camera.position.set(0, 7, 14);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    this.container.appendChild(this.renderer.domElement);
  }

  initComponents() {
    this.ui = new UIManager();
    this.physics = new PhysicsWorld(this.scene);
    this.environment = new Environment(this.scene, this.physics);
    this.robot = new RobotController(this.scene, false);
    this.relicManager = new RelicManager(this.scene);
    this.radar = new Radar('radar-canvas');
    this.pointCloud = new PointCloudManager(this.scene);
  }

  switchLevel(levelId) {
    this.isGameOver = false;
    this.environment.buildLevel(levelId);
    this.relicManager.loadLevelRelics(levelId);
    this.robot.resetPosition();
    this.pointCloud.clear();

    if (this.companionRobot) {
      this.companionRobot.resetPosition();
    }

    const levelNames = {
      hampi: 'ANCIENT HAMPI RUINS EXPLORATION',
      ajanta: 'AJANTA & ELLORA SUBTERRANEAN CAVES',
      nalanda: 'NALANDA SACRED UNIVERSITY VAULT'
    };

    const missionBanner = document.querySelector('.mission-name');
    if (missionBanner) missionBanner.textContent = levelNames[levelId] || 'ANCIENT HERITAGE SITE';

    if (this.ui.levelSelect) this.ui.levelSelect.value = levelId;
    this.ui.showToast(`Switched to: ${levelNames[levelId]}`);
    this.ui.showDialogue(`Now exploring ${levelNames[levelId]}. Traverse ramps and inspect cultural relics.`, 5000);
  }

  cycleTimeOfDay() {
    this.timeModeIndex = (this.timeModeIndex + 1) % this.timeModes.length;
    const mode = this.timeModes[this.timeModeIndex];
    this.environment.setTimeOfDay(mode);

    if (this.ui.todName) {
      this.ui.todName.textContent = mode.toUpperCase();
    }
    this.ui.showToast(`Lighting: ${mode.toUpperCase()}`);
  }

  toggleCompanionRobot() {
    if (!this.companionRobot) {
      this.companionRobot = new RobotController(this.scene, true);
      this.ui.showToast('🤖 Yantrax-02 Companion Support Unit deployed in formation!');
      this.ui.showDialogue('Yantrax-02 companion unit online. Autonomous fleet formation active.', 5000);
    } else {
      this.scene.remove(this.companionRobot.group);
      this.companionRobot = null;
      this.ui.showToast('Yantrax-02 recalled to base.');
    }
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
        if (loadingStatus) loadingStatus.textContent = 'INITIALIZING 3D PHYSICS & RAYCAST SUSPENSION...';
      } else if (progress === 75) {
        if (loadingStatus) loadingStatus.textContent = 'GENERATING 3D RAMPS & PUSHABLE DEBRIS...';
      } else if (progress >= 100) {
        clearInterval(interval);
        if (loadingStatus) loadingStatus.textContent = 'SYSTEM READY [ONLINE]';
        if (startBtn) {
          startBtn.classList.remove('hidden');
          startBtn.disabled = false;
        }
      }
    }, 150);

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        audio.init();
        if (loadingScreen) {
          loadingScreen.style.opacity = '0';
          setTimeout(() => {
            loadingScreen.classList.add('hidden');
          }, 500);
        }
        this.isStarted = true;
        this.ui.showDialogue('Physics engine online. 3D ramps, dynamic debris pushing, and suspension active.', 5000);
      });
    }
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      if (this.ui.relicViewer) this.ui.relicViewer.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isStarted) return;

      if (document.activeElement === this.ui.cliInput) {
        if (e.key === 'Escape') {
          this.ui.toggleCli(false);
        } else if (e.key === 'Enter') {
          this.handleCliSubmit();
        }
        return;
      }

      const key = e.key.toLowerCase();

      if (key === 'w' || key === 'arrowup') {
        this.keys.forward = true;
        if (this.robot.autoMode !== 'MANUAL') this.robot.cancelAutonomous();
      }
      if (key === 's' || key === 'arrowdown') {
        this.keys.backward = true;
        if (this.robot.autoMode !== 'MANUAL') this.robot.cancelAutonomous();
      }
      if (key === 'a' || key === 'arrowleft') {
        this.keys.left = true;
        if (this.robot.autoMode !== 'MANUAL') this.robot.cancelAutonomous();
      }
      if (key === 'd' || key === 'arrowright') {
        this.keys.right = true;
        if (this.robot.autoMode !== 'MANUAL') this.robot.cancelAutonomous();
      }

      if (e.code === 'Space' || key === 'e') {
        e.preventDefault();
        this.triggerLidar();
      }

      if (key === 'f') {
        this.scanAndArchiveRelic();
      }

      if (key === 'c') {
        this.cycleCamera();
      }

      if (key === 'n') {
        this.cycleTimeOfDay();
      }

      if (key === 'm') {
        this.toggleCompanionRobot();
      }

      if (key === '1') this.switchLevel('hampi');
      if (key === '2') this.switchLevel('ajanta');
      if (key === '3') this.switchLevel('nalanda');

      if (key === 'p') {
        this.startPatrol();
      }

      if (key === 'h') {
        this.startDocking();
      }

      if (key === '/' || key === 't') {
        e.preventDefault();
        this.ui.toggleCli();
      }

      if (key === 'r') {
        this.robot.resetPosition();
        this.ui.showToast('Robot position reset to origin');
      }

      if (e.key === 'Escape') {
        this.robot.cancelAutonomous();
        this.ui.archiveModal.classList.add('hidden');
        if (this.ui.relicViewer) this.ui.relicViewer.isActive = false;
        this.ui.toggleCli(false);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (document.activeElement === this.ui.cliInput) return;
      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') this.keys.forward = false;
      if (key === 's' || key === 'arrowdown') this.keys.backward = false;
      if (key === 'a' || key === 'arrowleft') this.keys.left = false;
      if (key === 'd' || key === 'arrowright') this.keys.right = false;
    });

    // Click-to-Move on Ground or Ramps
    window.addEventListener('pointerdown', (e) => {
      if (!this.isStarted || e.target.closest('#hud') || e.target.closest('#cli-container') || e.target.closest('.modal-card')) return;
      if (e.button !== 0) return;

      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);

      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const targetPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(groundPlane, targetPoint)) {
        if (Math.abs(targetPoint.x) < 40 && Math.abs(targetPoint.z) < 40) {
          const terrainH = this.environment.getTerrainHeight(targetPoint.x, targetPoint.z);
          targetPoint.y = terrainH;
          this.robot.setAutonomousDestination(targetPoint, `(${targetPoint.x.toFixed(1)}, ${targetPoint.z.toFixed(1)})`);
          this.ui.showToast(`Autonomous waypoint set: (${targetPoint.x.toFixed(1)}, ${targetPoint.z.toFixed(1)})`);
        }
      }
    });

    // UI Buttons
    const camBtn = document.getElementById('cam-btn');
    if (camBtn) camBtn.onclick = () => this.cycleCamera();

    const todBtn = document.getElementById('tod-btn');
    if (todBtn) todBtn.onclick = () => this.cycleTimeOfDay();

    const companionBtn = document.getElementById('companion-btn');
    if (companionBtn) companionBtn.onclick = () => this.toggleCompanionRobot();

    const levelSelect = document.getElementById('level-select');
    if (levelSelect) {
      levelSelect.onchange = (e) => {
        this.switchLevel(e.target.value);
      };
    }

    const lidarBtn = document.getElementById('lidar-btn');
    if (lidarBtn) lidarBtn.onclick = () => this.triggerLidar();

    const autoPatrolBtn = document.getElementById('auto-patrol-btn');
    if (autoPatrolBtn) autoPatrolBtn.onclick = () => this.startPatrol();

    const autoDockBtn = document.getElementById('auto-dock-btn');
    if (autoDockBtn) autoDockBtn.onclick = () => this.startDocking();

    const stopBtn = document.getElementById('stop-btn');
    if (stopBtn) {
      stopBtn.onclick = () => {
        this.robot.cancelAutonomous();
        this.ui.showToast('Autonomous mode halted. Manual control active.');
      };
    }

    const cliToggleBtn = document.getElementById('cli-toggle-btn');
    if (cliToggleBtn) cliToggleBtn.onclick = () => this.ui.toggleCli();

    const cliSendBtn = document.getElementById('cli-send-btn');
    if (cliSendBtn) cliSendBtn.onclick = () => this.handleCliSubmit();

    document.querySelectorAll('.cli-pill-btn').forEach(btn => {
      btn.onclick = () => {
        const cmd = btn.getAttribute('data-cmd');
        if (cmd) {
          if (this.ui.cliInput) this.ui.cliInput.value = cmd;
          this.handleCliSubmit();
        }
      };
    });

    const journalBtn = document.getElementById('journal-btn');
    if (journalBtn) {
      journalBtn.onclick = () => {
        const archived = this.relicManager.relics.find(r => r.archived);
        if (archived) {
          this.ui.openRelicModal(archived);
        } else {
          this.ui.showToast('No relics archived yet. Drive close or type "patrol" to explore!');
        }
      };
    }

    const mobileLidarBtn = document.getElementById('mobile-lidar-btn');
    if (mobileLidarBtn) mobileLidarBtn.onclick = () => this.triggerLidar();

    const mobileScanBtn = document.getElementById('mobile-scan-btn');
    if (mobileScanBtn) mobileScanBtn.onclick = () => this.scanAndArchiveRelic();

    const mobilePatrolBtn = document.getElementById('mobile-patrol-btn');
    if (mobilePatrolBtn) mobilePatrolBtn.onclick = () => this.startPatrol();

    const mobileCliBtn = document.getElementById('mobile-cli-btn');
    if (mobileCliBtn) mobileCliBtn.onclick = () => this.ui.toggleCli();

    const restartBtn = document.getElementById('restart-game-btn');
    if (restartBtn) {
      restartBtn.onclick = () => {
        location.reload();
      };
    }

    this.setupMobileJoystick();
  }

  handleCliSubmit() {
    if (!this.ui.cliInput) return;
    const cmd = this.ui.cliInput.value.trim();
    if (!cmd) return;

    this.ui.logCli(`$ ${cmd}`, 'cmd');

    const lower = cmd.toLowerCase();
    if (lower.startsWith('level') || lower === 'hampi' || lower === 'ajanta' || lower === 'nalanda') {
      if (lower.includes('hampi') || lower === 'hampi') this.switchLevel('hampi');
      else if (lower.includes('ajanta') || lower === 'ajanta') this.switchLevel('ajanta');
      else if (lower.includes('nalanda') || lower === 'nalanda') this.switchLevel('nalanda');
      this.ui.logCli(`Switched level to ${lower}`, 'success');
      this.ui.cliInput.value = '';
      return;
    }

    if (lower.startsWith('time') || lower === 'day' || lower === 'sunset' || lower === 'night') {
      if (lower.includes('sunset')) this.timeModeIndex = 1;
      else if (lower.includes('night')) this.timeModeIndex = 2;
      else this.timeModeIndex = 0;
      this.environment.setTimeOfDay(this.timeModes[this.timeModeIndex]);
      if (this.ui.todName) this.ui.todName.textContent = this.timeModes[this.timeModeIndex].toUpperCase();
      this.ui.logCli(`Atmosphere set to ${this.timeModes[this.timeModeIndex]}`, 'success');
      this.ui.cliInput.value = '';
      return;
    }

    if (lower.includes('companion') || lower.includes('robot2')) {
      this.toggleCompanionRobot();
      this.ui.logCli('Toggled Yantrax-02 Companion Support Unit.', 'success');
      this.ui.cliInput.value = '';
      return;
    }

    const result = this.robot.executeCommandString(cmd, this.environment, this.relicManager, this.pointCloud);
    this.ui.logCli(result.msg, result.success ? 'success' : 'error');
    this.ui.showToast(result.msg);

    this.ui.cliInput.value = '';
  }

  startPatrol() {
    this.robot.startAutonomousPatrol(this.relicManager);
    this.ui.showToast('🤖 Autonomous Heritage Patrol activated!');
    this.ui.showDialogue('Autonomous patrol initiated. Navigating across ramps and ancient exhibits.', 4500);
  }

  startDocking() {
    this.robot.startAutonomousDocking(this.environment);
    this.ui.showToast('⚡ Autonomous return to Solar Station activated!');
    this.ui.showDialogue('Returning to solar charging platform for fast recharge.', 4000);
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
      if (this.robot.autoMode !== 'MANUAL') this.robot.cancelAutonomous();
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
    const pulsed = this.robot.triggerLidarPulse(this.relicManager, this.pointCloud, this.environment);
    if (pulsed) {
      this.ui.showToast('RPLiDAR 360° Wave Emitted! SLAM Point Cloud & Odometry Re-Calibrated.');
    } else if (this.robot.battery < 2.0) {
      this.ui.showToast('Low battery! Return to Solar Charging station to recharge.');
    }
  }

  scanAndArchiveRelic() {
    const closest = this.relicManager.getClosestRelic(this.robot.group.position, 5.0);
    if (closest) {
      if (!closest.archived) {
        closest.archived = true;
        closest.discovered = true;
        audio.playArtifactFound();
        this.ui.showToast(`[ARCHIVED] ${closest.data.name}`);
        this.ui.openRelicModal(closest);
        this.ui.showDialogue(`Identified and digitized: ${closest.data.name}. Origin: ${closest.data.origin}.`, 6000);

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
    this.ui.showToast(`Camera: ${this.cameraModesNames[this.cameraMode]}`);
  }

  updateCamera(delta) {
    const robotPos = this.robot.group.position;
    const robotHeading = this.robot.heading;

    if (this.cameraMode === 0) {
      const dist = 7.5;
      const height = 4.8;
      const targetPos = new THREE.Vector3(
        robotPos.x - Math.sin(robotHeading) * dist,
        robotPos.y + height,
        robotPos.z - Math.cos(robotHeading) * dist
      );

      this.camera.position.lerp(targetPos, delta * 6);
      const lookTarget = robotPos.clone().add(new THREE.Vector3(0, 1.4, 0));
      this.camera.lookAt(lookTarget);
    } else if (this.cameraMode === 1) {
      const targetPos = new THREE.Vector3(robotPos.x, 38, robotPos.z + 0.1);
      this.camera.position.lerp(targetPos, delta * 5);
      this.camera.lookAt(robotPos);
    } else if (this.cameraMode === 2) {
      const eyePos = robotPos.clone().add(new THREE.Vector3(0, 1.4, 0));
      const lookDist = 12;
      const targetLook = new THREE.Vector3(
        robotPos.x + Math.sin(robotHeading) * lookDist,
        robotPos.y + 1.3,
        robotPos.z + Math.cos(robotHeading) * lookDist
      );
      this.camera.position.copy(eyePos);
      this.camera.lookAt(targetLook);
    }
  }

  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.getElapsedTime();

    if (this.isStarted) {
      // 1. Update Physics World (Dynamic rigid bodies & pushing)
      this.physics.update(delta, this.environment, this.robot);

      // 2. Update Robots
      this.robot.update(delta, this.keys, this.environment, this.relicManager, this.pointCloud);

      if (this.companionRobot) {
        this.companionRobot.update(delta, this.keys, this.environment, this.relicManager, this.pointCloud, this.robot);
      }

      // 3. Update Environment, Relics, Particles, Radar
      this.environment.update(delta, time);
      this.relicManager.update(delta, time, this.robot.group.position);
      this.pointCloud.update(delta);

      this.radar.update(
        this.robot.group.position,
        this.robot.heading,
        this.relicManager.relics,
        this.environment.chargerPosition
      );

      this.ui.updateHUD(this.robot, this.relicManager, this.pointCloud.currentCount);
    }

    this.updateCamera(delta);
    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  new YantraxGame();
});
