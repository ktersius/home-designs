// three.js scene, cameras and preset views.
import {
  Scene, WebGLRenderer, AmbientLight, DirectionalLight, Group, Vector3, OrthographicCamera, PerspectiveCamera,
  BufferGeometry, Float32BufferAttribute, Color, Mesh, MeshLambertMaterial, LineSegments, EdgesGeometry, LineBasicMaterial,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { $ } from './state.js'

// Tests run the page in Node and inject a stub renderer here instead of WebGL.
export const renderer = globalThis.patioTestRenderer ?? new WebGLRenderer({ antialias: true })
const scene = new Scene()
const meshes = new Group()

export const view = {
  camera: undefined,
  controls: undefined,
  projection: 'Orthographic',
  fov: 38,
  preset: 'Isometric', // the named view the camera is in, or '' after the user moves it
}

let afterRender = () => {}
// Called after every render, used to draw the measurement overlay.
export const onRender = fn => { afterRender = fn }

export function initViewer() {
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setClearColor(0xf2f5f4)
  $('stage').append(renderer.domElement)
  scene.add(new AmbientLight(0xffffff, 1.6))
  const sun = new DirectionalLight(0xfff6e8, 2.1)
  sun.position.set(-3, -5, 8)
  scene.add(sun)
  scene.add(meshes)
}

export function render() {
  renderer.render(scene, view.camera)
  afterRender()
}

// Replaces the model meshes with `solids` from geometry.buildModel().
export function showSolids(solids) {
  for (const child of meshes.children) child.geometry.dispose(), child.material.dispose()
  meshes.clear()
  for (const solid of solids) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(solid.polygons.flatMap(polygon => polygon.vertices.flat()), 3))
    geometry.computeVertexNormals()
    const color = new Color(...solid.color.slice(0, 3)).convertSRGBToLinear()
    meshes.add(
      new Mesh(geometry, new MeshLambertMaterial({ color })),
      new LineSegments(new EdgesGeometry(geometry, 15), new LineBasicMaterial({ color: 0x233134, transparent: true, opacity: 0.52 })),
    )
  }
}

// Stage size in px and the model span (mm) that fits it.
export function viewport() {
  const w = Math.max(1, $('stage').clientWidth), h = Math.max(1, $('stage').clientHeight)
  return { w, h, span: Math.max(8500 * h / w, 6500) }
}

const halfFovTan = () => Math.tan(view.fov * Math.PI / 360)

export function resize() {
  const { w, h, span } = viewport()
  const camera = view.camera
  renderer.setSize(w, h)
  if (camera.isPerspectiveCamera) camera.aspect = w / h
  else Object.assign(camera, { left: -span * w / h / 2, right: span * w / h / 2, top: span / 2, bottom: -span / 2 })
  camera.updateProjectionMatrix()
  render()
}

// Switches between 'Orthographic' and 'Perspective', keeping the target, direction and visible size.
export function setProjection(name) {
  const { camera, controls } = view
  const target = controls ? controls.target.clone() : new Vector3()
  const direction = camera ? camera.position.clone().sub(target).normalize() : new Vector3(0, -1, 1).normalize()
  const visible = camera
    ? camera.isPerspectiveCamera ? 2 * camera.position.distanceTo(target) * Math.tan(camera.fov * Math.PI / 360) : (camera.top - camera.bottom) / camera.zoom
    : viewport().span
  if (controls) controls.dispose()
  view.projection = name
  const ortho = name === 'Orthographic'
  const next = ortho ? new OrthographicCamera(-1, 1, 1, -1, 1, 150000) : new PerspectiveCamera(view.fov, 1, 2, 150000)
  next.up.set(0, 0, 1)
  next.position.copy(target).addScaledVector(direction, ortho ? 18000 : visible / (2 * halfFovTan()))
  if (ortho) next.zoom = viewport().span / visible
  const orbit = new OrbitControls(next, renderer.domElement)
  orbit.target.copy(target)
  Object.assign(orbit, { minDistance: 120, maxDistance: 85000, minZoom: 0.15, maxZoom: 90 })
  orbit.addEventListener('change', render)
  orbit.addEventListener('start', () => markView(''))
  view.camera = next
  view.controls = orbit
  orbit.update()
  if (view.preset) setView(view.preset)
  for (const button of $('modes').children) button.setAttribute('aria-pressed', String(button.textContent === view.projection))
  $('lens').hidden = ortho
  resize()
}

// Camera direction for each named view (towards the camera from the target).
const DIRECTIONS = {
  House: [0, 1, 0.6], Overview: [0.42, -1, 0.85], Isometric: [1, -1, 1], Plan: [0, -1e-6, 1], Front: [0, -1, 0],
  Right: [1, 0, 0], Left: [-1, 0, 0], Footpath: [0, -1, 0.17], Corner: [0.9, -1, 0.58], Detail: [0.84, -1, 0.57], Step: [0, -1e-6, 1],
}

export function markView(name) {
  view.preset = name
  for (const button of $('buttons').children) button.setAttribute('aria-pressed', String(name === button.dataset.camera))
}

let clearLabelCache = () => {}
export const onViewChange = fn => { clearLabelCache = fn }

// Moves the camera to a named view, then zooms to fit the model (except the close-up stair views).
export function setView(name) {
  clearLabelCache()
  markView(name)
  const { camera, controls } = view
  const { span, w, h } = viewport()
  const zoom = name === 'Detail' ? 2.65
    : name === 'Step' ? 3.1
    : ['Front', 'Footpath'].includes(name) ? Math.min(span / 2100, w * span / h / 7100)
    : ['Left', 'Right'].includes(name) ? Math.min(span / 2100, w * span / h / 5600)
    : 1
  const closeUp = name === 'Detail' || name === 'Step'
  if (closeUp) controls.target.set(2460, -852, -110)
  else controls.target.set(0, -355, -65)
  camera.position.copy(controls.target).addScaledVector(new Vector3(...DIRECTIONS[name]).normalize(), camera.isPerspectiveCamera ? span / (2 * halfFovTan() * zoom) : 18000)
  if (camera.isOrthographicCamera) camera.zoom = zoom
  controls.update()
  resize()
  if (closeUp) return
  // Fit: find the largest extent of the model meshes in camera space.
  camera.updateMatrixWorld()
  const direction = camera.position.clone().sub(controls.target).normalize()
  const toCamera = camera.quaternion.clone().invert()
  const v = new Vector3()
  let extent = 0
  for (const child of meshes.children) if (child.isMesh) {
    const position = child.geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).sub(controls.target).applyQuaternion(toCamera)
      const size = Math.max(Math.abs(v.x) * h / w, Math.abs(v.y)) * 1.1
      extent = Math.max(extent, camera.isPerspectiveCamera ? v.z + size / halfFovTan() : size)
    }
  }
  if (!extent) extent = span / 2
  if (camera.isPerspectiveCamera) camera.position.copy(controls.target).addScaledVector(direction, extent)
  else camera.zoom = extent > 0 ? span / (2 * extent) : 1
  controls.update()
  resize()
}

export function initViewButtons() {
  for (const name of ['Isometric', 'Plan', 'Front', 'House', 'Detail']) {
    const button = document.createElement('button')
    button.dataset.camera = name
    button.textContent = { Plan: 'Top', Detail: 'Stairs' }[name] || name
    button.onclick = () => {
      if (['Plan', 'Isometric'].includes(name) && view.projection !== 'Orthographic') setProjection('Orthographic')
      setView(name)
    }
    $('buttons').append(button)
  }
  for (const name of ['Orthographic', 'Perspective']) {
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => { if (name !== view.projection) setProjection(name) }
    $('modes').append(button)
  }
  $('fov').onchange = event => {
    view.fov = Number(event.target.value)
    setProjection(view.projection)
  }
}
