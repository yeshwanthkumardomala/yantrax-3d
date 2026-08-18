# 🤖 YANTRAX: Heritage Guardian & The Lost Relics
> *"Robots That Remember What Time Forgets"*

An interactive 3D cultural robotics game featuring **YANTRAX**, an autonomous museum and archaeological assistant designed for the **WRO 2026 Future Innovators** theme (*"Robots Meet Culture"*).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyeshwanthkumardomala%2Fyantrax-3d)
[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](https://opensource.org/licenses/MIT)
[![Three.js](https://img.shields.io/badge/3D%20Engine-Three.js-blue.svg)](https://threejs.org/)
[![Update Report](https://img.shields.io/badge/📄%20Update%20Report-Read%20Paper-06d6a0.svg)](UPDATE_REPORT.md)

> 📄 **Latest Engineering Update & Academic Paper Draft**: See [`UPDATE_REPORT.md`](UPDATE_REPORT.md) for the complete hardware specifications, multi-biome 3D physics benchmarks, and zero-defect bug audit.

---

## 🏛️ Project Story & Mission

India possesses millennia of invaluable historical manuscripts, sacred temple architecture, and cultural relics. Traditional museums and excavation sites face challenges in continuous condition monitoring, documentation, multilingual visitor accessibility, and youth engagement.

**YANTRAX** bridges heritage preservation and cutting-edge robotics by combining:
- **LiDAR SLAM Mapping & Point-Cloud Particle Field** (RPLidar A1)
- **Computer Vision & OCR** (Jetson Orin Nano, YOLOv8, Tesseract)
- **ROS 2 Autonomous Waypoint Dispatcher & Robotic CLI Console**
- **Multi-Level Archaeological Biomes & 3D Photogrammetry Inspection**
- **Offline Multilingual Voice Interaction** (Whisper.cpp + Piper TTS + Qwen LLM)

---

## 🌍 3 Distinct Archaeological Biomes (18 Total Relics)

1. **🏛️ Level 1: Hampi Temple Courtyard (Vijayanagara Empire)**
   * Open-air classical stone architecture, monolithic temple pillars, and carved Torana archways.
   * *Relics*: Dancing Shiva Nataraja Bronze, Ashoka Lion Capital, Harappan Steatite Seal, Rigvedic Palm Manuscript, Vijayanagara Chariot Wheel, Gupta Era Gold Dinar.
2. **🪨 Level 2: Ajanta & Ellora Underground Cave Vault**
   * Subterranean rock-cut cave caverns, flickering wall torches, and glowing crystal formations.
   * *Relics*: Bodhisattva Padmapani Cave Mural, Kailasa Temple Rock Model, Ajanta Chaitya Stupa Reliquary, Rashtrakuta Copper Plate, Elephanta Trimurti Bust, Satavahana Gold & Lapis Box.
3. **📚 Level 3: Nalanda Sacred University & Labyrinth**
   * Ancient red terracotta monastery, ancient manuscript bookcases, and celestial astrolabes.
   * *Relics*: Nalanda Bronze Buddha, Aryabhata Celestial Astrolabe, Official Nalanda Seal, Sushruta Samhita Surgical Scroll, Takshashila Silver Coin, Brahmagupta Mathematics Column (Shunya).

---

## 🎮 Key Gameplay & Robotic Features

- **Differential Kinematics & Corrected Steering**: Smooth rotational inertia, linear acceleration, active braking, and independent rolling wheel physics ($v \pm \omega \cdot \frac{W}{2}$).
- **Interactive ROS2 Robotic CLI Console (`/` or `T`)**: Dispatch commands like `forward 5`, `turn 90`, `goto nataraja`, `level ajanta`, `time sunset`, `patrol`, `dock`, `scan`.
- **Autonomous Heritage Tour Patrol (`P`)**: Robot navigates autonomously through all unarchived relics with 5-beam LiDAR obstacle avoidance, stopping to scan, OCR-translate, and record each into the national archive.
- **Autonomous Solar Station Docking (`H`)**: Returns automatically to base when power is low for fast recharging.
- **Dual-Robot Fleet Coordination (`M`)**: Spawn **Yantrax-02** companion unit that autonomously follows in fleet formation.
- **3D SLAM Point Cloud Particles**: Emits real-time glowing 3D point cloud particles during LiDAR scans.
- **Interactive 3D Photogrammetry Inspector**: 360° interactive orbit viewer with wireframe toggle in the Archive Modal.
- **Dynamic Time-of-Day Engine (`N`)**: Switch dynamically between **Daylight**, **Golden Sunset**, and **Atmospheric Night**.

---

## 🕹️ Controls

| Action | Keyboard | Touch / Mobile |
| :--- | :--- | :--- |
| **Drive / Turn** | `W` `A` `S` `D` or `Arrow Keys` | Virtual Touch Joystick |
| **LiDAR 360° SLAM Wave** | `Space` or `E` | 📡 `LIDAR` Button |
| **AI Scan & Archive** | `F` | 🔍 `SCAN` Button |
| **Switch Biome / Level** | `1` (Hampi) `2` (Ajanta) `3` (Nalanda) | Dropdown Selector |
| **Atmosphere / Time of Day** | `N` | ☀️ `DAY/SUNSET/NIGHT` Button |
| **Companion Robot (Fleet)** | `M` | 🤖 `COMPANION` Button |
| **Robotic CLI Console** | `/` or `T` | ⌨️ `CLI` Button |
| **Auto-Patrol Mode** | `P` | 🚀 `PATROL` Button |
| **Auto-Dock at Base** | `H` | ⚡ `DOCK` Button |
| **Switch Camera** | `C` | 📷 `CAM` Button |
| **Reset Position** | `R` | — |

---

## 🚀 Quick Start & Local Run

```bash
# Clone the repository
git clone https://github.com/yeshwanthkumardomala/yantrax-3d.git
cd yantrax-3d

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Deploy to Vercel (1-Click Deployment)

This project includes zero-configuration `vercel.json` optimized with Vite and WebGL headers:

1. Import `https://github.com/yeshwanthkumardomala/yantrax-3d` in [Vercel Dashboard](https://vercel.com).
2. Framework Preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Click **Deploy**!

---

## 👥 Credits & Team

- **Daivik** — Project Lead & AI Developer
- **Jeshwanth** — Hardware & Mechanical Developer
- **Juhitha** — Research & Documentation Lead
- **Mentor**: Yeshwanth Sir
- **Theme**: WRO 2026 Future Innovators — *Robots Meet Culture*
