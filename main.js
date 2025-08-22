import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let prismGroup;
let prismOutline, prismEdges;
let cubes = [];
let cubeEdges = [];
let spinning = false;

const MAX_SLIDER = 10; // Maximum slider value to allow cubes outside prism
const container = document.getElementById('canvas-container');

init();
animate();

function init() {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(15, 15, 30);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(20, 20, 20);
    scene.add(pointLight);

    createRandomPrism();

    // Slider events
    ['rowSlider','colSlider','layerSlider'].forEach(id => {
        const slider = document.getElementById(id);
        slider.max = MAX_SLIDER;
        slider.addEventListener('input', updateCubesFromSliders);
    });

    document.getElementById('randomBtn').addEventListener('click', createRandomPrism);
    document.getElementById('resetBtn').addEventListener('click', resetCubes);
    document.getElementById('spinBtn').addEventListener('click', () => spinning=true);
    document.getElementById('stopSpinBtn').addEventListener('click', () => spinning=false);

    window.addEventListener('resize', onWindowResize);
}

function createRandomPrism() {
    const width = Math.floor(Math.random() * 5) + 2;
    const height = Math.floor(Math.random() * 5) + 2;
    const length = Math.floor(Math.random() * 5) + 2;

    if(prismGroup) scene.remove(prismGroup);
    prismGroup = new THREE.Group();
    scene.add(prismGroup);

    const geo = new THREE.BoxGeometry(width, height, length);
    prismOutline = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
            color: 0xff6666,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        })
    );
    prismOutline.position.set((width-1)/2,(height-1)/2,(length-1)/2);
    prismGroup.add(prismOutline);

    prismEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0x990000 })
    );
    prismEdges.position.copy(prismOutline.position);
    prismGroup.add(prismEdges);

    prismOutline.userData = { width, height, length };

    resetCubes();
    updateCubesFromSliders();
}

function updateCubesFromSliders() {
    const rows = parseInt(document.getElementById('rowSlider').value);
    const cols = parseInt(document.getElementById('colSlider').value);
    const layers = parseInt(document.getElementById('layerSlider').value);

    document.getElementById('rowValue').textContent = rows;
    document.getElementById('colValue').textContent = cols;
    document.getElementById('layerValue').textContent = layers;

    resetCubes();

    // Create cubes based on slider values, can extend beyond prism
    for (let x=0; x<rows; x++) {
        for (let z=0; z<cols; z++) {
            for (let y=0; y<layers; y++) {
                addCube(x, z, y);
            }
        }
    }

    updateInfo();
}

function addCube(x, z, y) {
    const cubeGeo = new THREE.BoxGeometry(1,1,1);
    const cubeMat = new THREE.MeshStandardMaterial({
        color: 0x990000,
        roughness:0.5,
        metalness:0
    });
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    cube.position.set(x, y, z);
    prismGroup.add(cube);
    cubes.push(cube);

    // Cube edges
    const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(cubeGeo),
        new THREE.LineBasicMaterial({ color: 0xff0000 })
    );
    edge.position.copy(cube.position);
    prismGroup.add(edge);
    cubeEdges.push(edge);
}

function resetCubes() {
    cubes.forEach(c => prismGroup.remove(c));
    cubeEdges.forEach(e => prismGroup.remove(e));
    cubes = [];
    cubeEdges = [];
}

function updateInfo() {
    const bottomLayer = cubes.filter(c => c.position.y===0).length;
    const total = cubes.length;
    document.getElementById('info').innerHTML = `
        Cubes on bottom layer: ${bottomLayer} <br>
        Total cubes: ${total}
    `;
}

function animate() {
    requestAnimationFrame(animate);
    if(spinning && prismGroup) prismGroup.rotation.y += 0.02;
    controls.update();
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
