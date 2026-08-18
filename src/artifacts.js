import * as THREE from 'three';

export const RELIC_DATABASE = [
  {
    id: 'chola_nataraja',
    name: 'Dancing Shiva (Nataraja) Bronze',
    era: '10th Century CE (Chola Dynasty)',
    origin: 'Thanjavur, Tamil Nadu',
    material: 'Lost-wax Cast Bronze (Panchaloha)',
    description: 'A masterpiece of Chola bronze metallurgy depicting Lord Shiva performing the cosmic dance of creation and destruction (Ananda Tandava), standing atop the dwarf of ignorance (Apasmara).',
    ocrText: 'ॐ नमः शिवाय — "Through rhythm the cosmos is created, sustained, and dissolved."',
    position: { x: -14, y: 0, z: -10 },
    color: 0xcd7f32, // Bronze
    shape: 'ring_statue'
  },
  {
    id: 'ashoka_pillar',
    name: 'Lion Capital & Ashoka Pillar Edict',
    era: '3rd Century BCE (Maurya Empire)',
    origin: 'Sarnath, Uttar Pradesh',
    material: 'Chunar Sandstone with Mirror Polish',
    description: 'The national emblem of India featuring four Asiatic lions standing back to back, symbolizing courage, pride, truth, and confidence over the Dharma Chakra.',
    ocrText: 'देवानंपिय पियदसि लाजा हेवं आहा — "King Priyadarsin, Beloved of the Gods, speaks thus: Dhamma is supreme."',
    position: { x: 16, y: 0, z: -12 },
    color: 0xd4af37, // Gold/Sandstone
    shape: 'pillar'
  },
  {
    id: 'harappan_seal',
    name: 'Harappan Unicorn & Script Steatite Seal',
    era: 'c. 2500 BCE (Indus Valley Civilization)',
    origin: 'Mohenjo-daro / Harappa',
    material: 'Carved White Steatite',
    description: 'Intricately carved intaglio seal depicting the mythical one-horned animal with an incense burner and undeciphered Indus script symbols used by Bronze Age merchants.',
    ocrText: '🜂🜄🜁 [Indus Script Symbol 147] — Commercial merchant seal of Meluhha maritime guild.',
    position: { x: -18, y: 0, z: 12 },
    color: 0xeeeeee, // White steatite
    shape: 'seal_tablet'
  },
  {
    id: 'palm_manuscript',
    name: 'Ancient Rigvedic Palm-Leaf Manuscript',
    era: 'c. 11th Century CE',
    origin: 'Nalanda Mahavihara, Bihar',
    material: 'Dried Borassus Palm Leaves & Iron Stylus Ink',
    description: 'Ancient philosophical texts inscribed in early Sharada and Brahmi script, demonstrating mathematics, astronomical charts, and preservation wisdom.',
    ocrText: 'ऋग् वेद मण्डल १ — "Truth is one, though the wise speak of it in varied ways."',
    position: { x: 18, y: 0, z: 14 },
    color: 0xd2b48c, // Tan leaf
    shape: 'scroll'
  },
  {
    id: 'hampi_wheel',
    name: 'Vijayanagara Stone Chariot Wheel',
    era: '16th Century CE (Vijayanagara Empire)',
    origin: 'Vittala Temple, Hampi, Karnataka',
    material: 'Monolithic Carved Granite',
    description: 'An architectural marvel dedicated to Garuda featuring concentric stone spoke carvings that mimic a moving temple chariot with intricate floral patterns.',
    ocrText: 'విజయనగర చక్రం — "Carved under the reign of King Krishnadevaraya in celebration of victory."',
    position: { x: 0, y: 0, z: -22 },
    color: 0x8c7b6d, // Granite
    shape: 'wheel'
  },
  {
    id: 'gupta_gold_coin',
    name: 'Gupta Dynasty Emperor Samudragupta Gold Dinar',
    era: '4th Century CE (Golden Age of India)',
    origin: 'Pataliputra (Patna)',
    material: 'High Purity 24k Gold',
    description: 'Depicts Emperor Samudragupta playing the Indian Veena (lute) on the obverse and Goddess Lakshmi on the reverse, celebrating classical Indian music and prosperity.',
    ocrText: 'महाराजाधिराज श्री समुद्रगुप्त — "King of Kings, Lord of the Earth, master of arts and archery."',
    position: { x: 0, y: 0, z: 22 },
    color: 0xffd700, // Gold
    shape: 'coin_medallion'
  }
];

export class RelicManager {
  constructor(scene) {
    this.scene = scene;
    this.relics = [];
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.createRelics();
  }

  createRelics() {
    RELIC_DATABASE.forEach(data => {
      const itemGroup = new THREE.Group();
      itemGroup.position.set(data.position.x, 0, data.position.z);

      // 1. Stone Pedestal Base
      const pedestalGeo = new THREE.CylinderGeometry(1.2, 1.4, 1.0, 8);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x222a35,
        roughness: 0.85,
        metalness: 0.1
      });
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.y = 0.5;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      itemGroup.add(pedestal);

      // 2. Holographic Glass Cylinder Cover
      const glassGeo = new THREE.CylinderGeometry(1.1, 1.1, 1.6, 16);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.25,
        roughness: 0.1,
        transmission: 0.7,
        thickness: 0.5
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.y = 1.8;
      itemGroup.add(glass);

      // 3. Glowing Floor Halo
      const haloGeo = new THREE.RingGeometry(1.4, 1.6, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.05;
      itemGroup.add(halo);

      // 4. Procedural 3D Relic Floating Mesh
      let relicMesh;
      if (data.shape === 'ring_statue') {
        const ringGeo = new THREE.TorusGeometry(0.5, 0.08, 12, 24);
        const centerGeo = new THREE.ConeGeometry(0.2, 0.6, 6);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.8, roughness: 0.3 });
        const ring = new THREE.Mesh(ringGeo, mat);
        const center = new THREE.Mesh(centerGeo, mat);
        relicMesh = new THREE.Group();
        relicMesh.add(ring);
        relicMesh.add(center);
      } else if (data.shape === 'pillar') {
        const pGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.9, 12);
        const topGeo = new THREE.BoxGeometry(0.5, 0.2, 0.5);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.4, roughness: 0.5 });
        const p = new THREE.Mesh(pGeo, mat);
        const top = new THREE.Mesh(topGeo, mat);
        top.position.y = 0.5;
        relicMesh = new THREE.Group();
        relicMesh.add(p);
        relicMesh.add(top);
      } else if (data.shape === 'seal_tablet') {
        const geo = new THREE.BoxGeometry(0.6, 0.6, 0.2);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.2, roughness: 0.8 });
        relicMesh = new THREE.Mesh(geo, mat);
      } else if (data.shape === 'scroll') {
        const geo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 12);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.1, roughness: 0.9 });
        relicMesh = new THREE.Mesh(geo, mat);
        relicMesh.rotation.z = Math.PI / 3;
      } else if (data.shape === 'wheel') {
        const geo = new THREE.TorusGeometry(0.45, 0.12, 12, 16);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.3, roughness: 0.7 });
        relicMesh = new THREE.Mesh(geo, mat);
      } else {
        const geo = new THREE.CylinderGeometry(0.4, 0.4, 0.08, 24);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.9, roughness: 0.2 });
        relicMesh = new THREE.Mesh(geo, mat);
        relicMesh.rotation.x = Math.PI / 4;
      }

      relicMesh.position.y = 1.8;
      relicMesh.castShadow = true;
      itemGroup.add(relicMesh);

      // 5. 3D YOLO Bounding Box Outline (Hidden until scanned)
      const bboxGeo = new THREE.BoxGeometry(2.4, 2.8, 2.4);
      const bboxEdges = new THREE.EdgesGeometry(bboxGeo);
      const bboxMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.0
      });
      const bbox = new THREE.LineSegments(bboxEdges, bboxMat);
      bbox.position.y = 1.6;
      itemGroup.add(bbox);

      // 6. Point Light glow
      const light = new THREE.PointLight(0x00f0ff, 0.8, 5);
      light.position.y = 1.8;
      itemGroup.add(light);

      this.group.add(itemGroup);

      this.relics.push({
        data,
        group: itemGroup,
        relicMesh,
        halo,
        bbox,
        bboxMat,
        light,
        position: new THREE.Vector3(data.position.x, 0, data.position.z),
        discovered: false,
        archived: false,
        scannedPulseTime: 0
      });
    });
  }

  update(delta, time, robotPos) {
    this.relics.forEach(relic => {
      // Floating & rotating relic animation
      if (relic.relicMesh) {
        relic.relicMesh.rotation.y += delta * 0.8;
        relic.relicMesh.position.y = 1.8 + Math.sin(time * 2 + relic.position.x) * 0.08;
      }

      // Check distance to robot
      const dist = relic.position.distanceTo(robotPos);
      const inDetectionRange = dist < 5.0;

      // Handle YOLO Bounding Box visibility
      if (relic.archived) {
        relic.bboxMat.color.setHex(0x06d6a0); // Emerald archived
        relic.bboxMat.opacity = 0.4;
        relic.halo.material.color.setHex(0x06d6a0);
        relic.light.color.setHex(0x06d6a0);
      } else if (inDetectionRange) {
        relic.bboxMat.color.setHex(0xffb703); // Amber detected
        relic.bboxMat.opacity = 0.9;
        relic.halo.material.color.setHex(0xffb703);
        relic.light.color.setHex(0xffb703);
      } else if (time - relic.scannedPulseTime < 6.0) {
        // Highlighted briefly by LiDAR wave
        const alpha = 1.0 - (time - relic.scannedPulseTime) / 6.0;
        relic.bboxMat.color.setHex(0x00f0ff);
        relic.bboxMat.opacity = alpha * 0.7;
      } else {
        relic.bboxMat.opacity = 0.0;
      }
    });
  }

  triggerLidarHighlight(waveCenter, waveRadius, time) {
    this.relics.forEach(relic => {
      const dist = relic.position.distanceTo(waveCenter);
      if (Math.abs(dist - waveRadius) < 3.0) {
        relic.scannedPulseTime = time;
      }
    });
  }

  getClosestRelic(robotPos, maxDist = 4.5) {
    let closest = null;
    let minD = maxDist;
    for (const relic of this.relics) {
      const d = relic.position.distanceTo(robotPos);
      if (d < minD) {
        minD = d;
        closest = relic;
      }
    }
    return closest;
  }
}
