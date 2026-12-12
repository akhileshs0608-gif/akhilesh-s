// THREE.JS 3D IRON MAN ARC REACTOR & HOLOGRAM SCENE
class IronManHologram {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;

        // Core 3D Objects
        this.holoGroup = new THREE.Group();
        this.coreGroup = new THREE.Group();
        this.rings = [];
        this.particles = null;
        this.particleVelocities = [];
        this.particleOrigPositions = [];

        // Interaction state (Current & Target for smooth lerp interpolation)
        this.rotX = 0;
        this.rotY = 0;
        this.targetRotX = 0;
        this.targetRotY = 0;

        this.scale = 1.0;
        this.targetScale = 1.0;

        this.explodeRatio = 0.0;
        this.targetExplodeRatio = 0.0;

        this.isBlasting = false;
        this.blastProgress = 0;

        this.init();
    }

    init() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        // 1. Scene & Camera
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x02070f, 0.025);

        this.camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
        this.camera.position.set(0, 0, 22);

        // 2. WebGL Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.container.appendChild(this.renderer.domElement);

        // 3. Lighting
        const ambientLight = new THREE.AmbientLight(0x004466, 1.5);
        this.scene.add(ambientLight);

        const coreLight = new THREE.PointLight(0x00f0ff, 4, 50);
        coreLight.position.set(0, 0, 0);
        this.holoGroup.add(coreLight);

        const accentLight = new THREE.PointLight(0xffaa00, 2, 40);
        accentLight.position.set(10, 10, 15);
        this.scene.add(accentLight);

        // 4. Build Arc Reactor Layers
        this.buildArcReactor();
        this.buildParticleField();

        this.scene.add(this.holoGroup);

        // 5. Handle Resize
        window.addEventListener('resize', () => this.onResize());

        // 6. Animation Loop
        this.clock = new THREE.Clock();
        this.animate();
    }

    buildArcReactor() {
        // Holographic Material Palettes
        const cyanWireMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            wireframe: true,
            transparent: true,
            opacity: 0.65
        });

        const cyanGlowMat = new THREE.MeshBasicMaterial({
            color: 0x66faff,
            transparent: true,
            opacity: 0.85
        });

        const amberMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            wireframe: true,
            transparent: true,
            opacity: 0.7
        });

        // Layer 0: Center Repulsor Core (Inner Sphere + Cage)
        const coreGeo = new THREE.SphereGeometry(1.8, 32, 32);
        const innerCore = new THREE.Mesh(coreGeo, cyanGlowMat);
        this.coreGroup.add(innerCore);

        const cageGeo = new THREE.IcosahedronGeometry(2.3, 1);
        const cage = new THREE.Mesh(cageGeo, cyanWireMat);
        this.coreGroup.add(cage);
        this.holoGroup.add(this.coreGroup);

        // Layer 1: 10 Solenoid Copper / Energy Induction Coils (Circle around center)
        const coilGroup = new THREE.Group();
        const coilGeo = new THREE.BoxGeometry(0.7, 1.4, 0.6);
        const numCoils = 10;
        for (let i = 0; i < numCoils; i++) {
            const angle = (i / numCoils) * Math.PI * 2;
            const coil = new THREE.Mesh(coilGeo, amberMat);
            coil.position.set(Math.cos(angle) * 4.2, Math.sin(angle) * 4.2, 0);
            coil.rotation.z = angle + Math.PI / 2;
            coilGroup.add(coil);
        }
        this.rings.push({ group: coilGroup, speed: 0.005, explodeOffset: 3.0 });
        this.holoGroup.add(coilGroup);

        // Layer 2: Inner Notched Tech Ring
        const ring1Geo = new THREE.TorusGeometry(5.2, 0.15, 16, 80);
        const ring1 = new THREE.Mesh(ring1Geo, cyanGlowMat);
        const ring1Group = new THREE.Group();
        ring1Group.add(ring1);
        this.rings.push({ group: ring1Group, speed: -0.012, explodeOffset: 5.5 });
        this.holoGroup.add(ring1Group);

        // Layer 3: Segmented Sci-Fi Blade Rotor
        const rotorGroup = new THREE.Group();
        const bladeGeo = new THREE.ConeGeometry(0.5, 2.0, 4);
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const blade = new THREE.Mesh(bladeGeo, cyanWireMat);
            blade.position.set(Math.cos(angle) * 6.5, Math.sin(angle) * 6.5, 0);
            blade.rotation.z = angle - Math.PI / 2;
            rotorGroup.add(blade);
        }
        this.rings.push({ group: rotorGroup, speed: 0.018, explodeOffset: 8.5 });
        this.holoGroup.add(rotorGroup);

        // Layer 4: Outer Gyro Gimbal Ring A
        const gyro1Geo = new THREE.TorusGeometry(8.2, 0.12, 16, 100);
        const gyro1 = new THREE.Mesh(gyro1Geo, cyanWireMat);
        const gyro1Group = new THREE.Group();
        gyro1Group.add(gyro1);
        gyro1Group.rotation.x = 0.3;
        this.rings.push({ group: gyro1Group, speed: -0.007, explodeOffset: -4.0 });
        this.holoGroup.add(gyro1Group);

        // Layer 5: Outer Gyro Gimbal Ring B
        const gyro2Geo = new THREE.TorusGeometry(9.5, 0.1, 16, 120);
        const gyro2 = new THREE.Mesh(gyro2Geo, amberMat);
        const gyro2Group = new THREE.Group();
        gyro2Group.add(gyro2);
        gyro2Group.rotation.y = 0.4;
        this.rings.push({ group: gyro2Group, speed: 0.009, explodeOffset: -7.5 });
        this.holoGroup.add(gyro2Group);
    }

    buildParticleField() {
        const particleCount = 1200;
        const positions = new Float32Array(particleCount * 3);
        this.particleOrigPositions = [];
        this.particleVelocities = [];

        for (let i = 0; i < particleCount; i++) {
            // Swirling orbital distribution
            const radius = 3.5 + Math.random() * 11;
            const theta = Math.random() * Math.PI * 2;
            const phi = (Math.random() - 0.5) * Math.PI * 0.8;

            const x = radius * Math.cos(theta) * Math.cos(phi);
            const y = radius * Math.sin(theta) * Math.cos(phi);
            const z = radius * Math.sin(phi);

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            this.particleOrigPositions.push(new THREE.Vector3(x, y, z));
            this.particleVelocities.push(new THREE.Vector3(
                (Math.random() - 0.5) * 0.05,
                (Math.random() - 0.5) * 0.05,
                (Math.random() - 0.5) * 0.05
            ));
        }

        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particleMat = new THREE.PointsMaterial({
            color: 0x00f0ff,
            size: 0.25,
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(particleGeo, particleMat);
        this.holoGroup.add(this.particles);
    }

    // Public controller interface called by gesture controller
    setTargetRotation(pitchRad, yawRad) {
        this.targetRotX = pitchRad;
        this.targetRotY = yawRad;
    }

    setTargetZoom(zoomFactor) {
        // Clamp scale between 0.6x and 2.4x
        this.targetScale = Math.max(0.6, Math.min(2.4, zoomFactor));
    }

    setExplodeRatio(ratio) {
        this.targetExplodeRatio = Math.max(0.0, Math.min(1.0, ratio));
    }

    resetOrientation() {
        this.targetRotX = 0;
        this.targetRotY = 0;
        this.targetScale = 1.0;
        this.targetExplodeRatio = 0.0;
    }

    triggerRepulsorBlast() {
        this.isBlasting = true;
        this.blastProgress = 0;

        // Scatter particles outward violently
        const pos = this.particles.geometry.attributes.position.array;
        for (let i = 0; i < this.particleVelocities.length; i++) {
            const dir = this.particleOrigPositions[i].clone().normalize();
            this.particleVelocities[i] = dir.multiplyScalar(0.8 + Math.random() * 1.2);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        // 1. Smoothly interpolate rotation (Damping / Lerp)
        this.rotX += (this.targetRotX - this.rotX) * 0.1;
        this.rotY += (this.targetRotY - this.rotY) * 0.1;
        this.holoGroup.rotation.x = this.rotX;
        this.holoGroup.rotation.y = this.rotY;

        // 2. Smoothly interpolate scale
        this.scale += (this.targetScale - this.scale) * 0.12;
        this.holoGroup.scale.set(this.scale, this.scale, this.scale);

        // 3. Smoothly interpolate exploded CAD view
        this.explodeRatio += (this.targetExplodeRatio - this.explodeRatio) * 0.12;
        this.rings.forEach(ring => {
            ring.group.position.z = ring.explodeOffset * this.explodeRatio;
            ring.group.rotation.z += ring.speed;
        });

        // 4. Core pulsing animation
        const pulse = 1 + Math.sin(time * 6) * 0.06;
        this.coreGroup.scale.set(pulse, pulse, pulse);
        this.coreGroup.rotation.y += 0.015;

        // 5. Particle physics & Repulsor Blast handling
        if (this.particles) {
            const pos = this.particles.geometry.attributes.position.array;

            if (this.isBlasting) {
                this.blastProgress += delta * 1.8;
                for (let i = 0; i < this.particleVelocities.length; i++) {
                    pos[i * 3] += this.particleVelocities[i].x;
                    pos[i * 3 + 1] += this.particleVelocities[i].y;
                    pos[i * 3 + 2] += this.particleVelocities[i].z;
                }

                // Flash core
                this.coreGroup.scale.set(2.4, 2.4, 2.4);

                if (this.blastProgress >= 1.0) {
                    this.isBlasting = false;
                }
            } else {
                // Spring back smoothly to orbital equilibrium
                for (let i = 0; i < this.particleOrigPositions.length; i++) {
                    const orig = this.particleOrigPositions[i];
                    pos[i * 3] += (orig.x - pos[i * 3]) * 0.06;
                    pos[i * 3 + 1] += (orig.y - pos[i * 3 + 1]) * 0.06;
                    pos[i * 3 + 2] += (orig.z - pos[i * 3 + 2]) * 0.06;
                }
            }

            this.particles.rotation.z += 0.002;
            this.particles.geometry.attributes.position.needsUpdate = true;
        }

        // 6. Update HUD UI Telemetry values
        this.updateHUDDiagnostics();

        // 7. Render
        this.renderer.render(this.scene, this.camera);
    }

    updateHUDDiagnostics() {
        const pitchEl = document.getElementById('val-pitch');
        const yawEl = document.getElementById('val-yaw');
        const depthEl = document.getElementById('val-depth');
        const explodeEl = document.getElementById('val-explode');

        if (pitchEl) pitchEl.innerText = `${(this.rotX * (180 / Math.PI)).toFixed(1)}°`;
        if (yawEl) yawEl.innerText = `${(this.rotY * (180 / Math.PI)).toFixed(1)}°`;
        if (depthEl) depthEl.innerText = `${this.scale.toFixed(2)}x`;
        if (explodeEl) explodeEl.innerText = `${Math.round(this.explodeRatio * 100)}%`;
    }

    onResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
}
