// Three.js Interactive Particle Background
class HeroScene {
  constructor() {
    this.canvas = document.getElementById("three-canvas");
    if (!this.canvas || typeof THREE === "undefined") return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
    });

    this.group = new THREE.Group();
    this.particles = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    this.init();
  }

  init() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Responsive particle count
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 400 : 1200;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colorAccent = new THREE.Color(0x00e5ff); // Accent Teal
    const colorWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 10;
      positions[i + 1] = (Math.random() - 0.5) * 10;
      positions[i + 2] = (Math.random() - 0.5) * 10;

      const mixedColor = Math.random() > 0.5 ? colorAccent : colorWhite;
      colors[i] = mixedColor.r;
      colors[i + 1] = mixedColor.g;
      colors[i + 2] = mixedColor.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.035 : 0.045,
      map: this.createParticleTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });

    this.particles = new THREE.Points(geometry, material);
    this.group.add(this.particles);
    this.scene.add(this.group);

    this.camera.position.z = 3;

    window.addEventListener("resize", () => this.onWindowResize());

    if (this.reducedMotion) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // Mouse parallax lives on the wrapper group so it never fights the
    // steady self-rotation of the particle cloud.
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));

    this.animate();
  }

  createParticleTexture() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.45, "rgba(255,255,255,0.7)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    return new THREE.CanvasTexture(canvas);
  }

  onMouseMove(e) {    this.mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    this.mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.targetX += (this.mouseX - this.targetX) * 0.05;
    this.targetY += (this.mouseY - this.targetY) * 0.05;

    this.group.rotation.y += (this.targetX - this.group.rotation.y) * 0.05;
    this.group.rotation.x += (-this.targetY - this.group.rotation.x) * 0.05;

    if (this.particles) {
      this.particles.rotation.y += 0.0006;
      this.particles.rotation.x += 0.0003;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
