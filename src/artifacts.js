import * as THREE from 'three';

export const LEVEL_RELIC_DATABASES = {
  hampi: [
    {
      id: 'chola_nataraja',
      name: 'Dancing Shiva (Nataraja) Bronze',
      era: '10th Century CE (Chola Dynasty)',
      origin: 'Thanjavur, Tamil Nadu',
      material: 'Lost-wax Cast Bronze (Panchaloha)',
      description: 'A masterpiece of Chola bronze metallurgy depicting Lord Shiva performing the cosmic dance of creation and destruction (Ananda Tandava), standing atop the dwarf of ignorance (Apasmara).',
      ocrText: 'ॐ नमः शिवाय — "Through rhythm the cosmos is created, sustained, and dissolved."',
      position: { x: -16, y: 0, z: -12 },
      color: 0xc87d32,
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
      color: 0xdfb548,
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
      color: 0xfafafa,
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
      color: 0xdfa05b,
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
      color: 0x948775,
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
      color: 0xffd700,
      shape: 'coin_medallion'
    }
  ],

  ajanta: [
    {
      id: 'padmapani_fresco',
      name: 'Bodhisattva Padmapani Cave Mural Fresco',
      era: '5th Century CE (Vakataka Dynasty)',
      origin: 'Cave 1, Ajanta Caves, Maharashtra',
      material: 'Mineral Pigments on Mud-Plaster Rock Wall',
      description: 'The world-renowned masterpiece of Indian classical painting depicting Bodhisattva Padmapani holding a blue lotus with tranquil compassionate expression.',
      ocrText: 'बोधिसत्व पद्मपाणि — "With endless compassion, looking upon all living beings with love."',
      position: { x: -18, y: 0, z: -14 },
      color: 0x38bdf8,
      shape: 'seal_tablet'
    },
    {
      id: 'kailasa_model',
      name: 'Monolithic Kailasa Rock-Cut Shrine Model',
      era: '8th Century CE (Rashtrakuta Empire)',
      origin: 'Cave 16, Ellora Caves, Maharashtra',
      material: 'Carved Basalt Volcanic Rock',
      description: 'Scaled model of the world’s largest monolithic rock excavation carved from top to bottom out of a single volcanic cliff face by King Krishna I.',
      ocrText: 'कथम् अहो मया कृतम् — "How was this created? By the grace of Lord Shiva."',
      position: { x: 18, y: 0, z: -14 },
      color: 0x64748b,
      shape: 'pillar'
    },
    {
      id: 'chaitya_stupa',
      name: 'Ajanta Rock Chaitya Stupa Reliquary',
      era: '2nd Century BCE - 5th Century CE',
      origin: 'Cave 19 & 26, Ajanta',
      material: 'Polished Basalt & Gold Leaf Inlay',
      description: 'Subterranean rock-hewn dome reliquary housing sacred Buddhist scriptures with ornate umbrella pinnacles (Chattras).',
      ocrText: 'ये धर्मा हेतुप्रभवा — "Of all things that proceed from a cause, the Tathagata has explained."',
      position: { x: -22, y: 0, z: 16 },
      color: 0xe2e8f0,
      shape: 'ring_statue'
    },
    {
      id: 'rashtrakuta_plate',
      name: 'Rashtrakuta Royal Copper Plate Grant',
      era: 'c. 753 CE',
      origin: 'Ellora Rock Complex, Maharashtra',
      material: 'Engraved Copper Plate with Royal Garuda Seal',
      description: 'Historical land grant and genealogical copper record inscribed in Old Kannada and Sanskrit documenting royal temple endowments.',
      ocrText: 'శ్రీ రాష్టకూట రాజ శాసనం — "Endowed for the eternal preservation of arts and learning."',
      position: { x: 22, y: 0, z: 16 },
      color: 0xd97706,
      shape: 'scroll'
    },
    {
      id: 'trimurti_head',
      name: 'Elephanta Rock Trimurti (Sadashiva) Bust',
      era: '6th Century CE',
      origin: 'Gharapuri / Elephanta Island',
      material: 'Carved Deccan Trap Basalt',
      description: 'Triple-headed representation of Shiva embodying Aghora (destroyer), Tatpurusha (preserver), and Vamadeva (creator).',
      ocrText: 'त्रिमूर्ति सदाशिव — "The three aspects of universal existence unified as one."',
      position: { x: 0, y: 0, z: -26 },
      color: 0x475569,
      shape: 'ring_statue'
    },
    {
      id: 'ajanta_gold_relic',
      name: 'Satavahana Dynasty Gold & Lapis Relic Box',
      era: '1st Century BCE',
      origin: 'Aurangabad Rock Caverns',
      material: '24k Gold Repoussé with Lapis Lazuli Inlay',
      description: 'Intricately filigreed casket used to safeguard sacred manuscript fragments and astronomical records.',
      ocrText: 'सातवाहन राजा सिरि सातकणि — "Lord of the Deccan and guardian of the sacred passages."',
      position: { x: 0, y: 0, z: 26 },
      color: 0xf59e0b,
      shape: 'coin_medallion'
    }
  ],

  nalanda: [
    {
      id: 'nalanda_buddha',
      name: 'Nalanda Mahavihara Bronze Buddha',
      era: '9th Century CE (Pala Empire)',
      origin: 'Nalanda University Site 1, Bihar',
      material: 'Cast Bronze with Silver Inlay Eyes',
      description: 'Iconic Pala period bronze representing Buddha in Dharmachakra Pravartana Mudra (Turning the Wheel of Knowledge).',
      ocrText: 'धम्मचक्कप्पवत्तन सुत्त — "Let the light of wisdom banish the darkness of ignorance."',
      position: { x: -16, y: 0, z: -14 },
      color: 0xd97706,
      shape: 'ring_statue'
    },
    {
      id: 'aryabhata_astrolabe',
      name: 'Aryabhata Celestial Sphere & Astrolabe Treatise',
      era: '5th Century CE',
      origin: 'Kusumapura (Patna), Bihar',
      material: 'Engraved Brass Rings & Polished Obsidian',
      description: 'Astronomical calculation instrument describing heliocentric approximations, planetary orbits, and trigonometric sine tables (Jya).',
      ocrText: 'आर्यभटीयं गणितपाद — "Earth rotates upon its axis daily, and the stars appear to move."',
      position: { x: 16, y: 0, z: -14 },
      color: 0xfbbf24,
      shape: 'wheel'
    },
    {
      id: 'nalanda_seal',
      name: 'Official Terracotta Seal of Nalanda University',
      era: '8th Century CE (Pala Dynasty)',
      origin: 'Monastery 1, Nalanda, Bihar',
      material: 'Baked Red Terracotta with Brahmi Inscription',
      description: 'Official credential seal used by scholars and international travelers from China, Tibet, Korea, and Greece.',
      ocrText: 'श्री नालन्दा महाविहारीय आर्य भिक्षु संघस्य — "Seal of the Venerable Assembly of Nalanda University."',
      position: { x: -22, y: 0, z: 16 },
      color: 0xb45309,
      shape: 'seal_tablet'
    },
    {
      id: 'ayurveda_scroll',
      name: 'Sushruta Samhita Surgical & Botanical Manuscript',
      era: 'c. 6th Century CE',
      origin: 'Nalanda Library (Dharmaganja)',
      material: 'Birch Bark (Bhurjapatra) & Natural Herbal Ink',
      description: 'Ancient medical treatise documenting surgical instruments, reconstructive procedures, and medicinal flora.',
      ocrText: 'सुश्रुत संहिता — "The physician skilled in surgery and theory shines like the sun."',
      position: { x: 22, y: 0, z: 16 },
      color: 0xfef08a,
      shape: 'scroll'
    },
    {
      id: 'takshashila_coin',
      name: 'Takshashila Punch-Marked Silver Karshapana',
      era: '4th Century BCE (Maurya Period)',
      origin: 'Ancient Taxila University Vault',
      material: 'High Purity Punch-Marked Silver',
      description: 'Symbolic trade coin marked with the five-arm symbol, solar wheel, and mountain peak emblems used by ancient scholars.',
      ocrText: 'कार्षापण — "Standard currency of commerce and scholarly stipends across ancient Bharat."',
      position: { x: 0, y: 0, z: -26 },
      color: 0xe2e8f0,
      shape: 'coin_medallion'
    },
    {
      id: 'brahmagupta_pillar',
      name: 'Brahmagupta Mathematics Column & Zero Concept (Shunya)',
      era: '7th Century CE',
      origin: 'Ujjain Observatory',
      material: 'Carved Sandstone with Numerical Engravings',
      description: 'Inscribed rules of mathematics introducing Zero (Shunya) as a number and foundational algebraic operations.',
      ocrText: 'खं शून्यं — "A number multiplied by zero is zero; positive minus positive is zero."',
      position: { x: 0, y: 0, z: 26 },
      color: 0xca8a04,
      shape: 'pillar'
    }
  ]
};

export class RelicManager {
  constructor(scene) {
    this.scene = scene;
    this.relics = [];
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.loadLevelRelics('hampi');
  }

  loadLevelRelics(levelId) {
    // Deep WebGL GPU memory cleanup
    while (this.group.children.length > 0) {
      const item = this.group.children[0];
      this.group.remove(item);
      item.traverse(child => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
            else child.material.dispose();
          }
        }
      });
    }
    this.relics = [];

    const database = LEVEL_RELIC_DATABASES[levelId] || LEVEL_RELIC_DATABASES.hampi;

    database.forEach(data => {
      const itemGroup = new THREE.Group();
      itemGroup.position.set(data.position.x, 0, data.position.z);

      // 1. Polished Pedestal
      const pedestalGeo = new THREE.CylinderGeometry(1.3, 1.5, 1.2, 16);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.35,
        metalness: 0.4
      });
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.y = 0.6;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      itemGroup.add(pedestal);

      // Gold Trim
      const trimGeo = new THREE.TorusGeometry(1.35, 0.06, 8, 24);
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xffb703, metalness: 0.9, roughness: 0.2 });
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 1.2;
      itemGroup.add(trim);

      // 2. Crystal Showcase Dome
      const glassGeo = new THREE.CylinderGeometry(1.15, 1.15, 1.8, 24);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.05,
        transmission: 0.85,
        thickness: 0.8
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.y = 2.1;
      itemGroup.add(glass);

      // 3. Vertical Cyan Light Beacon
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

      // 4. Cultural Relic 3D Object
      const relicMesh = this.createRelicMesh(data);
      relicMesh.position.y = 1.8;
      itemGroup.add(relicMesh);

      // 5. Detection Point Light
      const relicLight = new THREE.PointLight(data.color, 1.2, 8);
      relicLight.position.y = 2.2;
      itemGroup.add(relicLight);

      this.group.add(itemGroup);

      this.relics.push({
        data,
        group: itemGroup,
        relicMesh,
        beaconBeam,
        light: relicLight,
        position: itemGroup.position,
        discovered: false,
        archived: false,
        highlightTimer: 0
      });
    });
  }

  createRelicMesh(data) {
    const mat = new THREE.MeshStandardMaterial({
      color: data.color,
      roughness: 0.3,
      metalness: 0.75,
      emissive: data.color,
      emissiveIntensity: 0.15
    });

    if (data.shape === 'ring_statue') {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 16, 32), mat);
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 8), mat);
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), mat);
      armL.rotation.z = Math.PI / 3;
      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), mat);
      armR.rotation.z = -Math.PI / 3;
      g.add(ring);
      g.add(body);
      g.add(armL);
      g.add(armR);
      g.castShadow = true;
      return g;
    } else if (data.shape === 'pillar') {
      const g = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.4, 16), mat);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.8), mat);
      cap.position.y = 0.8;
      const lion = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), mat);
      lion.position.y = 1.2;
      g.add(p);
      g.add(cap);
      g.add(lion);
      g.castShadow = true;
      return g;
    } else if (data.shape === 'seal_tablet') {
      const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.3), mat);
      tablet.castShadow = true;
      return tablet;
    } else if (data.shape === 'scroll') {
      const g = new THREE.Group();
      const roll1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 16), mat);
      roll1.rotation.z = Math.PI / 4;
      g.add(roll1);
      g.castShadow = true;
      return g;
    } else if (data.shape === 'wheel') {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.12, 16, 24), mat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 12), mat);
      hub.rotation.x = Math.PI / 2;
      g.add(ring);
      g.add(hub);
      g.castShadow = true;
      return g;
    } else {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.12, 32), mat);
      coin.rotation.x = Math.PI / 4;
      coin.castShadow = true;
      return coin;
    }
  }

  update(delta, time, robotPosition) {
    this.relics.forEach(relic => {
      // Gentle float & spin
      relic.relicMesh.rotation.y += delta * 0.8;
      relic.relicMesh.position.y = 1.8 + Math.sin(time * 2.2 + relic.position.x) * 0.12;

      // Pulse beacon beam
      if (!relic.archived) {
        relic.beaconBeam.visible = true;
        relic.beaconBeam.material.opacity = 0.25 + Math.sin(time * 4) * 0.15;
      } else {
        relic.beaconBeam.visible = false;
      }

      // Check proximity for HUD targeting
      const dist = robotPosition.distanceTo(relic.position);
      if (dist < 4.5 && !relic.discovered) {
        relic.discovered = true;
      }

      if (relic.highlightTimer > 0) {
        relic.highlightTimer -= delta;
      }
    });
  }

  triggerLidarHighlight(pulseCenter, pulseRadius, currentTime) {
    this.relics.forEach(relic => {
      const dist = pulseCenter.distanceTo(relic.position);
      if (Math.abs(dist - pulseRadius) < 2.0) {
        relic.highlightTimer = 1.5;
        relic.discovered = true;
      }
    });
  }

  getClosestRelic(pos, maxDist = 5.0) {
    let closest = null;
    let minDist = maxDist;

    this.relics.forEach(r => {
      const dist = pos.distanceTo(r.position);
      if (dist < minDist) {
        minDist = dist;
        closest = r;
      }
    });

    return closest;
  }
}
