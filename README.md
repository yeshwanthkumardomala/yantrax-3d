# 🤖 YANTRAX: Heritage Guardian & The Lost Relics
> *"Robots That Remember What Time Forgets"*

An interactive 3D cultural robotics game featuring **YANTRAX**, an autonomous museum and archaeological assistant designed for the **WRO 2026 Future Innovators** theme (*"Robots Meet Culture"*).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyeshwanthkumardomala%2Fyantrax-3d)
[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](https://opensource.org/licenses/MIT)
[![Three.js](https://img.shields.io/badge/3D%20Engine-Three.js-blue.svg)](https://threejs.org/)
[![Godot Ready](https://img.shields.io/badge/Godot%204-MCP%20Ready-478cbf.svg)](https://godotengine.org/)

---

## 🏛️ Project Story & Mission

India possesses millennia of invaluable historical manuscripts, sacred temple architecture, and cultural relics. Traditional museums and excavation sites face challenges in continuous condition monitoring, documentation, multilingual visitor accessibility, and youth engagement.

**YANTRAX** bridges heritage preservation and cutting-edge robotics by combining:
- **LiDAR SLAM Mapping & Autonomous Navigation** (RPLidar A1)
- **Computer Vision & OCR** (Jetson Orin Nano, YOLOv8, Tesseract)
- **Offline Multilingual Voice Interaction** (Whisper.cpp + Piper TTS + Qwen LLM)
- **Digital Heritage Archiving** connected to national databases (ASI & NMMA)

---

## 🎮 Gameplay Features

- **Autonomous Differential Locomotion**: Drive Yantrax across ancient sandstone temple courtyards, archways, and ruin corridors.
- **RPLiDAR 360° SLAM Pulse**: Emit expanding holographic laser scanning waves (`[SPACE]` / `[E]`) that reveal hidden relics and calculate structural distances.
- **YOLOv8 AI Vision & OCR Scanner**: Approach ancient Indian relics (Chola Nataraja, Ashoka Lion Capital, Indus Valley Seal, Nalanda Palm Leaf Manuscript) to trigger real-time AI classification, translated inscriptions, and cultural lore.
- **12V 20Ah Battery & Solar Recharging**: Manage robot power reserves; step onto the glowing green Solar Charging Station to recharge.
- **2D SLAM Mini-Map Radar**: Real-time sweeping radar tracking Yantrax's position, heading angle, charging beacon, and detected relics.
- **Multi-Camera Perspective**: Toggle seamlessly between 3rd-Person Chase, Top-Down SLAM, and First-Person Sensor views (`[C]`).
- **Piper TTS Voice Engine**: Synthesized speech responses for artifact discovery and system telemetry.

---

## 🕹️ Controls

| Action | Keyboard | Touch / Mobile |
| :--- | :--- | :--- |
| **Drive / Turn** | `W` `A` `S` `D` or `Arrow Keys` | Virtual Touch Joystick |
| **LiDAR SLAM Wave** | `Space` or `E` | 📡 `LIDAR` Button |
| **AI Scan & Archive** | `F` | 🔍 `SCAN` Button |
| **Switch Camera** | `C` | 📷 `CAM` Button |
| **Reset Position** | `R` | — |
| **Open Heritage Archive** | `Archive Button` | 📜 `ARCHIVE` Button |

---

## 🚀 Quick Start & Local Run

### Prerequisites
- Node.js 18+ & npm

```bash
# Clone the repository
git clone https://github.com/yeshwanthkumardomala/yantrax-3d.git
cd yantrax-3d

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## ☁️ Deploy to Vercel (1-Click Simple Deployment)

This project includes zero-configuration `vercel.json` optimized with Vite and WebGL headers:

1. Import `https://github.com/yeshwanthkumardomala/yantrax-3d` in [Vercel Dashboard](https://vercel.com).
2. Framework Preset: **Vite** (detected automatically).
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Click **Deploy**!

Or deploy via terminal:
```bash
npx vercel
```

---

## ⚙️ Godot 4 MCP Integration

This repository includes Godot 4 engine project files (`project.godot`) and Antigravity MCP integration in `.agents/mcp_config.json`:

```json
{
  "mcpServers": {
    "godot": {
      "command": "npx",
      "args": ["-y", "@coding-solo/godot-mcp"],
      "env": {
        "GODOT_PATH": "/home/d/.local/bin/godot"
      }
    }
  }
}
```

---

## 👥 Credits & Team

- **Daivik** — Project Lead & AI Developer
- **Jeshwanth** — Hardware & Mechanical Developer
- **Juhitha** — Research & Documentation Lead
- **Mentor**: Yeshwanth Sir
- **Theme**: WRO 2026 Future Innovators — *Robots Meet Culture*
