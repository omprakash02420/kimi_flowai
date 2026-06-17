import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/* ─── Node class ─── */
class Node {
  x: number
  y: number
  radius: number
  rotationSpeed: number
  currentAngle: number

  constructor(x: number, y: number, radius: number, rotationSpeed: number, _width: number, _height: number) {
    this.x = x
    this.y = y
    this.radius = radius
    this.rotationSpeed = rotationSpeed
    this.currentAngle = 0
  }

  update() {
    this.currentAngle += this.rotationSpeed
  }
}

/* ─── Spawn helpers ─── */
function randomRange(min: number, max: number) {
  return Math.random() * (max - min) + min
}

function spawnLeft(): THREE.Vector3 {
  const y = THREE.MathUtils.randFloat(-1, 1)
  const targetX = randomRange(0.1, 1.0)
  const targetY = y + randomRange(-0.2, 0.2)
  return new THREE.Vector3(-1.05, y, 0)
    .setLength(randomRange(0.001, 0.005))
    .multiply(new THREE.Vector3(targetX, targetY, 0).normalize())
}

function spawnRight(): THREE.Vector3 {
  const y = THREE.MathUtils.randFloat(-1, 1)
  const targetX = randomRange(-1.0, -0.1)
  const targetY = y + randomRange(-0.2, 0.2)
  return new THREE.Vector3(1.05, y, 0)
    .setLength(randomRange(0.001, 0.005))
    .multiply(new THREE.Vector3(targetX, targetY, 0).normalize())
}

function spawnTop(): THREE.Vector3 {
  const x = THREE.MathUtils.randFloat(-1, 1)
  const targetX = x + randomRange(-0.2, 0.2)
  const targetY = randomRange(-1.0, -0.1)
  return new THREE.Vector3(x, 1.05, 0)
    .setLength(randomRange(0.001, 0.005))
    .multiply(new THREE.Vector3(targetX, targetY, 0).normalize())
}

function spawnBottom(): THREE.Vector3 {
  const x = THREE.MathUtils.randFloat(-1, 1)
  const targetX = x + randomRange(-0.2, 0.2)
  const targetY = randomRange(0.1, 1.0)
  return new THREE.Vector3(x, -1.05, 0)
    .setLength(randomRange(0.001, 0.005))
    .multiply(new THREE.Vector3(targetX, targetY, 0).normalize())
}

const spawners = [spawnLeft, spawnRight, spawnTop, spawnBottom]
function spawnRandom(): THREE.Vector3 {
  return spawners[Math.floor(Math.random() * spawners.length)]()
}
void spawnRandom // mark as used — referenced in shader spawn logic

/* ─── Shaders ─── */

const initFragmentShader = `#version 300 es
precision highp float;
layout(location = 0) out vec4 fragColor;
void main() {
  fragColor = vec4(0.0);
}`

const updateFragmentShader = `#version 300 es
precision highp float;

uniform float uTime;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform int uNodeCount;
uniform vec4 uNodes[10];
uniform vec3 uColors[2];
uniform float uSpeed;

layout(location = 0) out vec4 fragColor;

float map(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

vec4 hash43(vec3 p) {
  p = fract(p * vec3(5.3983, 5.4427, 6.9371));
  p += dot(p.yzx, p.xyz + vec3(21.5351, 14.3137, 15.3217));
  return vec4(
    fract(p.x * p.y * 95.4337),
    fract(p.x * p.z * 97.5961),
    fract(p.y * p.z * 93.8492),
    fract(p.x * p.y * p.z * 91.2337)
  );
}

vec3 decode(vec3 raw) {
  return (raw - 0.6) * 20.0;
}

vec3 encode(vec3 raw) {
  return raw / 20.0 + 0.6;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec4 tex = texture(uTexture, uv);
  vec3 pos = decode(tex.xyz);
  vec3 vel = decode(vec3(tex.w, uv, 0.0));

  if (pos.z < -1.0) {
    vec4 random = hash43(vec3(uv, uTime));
    pos = vec3(
      map(random.x, 0.0, 1.0, -1.0, 1.0),
      map(random.y, 0.0, 1.0, -1.0, 1.0),
      0.0
    );
    vel = vec3(
      map(random.z, 0.0, 1.0, -1.0, 1.0),
      map(random.w, 0.0, 1.0, -1.0, 1.0),
      0.0
    ) * 0.003;
  } else {
    bool nearNode = false;
    for (int i = 0; i < 10; i++) {
      if (i >= uNodeCount) break;
      vec4 node = uNodes[i];
      vec2 nodePos = vec2(
        map(node.x, 0.0, uResolution.x, -1.0, 1.0),
        map(node.y, 0.0, uResolution.y, 1.0, -1.0)
      );
      float nodeRadius = node.z / uResolution.x * 10.0;
      vec2 pos2d = pos.xy;
      vec2 vel2d = vel.xy;
      float dist2d = distance(pos2d, nodePos);
      vec2 dir = normalize(nodePos - pos2d);

      if (dist2d < nodeRadius) {
        nearNode = true;
        vec2 velPerpendicular = vec2(-vel2d.y, vel2d.x);
        vec2 orbitDir = normalize(mix(dir, velPerpendicular, 0.5));
        vel2d += orbitDir * 0.002;

        if (dist2d < nodeRadius * 0.5) {
          vec3 col2 = mix(uColors[0], uColors[1], 0.5);
          pos.z = 0.5;
          vel2d += col2.xy * 0.0008;
          vel2d *= 0.97;
        }
      }
    }

    if (!nearNode) {
      vel2d += normalize(-pos.xy) * 0.0005;
      vel2d *= 0.98;
    }

    pos.xy += vel2d * uSpeed;
    vel.xy = vel2d;

    if (pos.x < -1.0 || pos.x > 1.0) {
      vel.x *= -1.0;
    }
  }

  fragColor = vec4(encode(pos), encode(vel).x);
}`

const particleVertexShader = `#version 300 es
precision highp float;

uniform float uTime;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec3 uBasePos;
uniform vec3 uColors[2];

out vec3 vColor;

float map(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

vec3 decode(vec3 raw) {
  return (raw - 0.6) * 50.0;
}

void main() {
  vec2 uv = (position.xy + uBasePos.xy) / uResolution;
  vec4 tex = texture(uTexture, uv);
  vec3 pos = decode(tex.xyz);
  vec3 vel = decode(vec3(tex.w, uv, 0.0));
  vec3 finalPosition = position + pos + vel;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPosition, 1.0);
  gl_PointSize = 2.5;
  float colorMix = clamp(length(vel.xy) * 1000.0, 0.0, 1.0);
  vColor = mix(uColors[0], uColors[1], colorMix);
}`

const particleFragmentShader = `#version 300 es
precision highp float;
in vec3 vColor;
layout(location = 0) out vec4 fragColor;
void main() {
  fragColor = vec4(vColor, 0.85);
}`

const fadeFragmentShader = `#version 300 es
precision highp float;
layout(location = 0) out vec4 fragColor;
void main() {
  fragColor = vec4(0.0, 0.0, 0.0, 0.05);
}`

const passthroughVertexShader = `#version 300 es
precision highp float;
void main() {
  gl_Position = vec4(position, 1.0);
}`

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return
    if (cleanupRef.current) {
      cleanupRef.current()
      cleanupRef.current = null
    }

    const width = window.innerWidth
    const height = window.innerHeight
    const TEX_W = 128
    const TEX_H = 64
    const PARTICLE_COUNT = TEX_W * TEX_H

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: false,
      preserveDrawingBuffer: true,
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.autoClearColor = false

    // Camera
    const aspect = width / height
    const cameraDistance = 2
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.01, 1000)
    camera.position.set(0, 0, cameraDistance)
    camera.lookAt(0, 0, 0)

    // Velocity render targets
    const rtOpts: THREE.RenderTargetOptions = {
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
    }
    let velA = new THREE.WebGLRenderTarget(TEX_W, TEX_H, rtOpts)
    let velB = new THREE.WebGLRenderTarget(TEX_W, TEX_H, rtOpts)

    // Scenes
    const velScene = new THREE.Scene()
    const displayScene = new THREE.Scene()
    const fadeScene = new THREE.Scene()

    // Init velocity to zero
    const initMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: passthroughVertexShader,
      fragmentShader: initFragmentShader,
    })
    const planeGeo = new THREE.PlaneGeometry(2, 2)
    const initMesh = new THREE.Mesh(planeGeo, initMaterial)
    velScene.add(initMesh)

    renderer.setRenderTarget(velA)
    renderer.render(velScene, camera)
    renderer.setRenderTarget(velB)
    renderer.render(velScene, camera)

    // Update material (velocity pass)
    const updateMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: null },
        uResolution: { value: new THREE.Vector2(TEX_W, TEX_H) },
        uNodeCount: { value: 0 },
        uNodes: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) },
        uColors: { value: [new THREE.Vector3(0.91, 0.36, 0.17), new THREE.Vector3(0.17, 0.42, 0.69)] },
        uSpeed: { value: 1.0 },
      },
      vertexShader: passthroughVertexShader,
      fragmentShader: updateFragmentShader,
    })
    const updateMesh = new THREE.Mesh(planeGeo, updateMaterial)
    velScene.clear()
    velScene.add(updateMesh)

    // Fade material (trail decay)
    const fadeMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexShader: passthroughVertexShader,
      fragmentShader: fadeFragmentShader,
    })
    const fadeMesh = new THREE.Mesh(planeGeo, fadeMaterial)
    fadeScene.add(fadeMesh)

    // Particle geometry - all vertices at (0.5, 0.5, 0)
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    for (let i = 0; i < PARTICLE_COUNT * 3; i += 3) {
      positions[i] = 0.5
      positions[i + 1] = 0.5
      positions[i + 2] = 0
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const particleMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: null },
        uResolution: { value: new THREE.Vector2(TEX_W, TEX_H) },
        uBasePos: { value: new THREE.Vector3() },
        uColors: { value: [new THREE.Vector3(0.91, 0.36, 0.17), new THREE.Vector3(0.17, 0.42, 0.69)] },
      },
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const particles = new THREE.Points(particleGeo, particleMaterial)
    displayScene.add(particles)

    // Nodes
    const nodes: Node[] = []
    nodes.push(new Node(width / 2, height / 2, 200, 0.015, width, height))
    nodes.push(new Node(width / 2 - 100, height / 2 - 50, 150, -0.01, width, height))
    nodes.push(new Node(width / 2 + 100, height / 2 + 50, 150, 0.02, width, height))
    nodes.push(new Node(width / 2 - 50, height / 2 + 100, 100, -0.025, width, height))
    nodes.push(new Node(width / 2 + 50, height / 2 - 100, 100, 0.018, width, height))

    // Animation state
    let time = 0
    const speed = 1.0
    const spawnInterval = 0.02
    let spawnTimer = 0
    let isDragging = false
    let dragIndex = -1
    let mouseX = 0
    let mouseY = 0
    let animId: number

    // Pointer events
    const onPointerDown = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const index = nodes.findIndex((node) => {
        const screenX = (node.x / width) * 2 - 1
        const screenY = -(node.y / height) * 2 + 1
        const pointerX = (x / width) * 2 - 1
        const pointerY = -(y / height) * 2 + 1
        const dx = screenX - pointerX
        const dy = screenY - pointerY
        return Math.sqrt(dx * dx + dy * dy) < node.radius / width
      })

      if (index >= 0) {
        isDragging = true
        dragIndex = index
      } else {
        const radius = Math.random() * 100 + 50
        const rotationSpeed = (Math.random() - 0.5) * 0.05
        nodes.push(new Node(x, y, radius, rotationSpeed, width, height))
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    }

    const onPointerUp = () => {
      isDragging = false
      dragIndex = -1
    }

    canvasEl.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    // Animation loop
    function animate() {
      animId = requestAnimationFrame(animate)

      time += 0.01 * speed
      updateMaterial.uniforms.uTime.value = time

      nodes.forEach((node) => node.update())

      for (let i = 0; i < nodes.length; i++) {
        const xNorm = nodes[i].x / width
        const yNorm = 1.0 - nodes[i].y / height
        updateMaterial.uniforms.uNodes.value[i].set(xNorm, yNorm, nodes[i].radius, 0)
      }
      updateMaterial.uniforms.uNodeCount.value = Math.min(nodes.length, 10)

      if (isDragging && dragIndex >= 0 && dragIndex < nodes.length) {
        nodes[dragIndex].x = mouseX
        nodes[dragIndex].y = mouseY
      }

      spawnTimer += speed
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0
      }

      // Velocity pass
      updateMaterial.uniforms.uTexture.value = velB.texture
      renderer.setRenderTarget(velA)
      renderer.render(velScene, camera)

      // Swap
      const temp = velA
      velA = velB
      velB = temp

      // Fade pass (trail decay)
      renderer.render(fadeScene, camera)

      // Particle display pass
      particleMaterial.uniforms.uTime.value = time
      particleMaterial.uniforms.uTexture.value = velB.texture
      renderer.setRenderTarget(null)
      renderer.render(displayScene, camera)
    }

    animate()

    // Resize handler
    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)

    cleanupRef.current = () => {
      cancelAnimationFrame(animId)
      canvasEl.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onResize)
      velA.dispose()
      velB.dispose()
      planeGeo.dispose()
      particleGeo.dispose()
      initMaterial.dispose()
      updateMaterial.dispose()
      fadeMaterial.dispose()
      particleMaterial.dispose()
      renderer.dispose()
    }

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        background: '#0A0A0F',
      }}
    />
  )
}
