// Progressive three.js ambient layer for the Word Counting Tool.
// The counting app never depends on this file: a blocked CDN, missing WebGL,
// reduced-motion preference or any runtime error leaves the app fully usable.
// Reference: three.js r186 pinned ES module, guarded dynamic import.

const canvas = document.querySelector("#ambient-canvas");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

async function startAmbient() {
  if (!canvas || reduceMotion.matches) return;

  let THREE;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js");
  } catch (error) {
    canvas.remove();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
  } catch (error) {
    canvas.remove();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 30;

  // One draw call, 90 points: a slow drifting field, never a visual focus.
  const COUNT = 90;
  const positions = new Float32Array(COUNT * 3);
  const originX = new Float32Array(COUNT);
  const originY = new Float32Array(COUNT);
  const phases = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    originX[i] = (Math.random() - 0.5) * 48;
    originY[i] = (Math.random() - 0.5) * 30;
    phases[i] = Math.random() * Math.PI * 2;
    positions[i * 3] = originX[i];
    positions[i * 3 + 1] = originY[i];
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0x0E7490,
    size: 0.22,
    transparent: true,
    opacity: 0.26,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  const themeColor = () => document.documentElement.dataset.theme === "dark" ? 0x5BC0D4 : 0x0E7490;
  material.color.setHex(themeColor());

  const onTheme = () => material.color.setHex(themeColor());
  document.addEventListener("wordcount:theme", onTheme);

  let pulse = 0;
  const onInput = () => { pulse = 1; };
  document.addEventListener("wordcount:input", onInput);

  const timer = new THREE.Timer();
  timer.connect(document); // Freezes delta while the tab is hidden.

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  window.addEventListener("resize", onResize);

  function animate() {
    timer.update();
    const elapsed = timer.getElapsed();
    const delta = Math.min(timer.getDelta(), 0.05);
    pulse = Math.max(0, pulse - delta * 1.6);

    for (let i = 0; i < COUNT; i++) {
      const index = i * 3;
      positions[index] = originX[i] + Math.sin(elapsed * 0.18 + phases[i]) * 0.6;
      positions[index + 1] = originY[i] + Math.cos(elapsed * 0.13 + phases[i]) * 0.45;
    }
    geometry.attributes.position.needsUpdate = true;
    material.opacity = 0.26 + pulse * 0.1;
    material.size = 0.22 + pulse * 0.06;
    renderer.render(scene, camera);
  }

  const onVisibility = () => {
    renderer.setAnimationLoop(document.hidden ? null : animate);
  };
  document.addEventListener("visibilitychange", onVisibility);
  renderer.setAnimationLoop(animate);

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    renderer.setAnimationLoop(null);
    document.removeEventListener("wordcount:theme", onTheme);
    document.removeEventListener("wordcount:input", onInput);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    timer.dispose();
    geometry.dispose();
    material.dispose();
    points.dispose();
    renderer.dispose();
    canvas.remove();
  };

  window.addEventListener("pagehide", stop, { once: true });
  const onMotionChange = (event) => {
    if (event.matches) stop();
  };
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionChange);
}

startAmbient();
