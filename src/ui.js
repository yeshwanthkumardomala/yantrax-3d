import { audio } from './audio.js';
import { RelicViewer3D } from './relic_viewer.js';

export class UIManager {
  constructor() {
    // HUD Elements
    this.batteryFill = document.getElementById('battery-fill');
    this.batteryText = document.getElementById('battery-text');
    this.relicCount = document.getElementById('relic-count');
    this.journalCount = document.getElementById('journal-count');
    this.scannerStatus = document.getElementById('scanner-status');
    this.targetInfoBox = document.getElementById('target-info-box');
    this.targetTitle = document.getElementById('target-title');
    this.targetConfidence = document.getElementById('target-confidence');
    this.voiceDialogue = document.getElementById('voice-dialogue');
    this.dialogueText = document.getElementById('dialogue-text');
    this.toast = document.getElementById('toast');
    this.camName = document.getElementById('cam-name');
    this.autoStatusBadge = document.getElementById('auto-status-badge');
    this.levelSelect = document.getElementById('level-select');
    this.todBtn = document.getElementById('tod-btn');
    this.todName = document.getElementById('tod-name');

    // Terminal / CLI Elements
    this.cliContainer = document.getElementById('cli-container');
    this.cliInput = document.getElementById('cli-input');
    this.cliOutput = document.getElementById('cli-output');
    this.cliCloseBtn = document.getElementById('cli-close-btn');

    // Modals
    this.archiveModal = document.getElementById('archive-modal');
    this.modalTitle = document.getElementById('modal-relic-title');
    this.modalEra = document.getElementById('modal-era');
    this.modalOrigin = document.getElementById('modal-origin');
    this.modalMaterial = document.getElementById('modal-material');
    this.modalDesc = document.getElementById('modal-relic-desc');
    this.modalOcr = document.getElementById('modal-relic-ocr');
    this.modalCloseBtn = document.getElementById('modal-close-btn');
    this.modalConfirmBtn = document.getElementById('modal-confirm-btn');
    this.wireframeToggleBtn = document.getElementById('wireframe-toggle-btn');

    // 3D Relic Viewer instance
    this.relicViewer = new RelicViewer3D('modal-relic-preview');

    this.victoryModal = document.getElementById('victory-modal');
    this.vRelics = document.getElementById('v-relics');
    this.vBattery = document.getElementById('v-battery');
    this.restartGameBtn = document.getElementById('restart-game-btn');

    this.dialogueTimeout = null;
    this.toastTimeout = null;

    this.setupModalListeners();
  }

  setupModalListeners() {
    const closeModal = () => {
      this.archiveModal.classList.add('hidden');
      if (this.relicViewer) {
        this.relicViewer.isActive = false;
      }
    };

    if (this.modalCloseBtn) this.modalCloseBtn.onclick = closeModal;
    if (this.modalConfirmBtn) this.modalConfirmBtn.onclick = closeModal;

    if (this.wireframeToggleBtn) {
      this.wireframeToggleBtn.onclick = () => {
        this.relicViewer.toggleWireframe();
      };
    }

    if (this.cliCloseBtn) {
      this.cliCloseBtn.onclick = () => {
        this.toggleCli(false);
      };
    }
  }

  toggleCli(forceState = null) {
    if (!this.cliContainer) return;
    const shouldOpen = forceState !== null ? forceState : this.cliContainer.classList.contains('hidden');
    if (shouldOpen) {
      this.cliContainer.classList.remove('hidden');
      if (this.cliInput) {
        this.cliInput.focus();
      }
    } else {
      this.cliContainer.classList.add('hidden');
      if (this.cliInput) {
        this.cliInput.blur();
      }
    }
  }

  logCli(msg, type = 'info') {
    if (!this.cliOutput) return;
    const line = document.createElement('div');
    line.className = `cli-line cli-${type}`;
    line.textContent = `> ${msg}`;
    this.cliOutput.appendChild(line);
    this.cliOutput.scrollTop = this.cliOutput.scrollHeight;
  }

  updateHUD(robot, relicManager, pointCloudCount = 0) {
    // Battery Meter
    const batteryPct = Math.round(robot.battery);
    if (this.batteryFill && this.batteryText) {
      this.batteryFill.style.width = `${batteryPct}%`;
      this.batteryText.textContent = `${batteryPct}%`;

      if (robot.isCharging) {
        this.batteryFill.style.background = '#06d6a0';
        this.batteryText.textContent = `${batteryPct}% [CHARGING]`;
      } else if (batteryPct > 50) {
        this.batteryFill.style.background = '#06d6a0';
      } else if (batteryPct > 20) {
        this.batteryFill.style.background = '#ffb703';
      } else {
        this.batteryFill.style.background = '#ef476f';
      }
    }

    // Auto Status Badge
    if (this.autoStatusBadge) {
      this.autoStatusBadge.textContent = robot.statusMessage || (robot.autoMode !== 'MANUAL' ? `AUTONOMOUS [${robot.autoMode}]` : 'MANUAL CONTROL');
      if (robot.autoMode !== 'MANUAL') {
        this.autoStatusBadge.className = 'auto-badge active';
      } else {
        this.autoStatusBadge.className = 'auto-badge';
      }
    }

    // Archived Count
    const archivedCount = relicManager.relics.filter(r => r.archived).length;
    const totalCount = relicManager.relics.length;
    if (this.relicCount) this.relicCount.textContent = `${archivedCount} / ${totalCount}`;
    if (this.journalCount) this.journalCount.textContent = `${archivedCount}`;

    // Target Box update
    const closest = relicManager.getClosestRelic(robot.group.position, 4.5);
    if (closest) {
      this.targetInfoBox.classList.remove('hidden');
      this.targetTitle.textContent = closest.data.name;
      this.targetConfidence.textContent = closest.archived ? 'ARCHIVED' : '98.8% MATCH';
      this.targetConfidence.style.color = closest.archived ? '#06d6a0' : '#00f0ff';
    } else {
      this.targetInfoBox.classList.add('hidden');
    }
  }

  showDialogue(text, duration = 5000, triggerVoice = true) {
    if (!this.voiceDialogue || !this.dialogueText) return;

    this.dialogueText.textContent = `"${text}"`;
    this.voiceDialogue.classList.remove('hidden');

    if (triggerVoice) {
      audio.speak(text);
    }

    if (this.dialogueTimeout) clearTimeout(this.dialogueTimeout);
    this.dialogueTimeout = setTimeout(() => {
      this.voiceDialogue.classList.add('hidden');
    }, duration);
  }

  showToast(message, duration = 3000) {
    if (!this.toast) return;
    this.toast.textContent = message;
    this.toast.classList.remove('hidden');

    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toast.classList.add('hidden');
    }, duration);
  }

  openRelicModal(relic) {
    if (!this.archiveModal) return;

    this.modalTitle.textContent = relic.data.name;
    this.modalEra.textContent = relic.data.era;
    this.modalOrigin.textContent = relic.data.origin;
    this.modalMaterial.textContent = relic.data.material;
    this.modalDesc.textContent = relic.data.description;
    this.modalOcr.textContent = relic.data.ocrText;

    this.archiveModal.classList.remove('hidden');

    // Load 3D model after modal is visible to ensure correct canvas aspect ratio
    if (this.relicViewer) {
      this.relicViewer.loadRelic(relic.data);
      requestAnimationFrame(() => {
        this.relicViewer.resize();
      });
    }
  }

  showVictory(relicsSaved, battery) {
    if (!this.victoryModal) return;
    this.vRelics.textContent = `${relicsSaved} / ${relicsSaved}`;
    this.vBattery.textContent = `${Math.round(battery)}%`;
    this.victoryModal.classList.remove('hidden');

    this.showDialogue('Mission accomplished. All cultural artifacts cataloged into the National Archive.', 7000);
  }
}
