
/* ==========================================================
   LEARNOVA.AI — PREMIUM 3D HOMEPAGE ANIMATION ENGINE
   Version: 1.0
   Engine: Three.js
   ========================================================== */

(() => {
  "use strict";

  if (window.__LEARNOVA_3D_STARTED__) return;
  window.__LEARNOVA_3D_STARTED__ = true;

  const CONFIG = {
    threeVersion: "0.170.0",
    storageKey: "learnova-home-scene",
    defaultScene: "galaxy",
    maxPixelRatio: 1.7,
    starCount: 1800,
    mobileStarCount: 850,
    transitionSpeed: 0.035,
    cameraMovement: 0.035
  };

  const SCENES = [
    "galaxy",
    "neet",
    "jee",
    "mht-pcm",
    "mht-pcb",
    "boards"
  ];

  let THREE;
  let renderer;
  let scene;
  let camera;
  let mainGroup;
  let starField;
  let animationFrame;
  let resizeObserver;
  let currentScene = CONFIG.defaultScene;
  let targetCameraX = 0;
  let targetCameraY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let clock;
  let animationObjects = [];
  let isReady = false;
  let isVisible = true;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isMobile = window.matchMedia(
    "(max-width: 700px)"
  ).matches;

  /* ----------------------------------------------------------
     CREATE BACKGROUND CONTAINER
  ---------------------------------------------------------- */

  const container = document.createElement("div");
  container.id = "learnova-3d-background";

  Object.assign(container.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "0",
    opacity: "0",
    transition: "opacity 1.2s ease",
    background:
      "radial-gradient(ellipse at 50% 40%, rgba(42,18,91,.22), transparent 70%)"
  });

  document.documentElement.style.backgroundColor = "#080512";

  function mountBackground() {
    if (!document.body || container.isConnected) return;

    document.body.insertBefore(
      container,
      document.body.firstChild
    );

    // Keep normal page content above the 3D background.
    const style = document.createElement("style");
    style.id = "learnova-3d-styles";

    style.textContent = `
      #learnova-3d-background {
        isolation: isolate;
      }

      #learnova-3d-background canvas {
        display: block;
        width: 100%;
        height: 100%;
      }

      body > :not(#learnova-3d-background) {
        position: relative;
        z-index: 1;
      }

      @media (prefers-reduced-motion: reduce) {
        #learnova-3d-background {
          transition: none !important;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* ----------------------------------------------------------
     THREE.JS LOADER
  ---------------------------------------------------------- */

  async function loadThree() {
    try {
      const url =
        `https://cdn.jsdelivr.net/npm/three@${CONFIG.threeVersion}/build/three.module.js`;

      const module = await import(url);
      return module;
    } catch (error) {
      console.error(
        "LEARNOVA.AI: Three.js could not be loaded.",
        error
      );

      return null;
    }
  }

  /* ----------------------------------------------------------
     INITIALISE ENGINE
  ---------------------------------------------------------- */

  async function init() {
    mountBackground();

    THREE = await loadThree();

    if (!THREE) {
      container.style.background =
        "radial-gradient(circle at 50% 35%, #25114e, #080512 75%)";

      container.style.opacity = "1";
      return;
    }

    try {
      createRenderer();
      createScene();
      createCamera();
      createLighting();
      createStarField();

      currentScene = getSavedScene();

      buildScene(currentScene);
      connectSceneControls();
      connectMouseMovement();
      connectVisibility();

      if (!reducedMotion) {
        startAnimation();
      } else {
        renderStaticScene();
      }

      isReady = true;
      container.style.opacity = "1";

      window.dispatchEvent(
        new CustomEvent("learnova:3d-ready", {
          detail: { scene: currentScene }
        })
      );

    } catch (error) {
      console.error("LEARNOVA.AI 3D initialisation error:", error);

      container.style.opacity = "1";
      container.style.background =
        "radial-gradient(circle at center, #27114d, #080512)";
    }
  }

  /* ----------------------------------------------------------
     RENDERER
  ---------------------------------------------------------- */

  function createRenderer() {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance"
    });

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        CONFIG.maxPixelRatio
      )
    );

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();
  }

  /* ----------------------------------------------------------
     SCENE AND CAMERA
  ---------------------------------------------------------- */

  function createScene() {
    scene = new THREE.Scene();

    mainGroup = new THREE.Group();
    scene.add(mainGroup);
  }

  function createCamera() {
    camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    camera.position.set(0, 0, 16);
  }

  /* ----------------------------------------------------------
     LIGHTING
  ---------------------------------------------------------- */

  function createLighting() {
    const ambient = new THREE.AmbientLight(
      0xffffff,
      1.3
    );

    scene.add(ambient);

    const purpleLight = new THREE.PointLight(
      0x873dff,
      90,
      70
    );

    purpleLight.position.set(-7, 5, 8);
    scene.add(purpleLight);

    const cyanLight = new THREE.PointLight(
      0x00d9ff,
      65,
      65
    );

    cyanLight.position.set(7, -4, 7);
    scene.add(cyanLight);

    const whiteLight = new THREE.DirectionalLight(
      0xffffff,
      1.2
    );

    whiteLight.position.set(4, 8, 10);
    scene.add(whiteLight);
  }

  /* ----------------------------------------------------------
     MATERIAL HELPERS
  ---------------------------------------------------------- */

  function material(color, options = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.32,
      metalness: 0.35,
      ...options
    });
  }

  function glowingMaterial(color) {
    return new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.2
    });
  }

  function addSphere(group, x, y, z, radius, color) {
    const geometry = new THREE.SphereGeometry(
      radius,
      24,
      24
    );

    const mesh = new THREE.Mesh(
      geometry,
      material(color)
    );

    mesh.position.set(x, y, z);
    group.add(mesh);

    return mesh;
  }

  function addGlowSphere(group, x, y, z, radius, color) {
    const geometry = new THREE.SphereGeometry(
      radius,
      24,
      24
    );

    const mesh = new THREE.Mesh(
      geometry,
      glowingMaterial(color)
    );

    mesh.position.set(x, y, z);
    group.add(mesh);

    return mesh;
  }

  function addRing(group, radius, tube, color) {
    const geometry = new THREE.TorusGeometry(
      radius,
      tube,
      12,
      100
    );

    const mesh = new THREE.Mesh(
      geometry,
      glowingMaterial(color)
    );

    group.add(mesh);

    return mesh;
  }

  function addLine(group, start, end, color, thickness = 0.025) {
    const direction = new THREE.Vector3()
      .subVectors(end, start);

    const length = direction.length();

    const geometry = new THREE.CylinderGeometry(
      thickness,
      thickness,
      length,
      8
    );

    const mesh = new THREE.Mesh(
      geometry,
      glowingMaterial(color)
    );

    mesh.position.copy(start)
      .add(end)
      .multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    group.add(mesh);

    return mesh;
  }

  function cylinderBetween(group, a, b, color, radius = 0.035) {
    return addLine(group, a, b, color, radius);
  }

  /* ----------------------------------------------------------
     STAR FIELD
  ---------------------------------------------------------- */

  function createStarField() {
    const count = isMobile
      ? CONFIG.mobileStarCount
      : CONFIG.starCount;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 100;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 65;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 75;

      const shade = Math.random();

      colors[i * 3] = 0.65 + shade * 0.35;
      colors[i * 3 + 1] = 0.65 + shade * 0.35;
      colors[i * 3 + 2] = 0.85 + shade * 0.15;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        size: isMobile ? 0.075 : 0.095,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true
      })
    );

    starField = points;
    scene.add(starField);
  }

  /* ----------------------------------------------------------
     SCENE CLEANUP
  ---------------------------------------------------------- */

  function clearMainGroup() {
    animationObjects = [];

    while (mainGroup.children.length) {
      const object = mainGroup.children[0];

      mainGroup.remove(object);

      object.traverse(child => {
        if (child.geometry) {
          child.geometry.dispose();
        }

        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }
  }

  function registerAnimation(object, speed = 0.2) {
    animationObjects.push({
      object,
      speed,
      initialY: object.position.y,
      rotationX: object.rotation.x,
      rotationY: object.rotation.y,
      rotationZ: object.rotation.z
    });
  }

  /* ----------------------------------------------------------
     1. GALAXY SCENE
  ---------------------------------------------------------- */

  function buildGalaxy() {
    const galaxy = new THREE.Group();
    mainGroup.add(galaxy);

    const core = addGlowSphere(
      galaxy,
      0, 0, 0,
      1.15,
      0x8b5cff
    );

    const coreRing = addRing(
      galaxy,
      2.1,
      0.035,
      0x9e65ff
    );

    coreRing.rotation.x = 1.1;
    coreRing.rotation.y = 0.4;

    const ring2 = addRing(
      galaxy,
      3.1,
      0.022,
      0x13d9ff
    );

    ring2.rotation.x = 1.65;
    ring2.rotation.y = -0.3;

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;

      const radius = 3.5 + Math.random() * 2.3;

      const planet = addSphere(
        galaxy,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.55,
        (Math.random() - 0.5) * 2.2,
        0.13 + Math.random() * 0.22,
        [
          0x9c72ff,
          0x13d9ff,
          0xff75c8,
          0x7d9bff
        ][i % 4]
      );

      registerAnimation(planet, 0.35 + Math.random() * 0.4);
    }

    for (let i = 0; i < 7; i++) {
      const angle = Math.random() * Math.PI * 2;

      const planet = addGlowSphere(
        galaxy,
        Math.cos(angle) * (5 + Math.random() * 2),
        Math.sin(angle) * 3,
        (Math.random() - 0.5) * 3,
        0.09,
        i % 2 ? 0x00d9ff : 0xb67aff
      );

      registerAnimation(planet, 0.4);
    }

    registerAnimation(core, 0.1);
    registerAnimation(coreRing, 0.12);
    registerAnimation(ring2, -0.08);
    registerAnimation(galaxy, 0.04);
  }

  /* ----------------------------------------------------------
     2. NEET — DNA AND BIOLOGY
  ---------------------------------------------------------- */

  function buildNEET() {
    const dna = new THREE.Group();
    mainGroup.add(dna);

    const count = 34;
    const height = 11;
    const turns = 3.3;
    const radius = 1.65;

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const y = (t - 0.5) * height;
      const angle = t * Math.PI * 2 * turns;

      const x1 = Math.cos(angle) * radius;
      const z1 = Math.sin(angle) * radius;

      const x2 = Math.cos(angle + Math.PI) * radius;
      const z2 = Math.sin(angle + Math.PI) * radius;

      const bead1 = addGlowSphere(
        dna, x1, y, z1, 0.11, 0x00d9ff
      );

      const bead2 = addGlowSphere(
        dna, x2, y, z2, 0.11, 0xb46cff
      );

      cylinderBetween(
        dna,
        new THREE.Vector3(x1, y, z1),
        new THREE.Vector3(x2, y, z2),
        0xff8bdb,
        0.025
      );

      registerAnimation(bead1, 0.15);
      registerAnimation(bead2, 0.15);
    }

    const molecule = new THREE.Group();
    dna.add(molecule);

    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 3.5 + Math.random() * 2.4;

      const atom = addSphere(
        molecule,
        Math.cos(angle) * distance,
        (Math.random() - 0.5) * 8,
        Math.sin(angle) * distance,
        0.17 + Math.random() * 0.12,
        i % 2 ? 0x21d9ff : 0xa96dff
      );

      registerAnimation(atom, 0.2);
    }

    registerAnimation(dna, 0.1);
    registerAnimation(molecule, -0.08);
  }

  /* ----------------------------------------------------------
     3. JEE — ATOM AND PHYSICS
  ---------------------------------------------------------- */

  function buildJEE() {
    const atom = new THREE.Group();
    mainGroup.add(atom);

    addGlowSphere(
      atom,
      0, 0, 0,
      0.95,
      0xb26bff
    );

    const colors = [
      0x13d9ff,
      0xa56aff,
      0xff71ca
    ];

    for (let i = 0; i < 3; i++) {
      const orbit = addRing(
        atom,
        2.5,
        0.035,
        colors[i]
      );

      orbit.rotation.x = i * 0.85;
      orbit.rotation.y = i * 0.65;

      registerAnimation(orbit, 0.18 + i * 0.05);

      const electron = addGlowSphere(
        orbit,
        2.5, 0, 0,
        0.17,
        colors[i]
      );

      registerAnimation(electron, 0.3);
    }

    // Engineering geometry: wireframe cube.
    const cubeGeometry = new THREE.BoxGeometry(
      2.2, 2.2, 2.2
    );

    const cube = new THREE.LineSegments(
      new THREE.EdgesGeometry(cubeGeometry),
      new THREE.LineBasicMaterial({
        color: 0x19dfff,
        transparent: true,
        opacity: 0.8
      })
    );

    cube.position.set(4.4, 1.8, -1);
    atom.add(cube);

    registerAnimation(cube, 0.16);

    // Floating physics spheres.
    for (let i = 0; i < 9; i++) {
      const ball = addGlowSphere(
        atom,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 5,
        0.12 + Math.random() * 0.12,
        i % 2 ? 0x17dcff : 0x9e6cff
      );

      registerAnimation(ball, 0.25);
    }

    registerAnimation(atom, 0.08);
  }

  /* ----------------------------------------------------------
     4. MHT-CET PCM — PHYSICS AND CIRCUITS
  ---------------------------------------------------------- */

  function buildPCM() {
    const physics = new THREE.Group();
    mainGroup.add(physics);

    // Circuit path.
    const points = [
      [-4, 2, 0],
      [-2, 2, 0],
      [-2, 0, 0],
      [1, 0, 0],
      [1, 2, 0],
      [4, 2, 0],
      [4, -2, 0],
      [0, -2, 0]
    ];

    for (let i = 0; i < points.length - 1; i++) {
      cylinderBetween(
        physics,
        new THREE.Vector3(...points[i]),
        new THREE.Vector3(...points[i + 1]),
        0x16dfff,
        0.035
      );
    }

    // Circuit nodes.
    points.forEach((p, i) => {
      const node = addGlowSphere(
        physics,
        p[0], p[1], p[2],
        0.16,
        i % 2 ? 0xb66bff : 0x00dfff
      );

      registerAnimation(node, 0.25);
    });

    // Floating 3D geometric shapes.
    const shapes = [
      new THREE.TetrahedronGeometry(0.85),
      new THREE.OctahedronGeometry(0.75),
      new THREE.IcosahedronGeometry(0.8)
    ];

    shapes.forEach((geometry, i) => {
      const mesh = new THREE.Mesh(
        geometry,
        material(i % 2 ? 0x8f65ff : 0x00cce8, {
          wireframe: true
        })
      );

      mesh.position.set(
        -5 + i * 5,
        -3.1,
        -1
      );

      physics.add(mesh);
      registerAnimation(mesh, 0.2);
    });

    // Motion path.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5, -4, -2),
      new THREE.Vector3(-2, -1, -2),
      new THREE.Vector3(1, 2, -2),
      new THREE.Vector3(4, 3, -2)
    ]);

    const path = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 80, 0.035, 8, false),
      glowingMaterial(0xff75d1)
    );

    physics.add(path);

    registerAnimation(physics, 0.06);
  }

  /* ----------------------------------------------------------
     5. MHT-CET PCB — CELL AND BIOLOGY
  ---------------------------------------------------------- */

  function buildPCB() {
    const cell = new THREE.Group();
    mainGroup.add(cell);

    // Cell membrane.
    const membrane = new THREE.Mesh(
      new THREE.SphereGeometry(3.5, 40, 40),
      new THREE.MeshPhysicalMaterial({
        color: 0x8d5dff,
        transparent: true,
        opacity: 0.12,
        roughness: 0.2,
        metalness: 0.1,
        side: THREE.DoubleSide
      })
    );

    cell.add(membrane);

    const membraneOutline = addRing(
      cell,
      3.55,
      0.07,
      0x13d9ff
    );

    membraneOutline.rotation.x = 0.4;

    // Nucleus.
    const nucleus = addGlowSphere(
      cell,
      0, 0, 0,
      1.05,
      0xb76cff
    );

    // Organelles.
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI * 2 / 12;

      const organelle = addSphere(
        cell,
        Math.cos(angle) * 2.25,
        Math.sin(angle) * 1.7,
        (Math.random() - 0.5) * 1.5,
        0.27,
        i % 2 ? 0x00d9ff : 0xff79c9
      );

      registerAnimation(organelle, 0.2);
    }

    // Mitochondria-like structures.
    for (let i = 0; i < 4; i++) {
      const mitochondrion = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 20, 16),
        glowingMaterial(0xff9a56)
      );

      mitochondrion.scale.set(1.4, 0.65, 0.75);

      mitochondrion.position.set(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        1
      );

      cell.add(mitochondrion);
      registerAnimation(mitochondrion, 0.16);
    }

    registerAnimation(cell, 0.09);
    registerAnimation(nucleus, 0.2);
    registerAnimation(membraneOutline, -0.08);
  }

  /* ----------------------------------------------------------
     6. SCHOOL BOARDS — MATHEMATICS AND SCIENCE
  ---------------------------------------------------------- */

  function buildBoards() {
    const geometryWorld = new THREE.Group();
    mainGroup.add(geometryWorld);

    // Rotating cube.
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 2.5, 2.5),
      new THREE.MeshStandardMaterial({
        color: 0x8e5cff,
        wireframe: true,
        emissive: 0x5930b0,
        emissiveIntensity: 0.8
      })
    );

    cube.position.set(-3, 0.5, 0);
    geometryWorld.add(cube);

    // Sphere.
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.3, 28, 28),
      material(0x13d9ff, {
        wireframe: true
      })
    );

    sphere.position.set(2.5, 1.2, 0);
    geometryWorld.add(sphere);

    // Pyramid.
    const pyramid = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 2.5, 4),
      material(0xff78c9, {
        wireframe: true
      })
    );

    pyramid.position.set(0, -2.3, 0);
    geometryWorld.add(pyramid);

    // Orbit rings.
    const orbit1 = addRing(
      geometryWorld,
      4.9,
      0.025,
      0x16dfff
    );

    orbit1.rotation.x = 1.1;

    const orbit2 = addRing(
      geometryWorld,
      5.7,
      0.025,
      0xa66cff
    );

    orbit2.rotation.y = 0.8;

    // Floating geometry particles.
    for (let i = 0; i < 15; i++) {
      const ball = addGlowSphere(
        geometryWorld,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 4,
        0.09 + Math.random() * 0.08,
        i % 2 ? 0x00dfff : 0xb36cff
      );

      registerAnimation(ball, 0.2);
    }

    registerAnimation(cube, 0.2);
    registerAnimation(sphere, 0.18);
    registerAnimation(pyramid, 0.15);
    registerAnimation(orbit1, 0.09);
    registerAnimation(orbit2, -0.08);
    registerAnimation(geometryWorld, 0.04);
  }

  /* ----------------------------------------------------------
     SCENE BUILDER
  ---------------------------------------------------------- */

  function buildScene(name) {
    if (!THREE || !mainGroup) return;

    const selected = SCENES.includes(name)
      ? name
      : CONFIG.defaultScene;

    clearMainGroup();

    currentScene = selected;

    switch (selected) {
      case "neet":
        buildNEET();
        break;

      case "jee":
        buildJEE();
        break;

      case "mht-pcm":
        buildPCM();
        break;

      case "mht-pcb":
        buildPCB();
        break;

      case "boards":
        buildBoards();
        break;

      default:
        buildGalaxy();
        break;
    }

    try {
      localStorage.setItem(
        CONFIG.storageKey,
        selected
      );
    } catch (error) {
      // Storage may be unavailable.
    }

    window.dispatchEvent(
      new CustomEvent("learnova:scene-changed", {
        detail: { scene: selected }
      })
    );

    if (reducedMotion) {
      renderStaticScene();
    }
  }

  /* ----------------------------------------------------------
     GET SAVED SCENE
  ---------------------------------------------------------- */

  function getSavedScene() {
    try {
      const saved = localStorage.getItem(
        CONFIG.storageKey
      );

      if (SCENES.includes(saved)) return saved;
    } catch (error) {
      // Use default scene.
    }

    return CONFIG.defaultScene;
  }

  /* ----------------------------------------------------------
     CONNECT SCENE SELECTOR
  ---------------------------------------------------------- */

  function connectSceneControls() {
    const selectors = document.querySelectorAll(
      [
        "[data-learnova-scene]",
        "#sceneSelector",
        "#homeSceneSelector",
        "#scene-selector",
        "#home-scene-selector"
      ].join(",")
    );

    selectors.forEach(selector => {
      if (selector.dataset.learnova3dConnected === "true") {
        return;
      }

      selector.dataset.learnova3dConnected = "true";

      if (selector.tagName === "SELECT") {
        selector.value = currentScene;

        selector.addEventListener("change", () => {
          changeScene(selector.value);
        });
      }
    });

    const sceneButtons = document.querySelectorAll(
      "[data-scene]"
    );

    sceneButtons.forEach(button => {
      if (button.dataset.learnova3dConnected === "true") {
        return;
      }

      button.dataset.learnova3dConnected = "true";

      button.addEventListener("click", () => {
        changeScene(button.dataset.scene);
      });
    });
  }

  /* ----------------------------------------------------------
     CHANGE SCENE — PUBLIC FUNCTION
  ---------------------------------------------------------- */

  function changeScene(name) {
    if (!SCENES.includes(name)) return;

    if (!isReady) {
      try {
        localStorage.setItem(CONFIG.storageKey, name);
      } catch (error) {}
      return;
    }

    buildScene(name);
  }

  /* ----------------------------------------------------------
     MOUSE MOVEMENT
  ---------------------------------------------------------- */

  function connectMouseMovement() {
    if (isMobile || reducedMotion) return;

    window.addEventListener(
      "pointermove",
      event => {
        pointerX =
          (event.clientX / window.innerWidth - 0.5) * 2;

        pointerY =
          (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------
     VISIBILITY OPTIMISATION
  ---------------------------------------------------------- */

  function connectVisibility() {
    document.addEventListener(
      "visibilitychange",
      () => {
        isVisible = !document.hidden;

        if (isVisible && !reducedMotion) {
          startAnimation();
        }
      }
    );

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        isVisible = entries[0].isIntersecting;

        if (isVisible && !reducedMotion) {
          startAnimation();
        }
      });

      observer.observe(document.documentElement);
    }
  }

  /* ----------------------------------------------------------
     RESIZE
  ---------------------------------------------------------- */

  function resize() {
    if (!renderer || !camera) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        CONFIG.maxPixelRatio
      )
    );
  }

  window.addEventListener("resize", resize, {
    passive: true
  });

  /* ----------------------------------------------------------
     ANIMATION LOOP
  ---------------------------------------------------------- */

  function animate() {
    animationFrame = null;

    if (!isVisible || !renderer || !scene) return;

    animationFrame = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    const delta = Math.min(clock.getDelta(), 0.05);

    // Gentle camera response.
    targetCameraX = pointerX * CONFIG.cameraMovement * 12;
    targetCameraY = -pointerY * CONFIG.cameraMovement * 12;

    camera.position.x +=
      (targetCameraX - camera.position.x) * 0.025;

    camera.position.y +=
      (targetCameraY - camera.position.y) * 0.025;

    camera.lookAt(0, 0, 0);

    // Slowly rotate star field.
    if (starField) {
      starField.rotation.y += delta * 0.006;
      starField.rotation.x += delta * 0.002;
    }

    // Animate scene objects.
    animationObjects.forEach(item => {
      const object = item.object;

      if (!object) return;

      object.rotation.y += delta * item.speed;
      object.rotation.x += delta * item.speed * 0.35;

      object.position.y =
        item.initialY +
        Math.sin(elapsed * item.speed + item.initialY) * 0.035;
    });

    renderer.render(scene, camera);
  }

  function startAnimation() {
    if (animationFrame || reducedMotion || !isVisible) {
      return;
    }

    if (clock) clock.start();

    animate();
  }

  function renderStaticScene() {
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  /* ----------------------------------------------------------
     PUBLIC API
  ---------------------------------------------------------- */

  window.LEARNOVA3D = {
    changeScene,

    getCurrentScene() {
      return currentScene;
    },

    getAvailableScenes() {
      return [...SCENES];
    },

    isReady() {
      return isReady;
    },

    pause() {
      isVisible = false;

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    },

    resume() {
      isVisible = true;

      if (!reducedMotion) {
        startAnimation();
      } else {
        renderStaticScene();
      }
    }
  };

  /* ----------------------------------------------------------
     START WHEN DOCUMENT IS READY
  ---------------------------------------------------------- */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }

})();
