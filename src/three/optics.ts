import * as THREE from 'three'

// A single beveled disc, repeated along a continuous trefoil. Work in
// display space for the stylised photographic reflection bands.
const vertexShader = `
  varying vec3 N, P;
  varying float t;
  attribute float phase;
  void main(){
    vec4 q = modelViewMatrix * instanceMatrix * vec4(position,1.);
    N = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    P = q.xyz;
    t = phase;
    gl_Position = projectionMatrix * q;
  }
`
const fragmentShader = `
  varying vec3 N,P;
  varying float t;
  uniform float tick;
  uniform float dark;
  float band(float x, float w){ return exp(-abs(x/w)); }
  void main(){
    vec3 n = normalize(N), v = normalize(-P), r = reflect(-v,n);
    float depth = smoothstep(-14.1,-9.2,P.z);
    float fresnel = pow(1.-abs(dot(v,n)),2.);
    float f = r.y+.23*r.x+.16*sin(r.x*4.+P.z*.7+tick*.37);
    float a = sin(2.*t+tick*.8)+.6*n.z;
    float l = smoothstep(-.97,.9,n.y-.2*n.x+.24*a);
    vec3 c = mix(vec3(.008,.024,.108),vec3(.04,.27,.99),l);
    c += vec3(.02,.25,.56)*band(f-.32,.35);
    c = mix(c,vec3(.014,.03,.14),.66*band(f+.31,.08));
    c = mix(c,vec3(.28,.93,1.),.7*band(r.x+.52+.17*r.z,.15));
    c = mix(c,vec3(.62,.72,1.),.8*band(a+.22,.25));
    c += vec3(.68,.85,1.)*(band(f-.76,.16)+.56*band(f+.69,.055));
    c += vec3(.94,1.,1.)*band(f-.57,.027);
    c += vec3(.87,.97,1.)*band(r.x-.54-.25*r.z,.047);
    c = mix(c,vec3(.99,.66,.35),.8*band(r.x+.86,.035)*smoothstep(-.5,.65,a));
    c = mix(c,vec3(.73,.88,1.),fresnel*.76);
    c *= mix(.26,1.09,depth);
    c += dark*.1*vec3(.18,.31,.72);
    gl_FragColor=vec4(c,1.);
  }
`

export function createOptics(canvas: HTMLCanvasElement, onLost: () => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 25)
  camera.position.z = 12
  const scene = new THREE.Scene()
  const count = 164
  const tau = Math.PI * 2
  const geometry = new THREE.LatheGeometry([
    [0, -.043], [.73, -.043], [.79, -.041], [.809, -.032], [.819, -.013],
    [.819, .013], [.809, .032], [.79, .041], [.73, .043], [0, .043],
  ].map(([x,y]) => new THREE.Vector2(x,y)), 64)
  geometry.setAttribute('phase', new THREE.InstancedBufferAttribute(
    Float32Array.from({ length: count }, (_, i) => tau * i / count), 1,
  ))
  const uniforms = { tick: { value: 0 }, dark: { value: 0 } }
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
  const loop = new THREE.InstancedMesh(geometry, material, count)
  loop.frustumCulled = false
  scene.add(loop)
  const point = (t: number) => new THREE.Vector3(
    Math.sin(t) + 2 * Math.sin(2*t),
    Math.cos(t) - 2 * Math.cos(2*t) + .36,
    -1.23 * Math.sin(3*t),
  )
  const up = new THREE.Vector3(0,1,0)
  const frames = Array.from({ length: count }, (_, i) => {
    const t = i*tau/count
    const rotation = new THREE.Quaternion().setFromUnitVectors(up, point(t+.001).sub(point(t-.001)).normalize())
    return { center: point(t), rotation, t }
  })
  const model = new THREE.Object3D()
  let time = 0
  function draw(dt: number, yaw: number, pitch: number) {
    time += dt
    uniforms.tick.value = time
    uniforms.dark.value = document.documentElement.dataset.theme === 'dark' ? 1 : 0
    for (const [i, f] of frames.entries()) {
      const radius = .99 + .16 * Math.cos(4*f.t - time*1.12) + .11 * Math.sin(f.t*3 + time*.55)
      model.position.copy(f.center)
      model.quaternion.copy(f.rotation)
      model.scale.setScalar(radius)
      model.updateMatrix()
      loop.setMatrixAt(i, model.matrix)
    }
    loop.instanceMatrix.needsUpdate = true
    loop.rotation.set(.24 + Math.sin(time*.52)*.21 + pitch, -.25 + Math.sin(time*.36)*.36 + yaw, .47 - .14*time)
    renderer.render(scene, camera)
  }
  function resize() {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1)
    const half = 4.32 / Math.min(aspect, 1)
    camera.left = -half*aspect
    camera.right = half*aspect
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  }
  canvas.addEventListener('webglcontextlost', onLost)
  return { draw, resize, dispose() {
    canvas.removeEventListener('webglcontextlost', onLost)
    geometry.dispose()
    material.dispose()
    loop.dispose()
    renderer.dispose()
  } }
}
