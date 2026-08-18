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
    position: { x: -16, y: 0, z: -12 },
    color: 0xc87d32, // Polished Bronze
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
    color: 0xdfb548, // Golden Sandstone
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
    position: { x: -20, y: 0, z: 14 },
    color: 0xfafafa, // Bright white steatite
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
    position: { x: 20, y: 0, z: 14 },
    color: 0xdfa05b, // Warm manuscript leaf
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
    position: { x: 0, y: 0, z: -24 },
    color: 0x948775, // Carved Granite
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
    position: { x: 0, y: 0, z: 24 },
    color: 0xffd700, // Shiny 24k Gold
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

      // 1. Polished Marble & Sandstone Pedestal
      const pedestalGeo = new THREE.CylinderGeometry(1.3, 1.5, 1.2, 12);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.4,
        metalness: 0.3
      });
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.y = 0.6;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      itemGroup.add(pedestal);

      // Gold Trim on Pedestal
      const trimGeo = new THREE.TorusGeometry(1.35, 0.06, 8, 24);
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xffb703, metalness: 0.9, roughness: 0.2 });
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 1.2;
      itemGroup.add(trim);

      // 2. Crystal Glass Showcase Dome
      const glassGeo = new THREE.CylinderGeometry(1.15, 1.15, 1.8, 24);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        roughness: 0.05,
        transmission: 0.85,
        thickness: 0.8
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.y = 2.1;
      itemGroup.add(glass);

      // 3. Vertical Cyan Light Beacon (Visible from afar in day)
      const beaconGeo = new THREE.CylinderGeometry(0.08, 0.4, 25, 12);
      const beaconMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
      });
      const beaconBeam = new THREE.Mesh(beaconGeo, beaconMat);
      beaconBeam.position.y = 12.5;
      itemGroup.add(beaconBeam);

      // 4. Glowing Floor Halo
      const haloGeo = new THREE.RingGeometry(1.5, 1.8, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.06;
      itemGroup.add(halo);

      // 5. Procedural 3D Relic Mesh
      let relicMesh;
      if (data.shape === 'ring_statue') {
        const ringGeo = new THREE.TorusGeometry(0.55, 0.08, 16, 32);
        const centerGeo = new THREE.ConeGeometry(0.25, 0.7, 8);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.85, roughness: 0.25 });
        const ring = new THREE.Mesh(ringGeo, mat);
        const center = new THREE.Mesh(centerGeo, mat);
        relicMesh = new THREE.Group();
        relicMesh.add(ring);
        relicMesh.add(center);
      } else if (data.shape === 'pillar') {
        const pGeo = new THREE.CylinderGeometry(0.22, 0.28, 1.0, 16);
        const topGeo = new THREE.BoxGeometry(0.55, 0.25, 0.55);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.4, roughness: 0.4 });
        const p = new THREE.Mesh(pGeo, mat);
        const top = new THREE.Mesh(topGeo, mat);
        top.position.y = 0.55;
        relicMesh = new THREE.Group();
        relicMesh.add(p);
        relicMesh.add(top);
      } else if (data.shape === 'seal_tablet') {
        const geo = new THREE.BoxGeometry(0.7, 0.7, 0.22);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.15, roughness: 0.3 });
        relicMesh = new THREE.Mesh(geo, mat);
      } else if (data.shape === 'scroll') {
        const geo = new THREE.CylinderGeometry(0.14, 0.14, 0.9, 16);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.1, roughness: 0.6 });
        relicMesh = new THREE.Mesh(geo, mat);
        relicMesh.rotation.z = Math.PI / 3;
      } else if (data.shape === 'wheel') {
        const geo = new THREE.TorusGeometry(0.5, 0.12, 16, 24);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.3, roughness: 0.5 });
        relicMesh = new THREE.Mesh(geo, mat);
      } else {
        const geo = new THREE.CylinderGeometry(0.45, 0.45, 0.1, 32);
        const mat = new THREE.MeshStandardMaterial({ color: data.color, metalness: 0.95, roughness: 0.15 });
        relicMesh = new THREE.Mesh(geo, mat);
        relicMesh.rotation.x = Math.PI / 4;
      }

      relicMesh.position.y = 2.1;
      relicMesh.castShadow = true;
      itemGroup.add(relicMesh);

      // 6. 3D YOLO Bounding Box Outline
      const bboxGeo = new THREE.BoxGeometry(2.6, 3.2, 2.6);
      const bboxEdges = new THREE.EdgesGeometry(bboxGeo);
      const bboxMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.0,
        linewidth: 2
      });
      const bbox = new THREE.LineSegments(bboxEdges, bboxMat);
      bbox.position.y = 1.9;
      itemGroup.add(bbox);

      // 7. Bright Exhibit Point Light
      const light = new THREE.PointLight(data.color, 1.8, 8);
      light.position.y = 2.2;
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
        beaconBeam,
        position: new THREE.Vector3(data.position.x, 0, data.position.z),
        discovered: false,
        archived: false,
        scannedPulseTime: 0
      });
    });
  }

  update(delta, time, robotPos) {
    this.relics.forEach(relic => {
      // Floating animation
      if (relic.relicMesh) {
        relic.relicMesh.rotation.y += delta * 0.9;
        relic.relicMesh.position.y = 2.1 + Math.sin(time * 2.5 + relic.position.x) * 0.1;
      }

      const dist = relic.position.distanceTo(robotPos);
      const inDetectionRange = dist < 5.5;

      if (relic.archived) {
        relic.bboxMat.color.setHex(0x06d6a0);
        relic.bboxMat.opacity = 0.6;
        relic.halo.material.color.setHex(0x06d6a0);
        relic.beaconBeam.material.color.setHex(0x06d6a0);
        relic.beaconBeam.material.opacity = 0.15;
      } else if (inDetectionRange) {
        relic.bboxMat.color.setHex(0xffb703);
        relic.bboxMat.opacity = 0.95;
        relic.halo.material.color.setHex(0xffb703);
        relic.beaconBeam.material.color.setHex(0xffb703);
        relic.beaconBeam.material.opacity = 0.5;
      } else if (time - relic.scannedPulseTime < 6.0) {
        const alpha = 1.0 - (time - relic.scannedPulseTime) / 6.0;
        relic.bboxMat.color.setHex(0x00f0ff);
        relic.bboxMat.opacity = alpha * 0.85;
      } else {
        relic.bboxMat.opacity = 0.0;
        relic.beaconBeam.material.color.setHex(0x00f0ff);
        relic.beaconBeam.material.opacity = 0.25;
      }
    });
  }

  triggerLidarHighlight(waveCenter, waveRadius, time) {
    this.relics.forEach(relic => {
      const dist = relic.position.distanceTo(waveCenter);
      if (Math.abs(dist - waveRadius) < 3.5) {
        relic.scannedPulseTime = time;
      }
    });
  }

  getClosestRelic(robotPos, maxDist = 5.0) {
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
