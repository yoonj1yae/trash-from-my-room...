import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- 1. 기본 설정 ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff); 
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.autoClear = false;

const hudScene = new THREE.Scene();
const hudCamera = new THREE.OrthographicCamera(
    -window.innerWidth / 2, window.innerWidth / 2,
    window.innerHeight / 2, -window.innerHeight / 2,
    1, 1000
);
hudCamera.position.z = 10;

document.body.appendChild(renderer.domElement);

// --- 2. 조명 및 컨트롤 ---
const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 3.5);
scene.add(hemisphereLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 4.0);
directionalLight.position.set(10, 10, 7.5);
scene.add(directionalLight);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.zoomSpeed = 8.0;

// --- 3. 이미지 효과 코드 ---
const textureLoader = new THREE.TextureLoader();
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Boom 효과 관련 변수
const activeImages = [];
let isExploding = false;
const boomImageUrls = [
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_1.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_2.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_3.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_4.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_5.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_6.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_7.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_8.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_9.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_10.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_11.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_12.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_13.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_14.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_15.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_16.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_17.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_19.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_20.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_21.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_22.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_23.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_24.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_25.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_26.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_27.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_28.png', 'https://raw.githubusercontent.com/yoonj1yae/images/main/image_29.png',
    'https://raw.githubusercontent.com/yoonj1yae/images/main/image_30.png'
];
const preloadedBoomTextures = boomImageUrls.map(url => {
    const texture = textureLoader.load(url);
    texture.anisotropy = 16; 
    return texture;
});

// Week 효과 관련 변수 및 데이터
let activeWeekImages = [];
let currentVisibleWeek = null;
const weekImages = {
    week1: {
        initial: Array(7).fill('https://raw.githubusercontent.com/yoonj1yae/trash/main/trash.png'),
        reveal: [
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_1.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_2.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_3.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_4.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_5.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_6.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_7.png',
        ]
    },
    week2: {
        initial: Array(7).fill('https://raw.githubusercontent.com/yoonj1yae/trash/main/trash.png'),
        reveal: [
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_8.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_9.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_10.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_11.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_12.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_13.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_14.png',
        ]
    },
    week3: {
        initial: Array(7).fill('https://raw.githubusercontent.com/yoonj1yae/trash/main/trash.png'),
        reveal: [
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_15.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_16.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_17.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_18.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_19.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_20.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_21.png',
        ]
    },
    week4: {
        initial: Array(7).fill('https://raw.githubusercontent.com/yoonj1yae/trash/main/trash.png'),
        reveal: [
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_22.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_23.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_24.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_25.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_26.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_27.png',
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_28.png',
        ]
    },
    week5: {
        initial: Array(2).fill('https://raw.githubusercontent.com/yoonj1yae/trash/main/trash.png'),
        reveal: [
            'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_29.png', 'https://raw.githubusercontent.com/yoonj1yae/images_black-and-white/main/image_30.png',
        ]
    },
};

const preloadedWeekTextures = {};
for (const weekId in weekImages) {
    if (weekImages[weekId].reveal && weekImages[weekId].reveal.length > 0) {
        preloadedWeekTextures[weekId] = weekImages[weekId].reveal.map(url => {
            const texture = textureLoader.load(url);
            texture.anisotropy = 16;
            return texture;
        });
    }
}

// Boom 이미지 생성 함수
function createImageParticle() {
    if (preloadedBoomTextures.length === 0) return;
    const texture = preloadedBoomTextures[Math.floor(Math.random() * preloadedBoomTextures.length)];
    const aspectRatio = texture.image ? texture.image.width / texture.image.height : 1;
    const geometry = new THREE.PlaneGeometry(0.8 * aspectRatio, 0.8);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, opacity: 0.7 });
    const imageMesh = new THREE.Mesh(geometry, material);
    imageMesh.position.copy(modelCenter);
    scene.add(imageMesh);
    imageMesh.userData = {
        velocity: new THREE.Vector3((Math.random() - 0.5) * 0.2, Math.random() * 0.2 + 0.1, (Math.random() - 0.5) * 0.1),
        rotationSpeed: new THREE.Vector3((Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.05),
        life: 0,
        maxLife: 120 + Math.random() * 60
    };
    activeImages.push(imageMesh);
}

// Week 이미지를 숨기는 함수
function hideWeekImages() {
    activeWeekImages.forEach(img => hudScene.remove(img));
    activeWeekImages = [];
    currentVisibleWeek = null;
}

// Week 이미지 생성 함수
function createWeekImages(weekId) {
    hideWeekImages();
    currentVisibleWeek = weekId;

    const imageUrls = weekImages[weekId]?.initial;
    if (!imageUrls || imageUrls.length === 0) return;

    imageUrls.forEach((url, index) => {
        const texture = textureLoader.load(url);
        texture.anisotropy = 16;
        const geometry = new THREE.PlaneGeometry(100, 100);
        const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, opacity: 1 });
        material.color.setScalar(0.7);

        const imageMesh = new THREE.Mesh(geometry, material);

        const margin = 100;
        imageMesh.position.set(
            (Math.random() * (window.innerWidth - margin * 2)) - (window.innerWidth / 2 - margin),
            (Math.random() * (window.innerHeight - margin * 2)) - (window.innerHeight / 2 - margin),
            1
        );

        imageMesh.userData = {
            initialY: imageMesh.position.y,
            randomOffset: Math.random() * Math.PI * 2,
            isRevealed: false,
            revealIndex: index,
            targetScale: 1.0, // ✨ 목표 크기 변수 추가
        };

        hudScene.add(imageMesh);
        activeWeekImages.push(imageMesh);
    });
}

// 클릭 이벤트 처리 함수
function onImageClick(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, hudCamera);
    const intersects = raycaster.intersectObjects(activeWeekImages);

    if (intersects.length > 0) {
        const clickedImage = intersects[0].object;

        if (!clickedImage.userData.isRevealed && currentVisibleWeek) {
            const revealIndex = clickedImage.userData.revealIndex;
            const newTexture = preloadedWeekTextures[currentVisibleWeek]?.[revealIndex];
            
            if (newTexture) {
                clickedImage.material.map = newTexture;
                clickedImage.material.needsUpdate = true;
                clickedImage.userData.isRevealed = true;
                clickedImage.userData.targetScale = 1.8; // ✨ scale을 바로 바꾸는 대신 목표 크기 설정
            }
        }
    }
}

// --- 4. GLB 모델 불러오기 ---
let model;
let modelCenter = new THREE.Vector3();
let isModelLoaded = false;
const loader = new GLTFLoader();
const modelURL = 'https://raw.githubusercontent.com/yoonj1yae/my-3d-model/main/3dmodel.glb'; 
loader.load(modelURL, (gltf) => {
    model = gltf.scene;
    scene.add(model);
    model.rotation.y = Math.PI / -1.4; 
    model.rotation.x = Math.PI / 5;
    model.position.x = 0.5;
    
    const box = new THREE.Box3().setFromObject(model);
    modelCenter.copy(box.getCenter(new THREE.Vector3()));
    
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= 1.6;

    const cameraTarget = new THREE.Vector3(0, modelCenter.y, modelCenter.z);
    camera.position.set(cameraTarget.x, cameraTarget.y, cameraTarget.z + cameraZ);
    controls.target.copy(cameraTarget);
    controls.update();

    isModelLoaded = true;
    document.getElementById('boom')?.classList.remove('disabled');
}, undefined, (error) => {
    console.error('모델 로드 실패:', error);
});

// --- 5. 애니메이션 루프 ---
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    const elapsedTime = clock.getElapsedTime();

    // ✨ --- 마우스 오버 감지 로직 ---
    raycaster.setFromCamera(mouse, hudCamera);
    const intersects = raycaster.intersectObjects(activeWeekImages);

    // 모든 이미지의 목표 크기를 기본값(1.0)으로 설정 (isRevealed가 아닐 경우)
    activeWeekImages.forEach(image => {
        if (!image.userData.isRevealed) {
            image.userData.targetScale = 1.0;
        }
    });

    // 만약 호버된 이미지가 있다면, 그것의 목표 크기만 1.2로 변경
    if (intersects.length > 0) {
        const hoveredImage = intersects[0].object;
        if (!hoveredImage.userData.isRevealed) {
            hoveredImage.userData.targetScale = 1.2;
        }
    }

    // --- Week 이미지 애니메이션 ---
    activeWeekImages.forEach(image => {
        // 1. 플로팅 효과
        const { initialY, randomOffset } = image.userData;
        image.position.y = initialY + Math.sin(elapsedTime + randomOffset) * 20;

        // 2. ✨ 부드러운 크기 조절 효과
        const target = image.userData.targetScale;
        // lerp(목표 벡터, 속도) - 속도 값이 작을수록 부드러움
        image.scale.lerp(new THREE.Vector3(target, target, target), 0.1); 
    });

    // 모델 회전
    if (model) {
        model.rotation.y += 0.002;
    }

    // Boom 효과
    if (isExploding) {
        if (Math.random() > 0.5) createImageParticle();
        if (Math.random() > 0.8) createImageParticle();
    }
    for (let i = activeImages.length - 1; i >= 0; i--) {
        const imageMesh = activeImages[i];
        imageMesh.userData.life++;
        imageMesh.userData.velocity.y -= 0.005;
        imageMesh.position.add(imageMesh.userData.velocity);
        imageMesh.rotation.x += imageMesh.userData.rotationSpeed.x;
        imageMesh.rotation.y += imageMesh.userData.rotationSpeed.y;
        imageMesh.rotation.z += imageMesh.userData.rotationSpeed.z;
        imageMesh.material.opacity = 1 - (imageMesh.userData.life / imageMesh.userData.maxLife);
        if (imageMesh.userData.life >= imageMesh.userData.maxLife) {
            scene.remove(imageMesh);
            imageMesh.geometry.dispose();
            imageMesh.material.dispose();
            activeImages.splice(i, 1);
        }
    }

    renderer.clear();
    renderer.render(scene, camera);
    renderer.clearDepth();
    renderer.render(hudScene, hudCamera);
}
animate();

// --- 6. 창 크기 조절 대응 ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    
    hudCamera.left = -window.innerWidth / 2;
    hudCamera.right = window.innerWidth / 2;
    hudCamera.top = window.innerHeight / 2;
    hudCamera.bottom = -window.innerHeight / 2;
    hudCamera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 7. UI 제어 스크립트 ---
document.addEventListener('DOMContentLoaded', () => {
    const boomButton = document.getElementById('boom');
    const weekLabels = document.querySelectorAll('.week-label');

    weekLabels.forEach(label => {
        label.addEventListener('click', () => {
            const weekId = label.id;
            if (currentVisibleWeek === weekId) {
                hideWeekImages();
            } else {
                createWeekImages(weekId);
            }
        });
    });

    boomButton.addEventListener('click', () => {
        if (isModelLoaded) {
            isExploding = !isExploding;
        }
    });

    window.addEventListener('click', onImageClick);
    
    window.addEventListener('mousemove', (event) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
    });
});
