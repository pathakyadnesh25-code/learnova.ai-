
/* ============================================================
   LEARNOVA.AI — ADVANCED 3D ANIMATION ENGINE
   Version: 3.0
   File: 3d-animations.js

   TRANSPARENT 3D BACKGROUND
   IMPROVED OBJECT VISIBILITY
   SIX INTERACTIVE EDUCATIONAL SCENES
   RESPONSIVE DESKTOP AND MOBILE SUPPORT
============================================================ */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

/* ============================================================
   CONFIGURATION
============================================================ */

const CONFIG = {
  maxPixelRatio: 1.7,
  mobilePixelRatio: 1.25,
  transitionDuration: 1.1,
  cameraDistance: 6.5,
  mobileCameraDistance: 7.2,
  particleCount: 950,
  mobileParticleCount: 420,
  starCount: 750,
  mobileStarCount: 320
};

const SCENES = {
  galaxy: {
    title: "Explore the universe of knowledge",
    labels: ["Knowledge", "Discovery", "Learning", "Innovation"],
    color: 0xa855f7
  },

  neet: {
    title: "Discover biology, medicine and life sciences",
    labels: ["DNA Science", "Human Biology", "Cell Structure", "Medical Science"],
    color: 0x48d6a5
  },

  jee: {
    title: "Explore physics, atoms and engineering",
    labels: ["Atomic Physics", "Energy", "Engineering", "Mathematics"],
    color: 0xff9c48
  },

  "mhtcet-pcm": {
    title: "Visualise mathematics, physics and technology",
    labels: ["Mathematics", "Physics", "Circuits", "Innovation"],
    color: 0x5d9cff
  },

  "mhtcet-pcb": {
    title: "Explore cells, genetics and biological science",
    labels: ["Genetics", "Cells", "Biology", "Life Science"],
    color: 0x3ed5ad
  },

  boards: {
    title: "Build strong foundations across school subjects",
    labels: ["Mathematics", "Science", "Knowledge", "Creativity"],
    color: 0xe8b35d
  }
};

/* ============================================================
   DOM REFERENCES
============================================================ */

const container = document.getElementById("learnova3D");
const visual = document.getElementById("learnovaScene");

if (!container || !visual) {
  console.warn("LEARNOVA 3D: Homepage animation container not found.");
} else {
  initialiseLearnova3D();
}

/* ============================================================
   MAIN ENGINE
============================================================ */

function initialiseLearnova3D() {
  let renderer;
  let scene;
  let camera;
  let clock;

  let activeScene = "galaxy";
  let currentGroup = null;
  let nextGroup = null;

  let transitionStart = 0;
  let animationFrame = null;

  let isRunning = false;
  let isDisposed = false;

  const isMobile = window.matchMedia("(max-width: 600px)").matches;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const pixelRatio = Math.min(
    window.devicePixelRatio || 1,
    isMobile ? CONFIG.mobilePixelRatio : CONFIG.maxPixelRatio
  );

  const particleCount = isMobile
    ? CONFIG.mobileParticleCount
    : CONFIG.particleCount;

  const starCount = isMobile
    ? CONFIG.mobileStarCount
    : CONFIG.starCount;

  const groups = new Map();
  const cleanupCallbacks = [];

  const sceneDescription =
    document.getElementById("sceneDescription");

  const labels = [
    document.getElementById("sceneLabelOne"),
    document.getElementById("sceneLabelTwo"),
    document.getElementById("sceneLabelThree"),
    document.getElementById("sceneLabelFour")
  ];

  const buttons = [
    ...document.querySelectorAll("[data-scene-select]")
  ];

  /* ==========================================================
     THREE.JS INITIALISATION
  ========================================================== */

  try {
    scene = new THREE.Scene();

    /*
       IMPORTANT TRANSPARENCY FIX

       Do not assign a solid colour to scene.background.
       A solid scene background creates the black layer
       that hides the homepage background.

       The renderer must clear with alpha = 0.
    */

    scene.background = null;

    camera = new THREE.PerspectiveCamera(
      42,
      1,
      0.1,
      100
    );

    camera.position.set(
      0,
      0,
      isMobile
        ? CONFIG.mobileCameraDistance
        : CONFIG.cameraDistance
    );

    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance"
    });

    renderer.setPixelRatio(pixelRatio);

    renderer.setSize(1, 1);

    renderer.setClearColor(0x000000, 0);

    renderer.setClearAlpha(0);

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.2;

    renderer.domElement.setAttribute(
      "aria-hidden",
      "true"
    );

    renderer.domElement.style.cssText = `
      position:absolute;
      inset:0;
      width:100%;
      height:100%;
      display:block;
      background:transparent;
      pointer-events:none;
      z-index:0;
    `;

    /*
       Keep the canvas transparent and positioned
       inside the animation container.
    */

    if (getComputedStyle(container).position === "static") {
      container.style.position = "relative";
    }

    container.style.background = "transparent";

    container.style.overflow = "hidden";

    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();

  } catch (error) {
    showFallback(
      "3D visualisation is unavailable on this device."
    );

    console.error(
      "LEARNOVA 3D initialisation failed:",
      error
    );

    return;
  }

  /* ==========================================================
     LIGHTING
  ========================================================== */

  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.9
  );

  scene.add(ambientLight);

  const mainLight = new THREE.PointLight(
    0xb47aff,
    65,
    35
  );

  mainLight.position.set(3, 4, 6);

  scene.add(mainLight);

  const cyanLight = new THREE.PointLight(
    0x62e5ff,
    35,
    30
  );

  cyanLight.position.set(-4, -2, 3);

  scene.add(cyanLight);

  const secondaryLight = new THREE.PointLight(
    0xff78c9,
    22,
    25
  );

  secondaryLight.position.set(0, 3, -4);

  scene.add(secondaryLight);

  /* ==========================================================
     MATERIAL HELPERS
  ========================================================== */

  function material(color, options = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: options.roughness ?? 0.42,
      metalness: options.metalness ?? 0.35,
      emissive: options.emissive ?? color,
      emissiveIntensity: options.emissiveIntensity ?? 0.2,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      wireframe: options.wireframe ?? false,
      depthWrite: options.depthWrite ?? true
    });
  }

  function createSphere(
    radius,
    color,
    position,
    group,
    segments = 32
  ) {
    const geometry = new THREE.SphereGeometry(
      radius,
      segments,
      segments
    );

    const mesh = new THREE.Mesh(
      geometry,
      material(color)
    );

    mesh.position.set(...position);

    group.add(mesh);

    return mesh;
  }

  function createRing(
    radius,
    tube,
    color,
    group,
    position = [0, 0, 0],
    rotation = [0, 0, 0]
  ) {
    const geometry = new THREE.TorusGeometry(
      radius,
      tube,
      12,
      100
    );

    const mesh = new THREE.Mesh(
      geometry,
      material(color, {
        metalness: 0.7,
        roughness: 0.25,
        emissiveIntensity: 0.35
      })
    );

    mesh.position.set(...position);

    mesh.rotation.set(...rotation);

    group.add(mesh);

    return mesh;
  }

  function createLine(
    points,
    color,
    group,
    opacity = 0.8
  ) {
    const geometry = new THREE.BufferGeometry()
      .setFromPoints(
        points.map(
          point => new THREE.Vector3(...point)
        )
      );

    const line = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false
      })
    );

    group.add(line);

    return line;
  }

  function createParticleField(
    count,
    color,
    spread,
    group,
    size = 0.035
  ) {
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * spread;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * spread;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * spread;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true,
        depthWrite: false
      })
    );

    group.add(points);

    return points;
  }

  /* ==========================================================
     SCENE 1 — GALAXY
  ========================================================== */

  function buildGalaxy() {
    const group = new THREE.Group();

    const core = createSphere(
      0.72,
      0xa855f7,
      [0, 0, 0],
      group,
      48
    );

    core.material.emissiveIntensity = 0.85;

    createRing(
      1.1,
      0.035,
      0x62e5ff,
      group,
      [0, 0, 0],
      [1.1, 0.2, 0.4]
    );

    createRing(
      1.55,
      0.022,
      0xff78c9,
      group,
      [0, 0, 0],
      [0.7, 0.5, 0.8]
    );

    createRing(
      2.05,
      0.012,
      0xb79aff,
      group,
      [0, 0, 0],
      [1.3, 0.8, 0.2]
    );

    createParticleField(
      starCount,
      0xd9c9ff,
      13,
      group,
      0.035
    );

    const planetColors = [
      0x62e5ff,
      0xff78c9,
      0x9a75ff,
      0xffbd6d
    ];

    planetColors.forEach((color, index) => {
      const angle = index * Math.PI / 2;

      const planet = createSphere(
        0.13 + index * 0.025,
        color,
        [
          Math.cos(angle) * 2.15,
          Math.sin(angle) * 1.25,
          0
        ],
        group,
        24
      );

      planet.userData.floatOffset = index;

      planet.userData.baseY = planet.position.y;
    });

    group.userData.animationType = "galaxy";

    return group;
  }

  /* ==========================================================
     SCENE 2 — NEET
     DNA + CELL + BIOLOGY
  ========================================================== */

  function buildNeet() {
    const group = new THREE.Group();

    const helixGroup = new THREE.Group();

    group.add(helixGroup);

    const helixHeight = 4.1;
    const steps = 42;
    const radius = 0.72;

    const strandA = [];
    const strandB = [];

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);

      const y = (t - 0.5) * helixHeight;

      const angle = t * Math.PI * 5;

      const x1 = Math.cos(angle) * radius;
      const z1 = Math.sin(angle) * radius;

      const x2 = -x1;
      const z2 = -z1;

      strandA.push([x1, y, z1]);
      strandB.push([x2, y, z2]);

      const beadA = createSphere(
        0.075,
        0x48d6a5,
        [x1, y, z1],
        helixGroup,
        14
      );

      const beadB = createSphere(
        0.075,
        0x7baaff,
        [x2, y, z2],
        helixGroup,
        14
      );

      beadA.material.emissiveIntensity = 0.55;
      beadB.material.emissiveIntensity = 0.55;

      if (i % 2 === 0) {
        createLine(
          [
            [x1, y, z1],
            [x2, y, z2]
          ],
          0xd4fff0,
          helixGroup,
          0.8
        );
      }
    }

    createLine(
      strandA,
      0x48d6a5,
      helixGroup,
      0.95
    );

    createLine(
      strandB,
      0x7baaff,
      helixGroup,
      0.95
    );

    const cell = createSphere(
      0.82,
      0x3ed5ad,
      [0, 0, -1.4],
      group,
      40
    );

    cell.material.transparent = true;
    cell.material.opacity = 0.2;
    cell.material.depthWrite = false;

    createRing(
      1.15,
      0.025,
      0x8df5cb,
      group,
      [0, 0, -1.4],
      [0.5, 0.8, 0]
    );

    createParticleField(
      particleCount,
      0x8df5cb,
      10,
      group,
      0.03
    );

    helixGroup.position.set(0.1, 0, 0.2);

    group.userData.animationType = "neet";

    return group;
  }

  /* ==========================================================
     SCENE 3 — JEE
     ATOM + PHYSICS + ENGINEERING
  ========================================================== */

  function buildJee() {
    const group = new THREE.Group();

    const nucleus = new THREE.Group();

    group.add(nucleus);

    const nucleusColors = [
      0xff9c48,
      0xffd36b,
      0xd58aff,
      0x70dfff
    ];

    nucleusColors.forEach((color, index) => {
      createSphere(
        0.23,
        color,
        [
          Math.sin(index * 2) * 0.23,
          Math.cos(index * 2) * 0.23,
          (index % 2) * 0.2
        ],
        nucleus,
        24
      );
    });

    const orbitalColors = [
      0xff9c48,
      0x70dfff,
      0xd58aff
    ];

    orbitalColors.forEach((color, index) => {
      const orbit = createRing(
        1.55,
        0.025,
        color,
        group,
        [0, 0, 0],
        [
          Math.PI / 2 + index * 0.7,
          index * 0.7,
          index * 0.5
        ]
      );

      const electron = createSphere(
        0.13,
        color,
        [1.55, 0, 0],
        group,
        20
      );

      electron.userData.orbit = orbit;
      electron.userData.orbitIndex = index;
      electron.userData.electron = true;
    });

    createParticleField(
      180,
      0xffd6aa,
      9,
      group,
      0.03
    );

    group.userData.animationType = "jee";

    return group;
  }

  /* ==========================================================
     SCENE 4 — MHT-CET PCM
     MATHEMATICS + CIRCUITS + PHYSICS
  ========================================================== */

  function buildPcm() {
    const group = new THREE.Group();

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.25, 1.25),
      material(0x5d9cff, {
        metalness: 0.55,
        roughness: 0.3,
        emissiveIntensity: 0.35
      })
    );

    group.add(cube);

    const wireCube = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.7, 1.7),
      material(0x75e8ff, {
        wireframe: true,
        transparent: true,
        opacity: 0.8,
        emissiveIntensity: 0.6
      })
    );

    group.add(wireCube);

    createRing(
      1.8,
      0.025,
      0xa78bfa,
      group,
      [0, 0, 0],
      [0.8, 0.5, 0.3]
    );

    const circuitPoints = [
      [-2.4, 1.2, 0],
      [-1.4, 1.2, 0],
      [-1.4, 0.4, 0],
      [1.4, 0.4, 0],
      [1.4, 1.2, 0],
      [2.4, 1.2, 0]
    ];

    createLine(
      circuitPoints,
      0x75e8ff,
      group,
      0.95
    );

    const circuitNodes = [
      [-2.4, 1.2, 0],
      [-1.4, 0.4, 0],
      [1.4, 0.4, 0],
      [2.4, 1.2, 0]
    ];

    circuitNodes.forEach((position, index) => {
      createSphere(
        0.1,
        index % 2 ? 0xa78bfa : 0x75e8ff,
        position,
        group,
        18
      );
    });

    createParticleField(
      particleCount,
      0x9ccaff,
      9,
      group,
      0.03
    );

    group.userData.animationType = "pcm";

    return group;
  }

  /* ============================================================
     SCENE 5 — MHT-CET PCB
     CELLS + ORGANELLES + BIOLOGY
  ============================================================ */

  function buildPcb() {
    const group = new THREE.Group();

    const cell = new THREE.Group();

    group.add(cell);

    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 48, 48),
      material(0x3ed5ad, {
        transparent: true,
        opacity: 0.2,
        roughness: 0.2,
        emissiveIntensity: 0.4,
        depthWrite: false
      })
    );

    cell.add(membrane);

    createRing(
      1.72,
      0.035,
      0x8df5cb,
      cell,
      [0, 0, 0],
      [0.2, 0.4, 0]
    );

    const nucleus = createSphere(
      0.62,
      0x79baff,
      [0, 0, 0],
      cell,
      36
    );

    nucleus.material.emissiveIntensity = 0.55;

    createSphere(
      0.22,
      0xc6e6ff,
      [0.1, 0.1, 0.35],
      cell,
      24
    );

    const organelleColors = [
      0x8df5cb,
      0x79baff,
      0x48d6a5,
      0xd58aff,
      0xffc47a,
      0x62e5ff
    ];

    for (let i = 0; i < 13; i++) {
      const angle = i * Math.PI * 2 / 13;

      const radius = 0.95 + (i % 3) * 0.18;

      const organelle = createSphere(
        0.13 + (i % 3) * 0.035,
        organelleColors[i % organelleColors.length],
        [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          (i % 3 - 1) * 0.35
        ],
        cell,
        18
      );

      organelle.userData.floatOffset = i;

      organelle.userData.baseZ = organelle.position.z;
    }

    createParticleField(
      200,
      0x8df5cb,
      8,
      group,
      0.03
    );

    group.userData.animationType = "pcb";

    return group;
  }

  /* ============================================================
     SCENE 6 — SCHOOL BOARDS
     MATHEMATICS + GEOMETRY + SCIENCE
  ============================================================ */

  function buildBoards() {
    const group = new THREE.Group();

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(
        1.1,
        0.06,
        16,
        80
      ),
      material(0xe8b35d)
    );

    group.add(torus);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.62,
        32,
        32
      ),
      material(0x83d9ff)
    );

    sphere.position.set(-1.3, 0.3, 0);

    group.add(sphere);

    const pyramid = new THREE.Mesh(
      new THREE.ConeGeometry(
        0.75,
        1.35,
        4
      ),
      material(0xd99aff)
    );

    pyramid.position.set(1.3, -0.2, 0);

    pyramid.rotation.y = Math.PI / 4;

    group.add(pyramid);

    const geometry = new THREE.BufferGeometry();

    const gridPoints = [];

    for (let i = -5; i <= 5; i++) {
      gridPoints.push(
        [i * 0.35, -1.65, -0.6],
        [i * 0.35, 1.65, -0.6]
      );

      gridPoints.push(
        [-1.75, i * 0.33, -0.6],
        [1.75, i * 0.33, -0.6]
      );
    }

    geometry.setFromPoints(
      gridPoints.map(
        point => new THREE.Vector3(...point)
      )
    );

    const grid = new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({
        color: 0x83d9ff,
        transparent: true,
        opacity: 0.4,
        depthWrite: false
      })
    );

    group.add(grid);

    createRing(
      1.8,
      0.018,
      0xe8b35d,
      group,
      [0, 0, -0.5],
      [0.5, 0.3, 0]
    );

    createParticleField(
      180,
      0xd9caff,
      9,
      group,
      0.03
    );

    group.userData.animationType = "boards";

    return group;
  }

  /* ============================================================
     SCENE FACTORY
  ============================================================ */

  const builders = {
    galaxy: buildGalaxy,
    neet: buildNeet,
    jee: buildJee,
    "mhtcet-pcm": buildPcm,
    "mhtcet-pcb": buildPcb,
    boards: buildBoards
  };

  function getSceneGroup(name) {
    if (groups.has(name)) {
      return groups.get(name);
    }

    const builder = builders[name];

    if (!builder) {
      console.warn("Unknown LEARNOVA scene:", name);
      return null;
    }

    const group = builder();

    group.visible = false;

    group.scale.setScalar(0.9);

    scene.add(group);

    groups.set(name, group);

    return group;
  }

  /* ============================================================
     SCENE LABELS AND BUTTONS
  ============================================================ */

  function updateSceneUI(name) {
    const data = SCENES[name];

    if (!data) return;

    visual.dataset.scene = name;

    if (sceneDescription) {
      sceneDescription.textContent = data.title;
    }

    labels.forEach((label, index) => {
      if (label) {
        label.textContent = data.labels[index] || "";
      }
    });

    buttons.forEach(button => {
      const selected =
        button.dataset.sceneSelect === name;

      button.classList.toggle("active", selected);

      button.setAttribute(
        "aria-pressed",
        selected ? "true" : "false"
      );
    });

    const color = new THREE.Color(data.color);

    mainLight.color.copy(color);

    secondaryLight.color.copy(color);
  }

  /* ============================================================
     SCENE TRANSITIONS
  ============================================================ */

  function switchScene(name, force = false) {
    if (!builders[name] || isDisposed) return;

    if (name === activeScene && !force) return;

    const target = getSceneGroup(name);

    if (!target) return;

    if (nextGroup && nextGroup !== target) {
      nextGroup.visible = false;

      nextGroup.scale.setScalar(0.9);
    }

    nextGroup = target;

    nextGroup.visible = true;

    nextGroup.scale.setScalar(
      reducedMotion ? 1 : 0.9
    );

    transitionStart = clock.elapsedTime;

    activeScene = name;

    updateSceneUI(name);

    if (reducedMotion) {
      if (currentGroup) {
        currentGroup.visible = false;

        currentGroup.scale.setScalar(0.9);
      }

      currentGroup = nextGroup;

      nextGroup = null;

      currentGroup.visible = true;

      currentGroup.scale.setScalar(1);
    }
  }

  /* ============================================================
     ANIMATION LOGIC
  ============================================================ */

  function animateGroup(group, elapsed, delta) {
    if (!group) return;

    const type = group.userData.animationType;

    switch (type) {

      case "galaxy":

        group.rotation.y += delta * 0.12;

        group.rotation.z += delta * 0.035;

        group.children.forEach(child => {
          if (child.userData.floatOffset !== undefined) {
            child.position.y =
              child.userData.baseY +
              Math.sin(
                elapsed * 1.4 +
                child.userData.floatOffset
              ) * 0.12;
          }
        });

        break;

      case "neet":

        group.rotation.y =
          Math.sin(elapsed * 0.3) * 0.25;

        group.children[0].rotation.y += delta * 0.25;

        group.children[0].rotation.z =
          Math.sin(elapsed * 0.5) * 0.1;

        break;

      case "jee":

        group.rotation.y += delta * 0.1;

        group.rotation.x =
          Math.sin(elapsed * 0.35) * 0.12;

        group.children.forEach(child => {
          if (child.userData.electron) {
            const index = child.userData.orbitIndex;

            const angle =
              elapsed * (0.8 + index * 0.25) +
              index * Math.PI * 0.8;

            const orbitRadius = 1.55;

            const orbit = child.userData.orbit;

            const position = new THREE.Vector3(
              Math.cos(angle) * orbitRadius,
              Math.sin(angle) * orbitRadius,
              0
            );

            position.applyEuler(orbit.rotation);

            child.position.copy(position);
          }
        });

        break;

      case "pcm":

        group.children[0].rotation.x += delta * 0.28;

        group.children[0].rotation.y += delta * 0.4;

        group.children[1].rotation.x -= delta * 0.18;

        group.children[1].rotation.y += delta * 0.22;

        group.rotation.y =
          Math.sin(elapsed * 0.35) * 0.12;

        break;

      case "pcb":

        group.rotation.y =
          Math.sin(elapsed * 0.35) * 0.25;

        group.rotation.x =
          Math.sin(elapsed * 0.2) * 0.08;

        group.children[0].rotation.y += delta * 0.12;

        group.children[0].children.forEach(child => {
          if (child.userData.floatOffset !== undefined) {
            child.position.z =
              child.userData.baseZ +
              Math.sin(
                elapsed * 1.2 +
                child.userData.floatOffset
              ) * 0.08;
          }
        });

        break;

      case "boards":

        group.children[0].rotation.x += delta * 0.2;

        group.children[0].rotation.y += delta * 0.25;

        group.children[1].rotation.y += delta * 0.35;

        group.children[2].rotation.y -= delta * 0.3;

        group.rotation.y =
          Math.sin(elapsed * 0.3) * 0.12;

        break;
    }
  }

  /* ============================================================
     CAMERA AND RESPONSIVE RESIZE
  ============================================================ */

  function resize() {
    if (isDisposed) return;

    const rect = container.getBoundingClientRect();

    const width = Math.max(1, rect.width);

    const height = Math.max(1, rect.height);

    camera.aspect = width / height;

    /*
       Improved framing:
       Keep the main educational objects visible
       on desktop, tablet and mobile screens.
    */

    if (width < 420) {
      camera.position.z = 7.8;
    } else if (width < 768) {
      camera.position.z = 7.1;
    } else {
      camera.position.z = CONFIG.cameraDistance;
    }

    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  const resizeObserver = new ResizeObserver(resize);

  resizeObserver.observe(container);

  cleanupCallbacks.push(() => {
    resizeObserver.disconnect();
  });

  window.addEventListener("resize", resize);

  cleanupCallbacks.push(() => {
    window.removeEventListener("resize", resize);
  });

  resize();

  /* ============================================================
     SCENE BUTTON EVENTS
  ============================================================ */

  buttons.forEach(button => {
    const handler = () => {
      const name = button.dataset.sceneSelect;

      if (!name) return;

      switchScene(name);

      try {
        localStorage.setItem(
          "learnova-home-scene",
          name
        );
      } catch (error) {
        // Storage may be disabled.
      }
    };

    button.addEventListener("click", handler);

    cleanupCallbacks.push(() => {
      button.removeEventListener("click", handler);
    });
  });

  /* ============================================================
     MOUSE MOVEMENT — 3D PARALLAX
  ============================================================ */

  let pointerX = 0;
  let pointerY = 0;

  const pointerHandler = event => {
    const rect = visual.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    pointerX =
      ((event.clientX - rect.left) / rect.width - 0.5) * 2;

    pointerY =
      ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const leaveHandler = () => {
    pointerX = 0;
    pointerY = 0;
  };

  if (!isMobile && !reducedMotion) {
    visual.addEventListener(
      "pointermove",
      pointerHandler
    );

    visual.addEventListener(
      "pointerleave",
      leaveHandler
    );

    cleanupCallbacks.push(() => {
      visual.removeEventListener(
        "pointermove",
        pointerHandler
      );

      visual.removeEventListener(
        "pointerleave",
        leaveHandler
      );
    });
  }

  /* ============================================================
     RENDER LOOP
  ============================================================ */

  function render() {
    if (!isRunning || isDisposed) return;

    animationFrame = requestAnimationFrame(render);

    const delta = Math.min(clock.getDelta(), 0.05);

    const elapsed = clock.elapsedTime;

    if (currentGroup) {
      animateGroup(currentGroup, elapsed, delta);
    }

    if (nextGroup) {
      animateGroup(nextGroup, elapsed, delta);

      const progress = reducedMotion
        ? 1
        : Math.min(
            (elapsed - transitionStart) /
              CONFIG.transitionDuration,
            1
          );

      const eased =
        progress * progress * (3 - 2 * progress);

      nextGroup.scale.setScalar(
        0.9 + 0.1 * eased
      );

      if (currentGroup) {
        currentGroup.scale.setScalar(
          1 - 0.1 * eased
        );
      }

      if (progress >= 1) {
        if (currentGroup) {
          currentGroup.visible = false;

          currentGroup.scale.setScalar(0.9);
        }

        currentGroup = nextGroup;

        nextGroup = null;

        currentGroup.scale.setScalar(1);
      }
    }

    if (!reducedMotion) {
      camera.position.x +=
        (pointerX * 0.25 - camera.position.x) *
        Math.min(delta * 2, 1);

      camera.position.y +=
        (-pointerY * 0.18 - camera.position.y) *
        Math.min(delta * 2, 1);

      camera.lookAt(0, 0, 0);
    }

    /*
       Transparent rendering:
       renderer clears with alpha 0.
       Homepage background remains visible.
    */

    renderer.render(scene, camera);
  }

  /* ============================================================
     VISIBILITY AND PERFORMANCE
  ============================================================ */

  function startAnimation() {
    if (isRunning || isDisposed) return;

    if (document.hidden) return;

    isRunning = true;

    clock.start();

    animationFrame = requestAnimationFrame(render);
  }

  function stopAnimation() {
    if (!isRunning) return;

    isRunning = false;

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);

      animationFrame = null;
    }

    clock.stop();
  }

  function handleVisibility() {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  }

  document.addEventListener(
    "visibilitychange",
    handleVisibility
  );

  cleanupCallbacks.push(() => {
    document.removeEventListener(
      "visibilitychange",
      handleVisibility
    );
  });

  /* ============================================================
     WEBGL CONTEXT HANDLING
  ============================================================ */

  const canvas = renderer.domElement;

  function handleContextLost(event) {
    event.preventDefault();

    stopAnimation();

    showFallback(
      "3D visualisation paused. Please refresh the page to restore it."
    );
  }

  function handleContextRestored() {
    if (isDisposed) return;

    startAnimation();
  }

  canvas.addEventListener(
    "webglcontextlost",
    handleContextLost
  );

  canvas.addEventListener(
    "webglcontextrestored",
    handleContextRestored
  );

  cleanupCallbacks.push(() => {
    canvas.removeEventListener(
      "webglcontextlost",
      handleContextLost
    );

    canvas.removeEventListener(
      "webglcontextrestored",
      handleContextRestored
    );
  });

  /* ============================================================
     FALLBACK
  ============================================================ */

  function showFallback(message) {
    const existing = container.querySelector(
      ".learnova-3d-fallback"
    );

    if (existing) return;

    const fallback = document.createElement("div");

    fallback.className = "learnova-3d-fallback";

    fallback.textContent = message;

    fallback.style.cssText = `
      position:absolute;
      inset:0;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:25px;
      text-align:center;
      color:#d9c9f5;
      font-size:13px;
      line-height:1.7;
      background:transparent;
      z-index:2;
    `;

    container.appendChild(fallback);
  }

  /* ============================================================
     CLEANUP
  ============================================================ */

  function dispose() {
    if (isDisposed) return;

    isDisposed = true;

    stopAnimation();

    cleanupCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.warn(
          "LEARNOVA cleanup warning:",
          error
        );
      }
    });

    groups.forEach(group => {
      group.traverse(object => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(item => {
            item.dispose();
          });
        }
      });

      scene.remove(group);
    });

    renderer.dispose();

    renderer.domElement.remove();

    groups.clear();
  }

  /* ============================================================
     INITIAL SCENE
  ============================================================ */

  let initialScene = "galaxy";

  try {
    const savedScene = localStorage.getItem(
      "learnova-home-scene"
    );

    if (savedScene && builders[savedScene]) {
      initialScene = savedScene;
    }
  } catch (error) {
    // Continue with Galaxy.
  }

  const firstGroup = getSceneGroup(initialScene);

  if (!firstGroup) {
    showFallback(
      "Unable to load the selected 3D environment."
    );

    dispose();

    return;
  }

  firstGroup.visible = true;

  firstGroup.scale.setScalar(1);

  currentGroup = firstGroup;

  activeScene = initialScene;

  updateSceneUI(initialScene);

  /* ============================================================
     PUBLIC ENGINE API
  ============================================================ */

  window.LEARNOVA3D = {
    switchScene(name) {
      if (!builders[name]) return;

      switchScene(name);

      try {
        localStorage.setItem(
          "learnova-home-scene",
          name
        );
      } catch (error) {
        // Ignore storage errors.
      }
    },

    getCurrentScene() {
      return activeScene;
    },

    pause() {
      stopAnimation();
    },

    resume() {
      startAnimation();
    },

    destroy() {
      dispose();

      delete window.LEARNOVA3D;
    }
  };

  startAnimation();

  console.info(
    "LEARNOVA.AI 3D Animation Engine v3.0 loaded successfully."
  );
}
