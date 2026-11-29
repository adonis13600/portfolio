// Logo 3D « Le clic » : un curseur qui clique et fait naître des ondes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hote = document.getElementById('logo3d');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { encre:0x141821, bleu:0x2563EB, violet:0x6366F1, orange:0xF2683C };

const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
hote.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0, 9);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const cle = new THREE.DirectionalLight(0xffffff, 1.6); cle.position.set(3, 4, 5); scene.add(cle);
const contre = new THREE.DirectionalLight(C.orange, 1.4); contre.position.set(-4, -2, -3); scene.add(contre);

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({
  color, metalness:.15, roughness:.22, clearcoat:1, clearcoatRoughness:.12, ...o });

const clic = new THREE.Group();
const forme = new THREE.Shape();
[[0,0],[0,-1.7],[0.42,-1.32],[0.72,-1.98],[1.0,-1.86],[0.7,-1.22],[1.2,-1.22]]
  .forEach(([x, y], i) => i ? forme.lineTo(x, y) : forme.moveTo(x, y));
forme.closePath();
const fleche = new THREE.Mesh(
  new THREE.ExtrudeGeometry(forme, { depth:0.3, bevelEnabled:true, bevelThickness:0.08, bevelSize:0.06, bevelSegments:4 }),
  mat(C.encre, { metalness:.3, roughness:.25 }));
fleche.geometry.translate(0, 0, -0.15);
const curseur = new THREE.Group(); curseur.add(fleche); curseur.position.set(0.15, 0.95, 0.2);
clic.add(curseur);
const ondes = [C.bleu, C.violet, C.orange].map((col) => {
  const o = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 16, 80),
    mat(col, { transparent:true, emissive:col, emissiveIntensity:.35 }));
  o.position.set(0.15, 0.95, 0); clic.add(o); return o;
});
clic.position.set(-0.4, -0.3, 0);
const base = new THREE.Euler(-0.15, 0.35, 0);
scene.add(clic);

function anime(t) {
  const cycle = (t * 0.6) % 1;
  const appui = cycle < 0.12 ? Math.sin(cycle / 0.12 * Math.PI) : 0;
  curseur.position.z = 0.2 - appui * 0.25;
  curseur.scale.setScalar(1 - appui * 0.08);
  ondes.forEach((o, i) => {
    const p = (t * 0.6 + i / 3) % 1;
    o.scale.setScalar(0.15 + p * 1.7);
    o.material.opacity = 1 - p;
  });
}

// Le logo suit la souris sur toute la page d'en-tête.
const vise = { x:0, y:0 }, suivi = { x:0, y:0 };
addEventListener('pointermove', (e) => {
  vise.x = (e.clientX / innerWidth - 0.5) * 2;
  vise.y = (e.clientY / innerHeight - 0.5) * 2;
  if (calme) dessine();
});

new ResizeObserver(() => {
  const w = hote.clientWidth, h = hote.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = w < h ? 11 : 8.5;
  camera.updateProjectionMatrix();
  if (calme) dessine();
}).observe(hote);

const horloge = new THREE.Clock();
function dessine() {
  const t = calme ? 1.1 : horloge.getElapsedTime();
  const lissage = calme ? 1 : 0.06;
  suivi.x += (vise.x - suivi.x) * lissage;
  suivi.y += (vise.y - suivi.y) * lissage;
  anime(t);
  clic.rotation.x = base.x + suivi.y * 0.35;
  clic.rotation.y = base.y + suivi.x * 0.55 + (calme ? 0 : Math.sin(t * 0.4) * 0.15);
  renderer.render(scene, camera);
}

// Ne calcule l'animation que quand le logo est visible à l'écran.
if (calme) dessine();
else new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? dessine : null)).observe(hote);
hote.classList.add('pret');
