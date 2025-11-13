import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const Virtual3DRoom = () => {
  const mountRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cameraRef = useRef({ x: 0, y: 2, z: 8 });

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 20, 100);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2, 8);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(10, 20, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    const pointLight = new THREE.PointLight(0xffa500, 0.8, 20);
    pointLight.position.set(0, 5, 0);
    pointLight.castShadow = true;
    scene.add(pointLight);

    // Floor
    const floorGeometry = new THREE.PlaneGeometry(30, 30);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x2d5016,
      roughness: 0.8,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Walls
    const wallGeometry = new THREE.PlaneGeometry(30, 12);
    const wallMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xf5deb3,
      roughness: 0.9
    });
    
    const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
    backWall.position.set(0, 6, -15);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(wallGeometry, wallMaterial);
    leftWall.position.set(-15, 6, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeometry, wallMaterial);
    rightWall.position.set(15, 6, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Ceiling
    const ceiling = new THREE.Mesh(floorGeometry, new THREE.MeshStandardMaterial({ 
      color: 0xffffff,
      roughness: 0.7
    }));
    ceiling.position.y = 12;
    ceiling.rotation.x = Math.PI / 2;
    scene.add(ceiling);

    // Central table
    const tableTopGeometry = new THREE.BoxGeometry(4, 0.2, 2);
    const tableMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x8b4513,
      roughness: 0.4,
      metalness: 0.2
    });
    const tableTop = new THREE.Mesh(tableTopGeometry, tableMaterial);
    tableTop.position.set(0, 1.5, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    scene.add(tableTop);

    // Table legs
    const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1.5, 16);
    const legPositions = [
      [-1.8, 0.75, -0.8],
      [1.8, 0.75, -0.8],
      [-1.8, 0.75, 0.8],
      [1.8, 0.75, 0.8]
    ];
    
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeometry, tableMaterial);
      leg.position.set(...pos);
      leg.castShadow = true;
      scene.add(leg);
    });

    // Decorative sphere on table
    const sphereGeometry = new THREE.SphereGeometry(0.4, 32, 32);
    const sphereMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xff6347,
      roughness: 0.2,
      metalness: 0.8
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.position.set(0, 2, 0);
    sphere.castShadow = true;
    scene.add(sphere);

    // Bookshelf
    const shelfMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x654321,
      roughness: 0.7
    });
    
    const shelfBackGeometry = new THREE.BoxGeometry(3, 5, 0.2);
    const shelfBack = new THREE.Mesh(shelfBackGeometry, shelfMaterial);
    shelfBack.position.set(-8, 2.5, -14.8);
    shelfBack.castShadow = true;
    scene.add(shelfBack);

    // Shelf boards
    for (let i = 0; i < 5; i++) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.1, 1),
        shelfMaterial
      );
      board.position.set(-8, 0.5 + i * 1.2, -14.5);
      board.castShadow = true;
      scene.add(board);
    }

    // Books on shelves
    const bookColors = [0xff0000, 0x0000ff, 0x00ff00, 0xffff00, 0xff00ff, 0x00ffff];
    for (let shelf = 0; shelf < 4; shelf++) {
      for (let book = 0; book < 6; book++) {
        const bookGeometry = new THREE.BoxGeometry(0.15, 0.7, 0.5);
        const bookMaterial = new THREE.MeshStandardMaterial({ 
          color: bookColors[book % bookColors.length],
          roughness: 0.8
        });
        const bookMesh = new THREE.Mesh(bookGeometry, bookMaterial);
        bookMesh.position.set(
          -9.2 + book * 0.45,
          1 + shelf * 1.2,
          -14.2
        );
        bookMesh.castShadow = true;
        scene.add(bookMesh);
      }
    }

    // Window
    const windowFrameGeometry = new THREE.BoxGeometry(3, 3, 0.2);
    const windowFrameMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x4a3c2a,
      roughness: 0.6
    });
    const windowFrame = new THREE.Mesh(windowFrameGeometry, windowFrameMaterial);
    windowFrame.position.set(8, 6, -14.9);
    scene.add(windowFrame);

    const windowGlassGeometry = new THREE.PlaneGeometry(2.5, 2.5);
    const windowGlassMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x87ceeb,
      transparent: true,
      opacity: 0.4,
      roughness: 0.1,
      metalness: 0.9
    });
    const windowGlass = new THREE.Mesh(windowGlassGeometry, windowGlassMaterial);
    windowGlass.position.set(8, 6, -14.85);
    scene.add(windowGlass);

    // Potted plants
    for (let i = 0; i < 3; i++) {
      const potGeometry = new THREE.CylinderGeometry(0.4, 0.3, 0.6, 16);
      const potMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xa0522d,
        roughness: 0.9
      });
      const pot = new THREE.Mesh(potGeometry, potMaterial);
      pot.position.set(-10 + i * 5, 0.3, 10);
      pot.castShadow = true;
      scene.add(pot);

      const plantMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x228b22,
        roughness: 0.8
      });

      for (let j = 0; j < 6; j++) {
        const leafGeometry = new THREE.SphereGeometry(0.3, 8, 8);
        const leaf = new THREE.Mesh(leafGeometry, plantMaterial);
        const angle = (j / 6) * Math.PI * 2;
        leaf.position.set(
          -10 + i * 5 + Math.cos(angle) * 0.4,
          1 + Math.sin(j) * 0.3,
          10 + Math.sin(angle) * 0.4
        );
        leaf.scale.set(1, 0.6, 1);
        leaf.castShadow = true;
        scene.add(leaf);
      }
    }

    // Floating animated cubes
    const cubes = [];
    for (let i = 0; i < 5; i++) {
      const cubeGeometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
      const cubeMaterial = new THREE.MeshStandardMaterial({ 
        color: Math.random() * 0xffffff,
        roughness: 0.3,
        metalness: 0.7,
        emissive: Math.random() * 0x333333
      });
      const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
      cube.position.set(
        -6 + i * 3,
        4 + Math.sin(i) * 1,
        -5
      );
      cube.castShadow = true;
      cube.userData = { 
        initialY: cube.position.y,
        offset: i * Math.PI / 3,
        rotationSpeed: 0.01 + Math.random() * 0.03
      };
      cubes.push(cube);
      scene.add(cube);
    }

    // Lamp on table
    const lampStandGeometry = new THREE.CylinderGeometry(0.06, 0.1, 1.5, 16);
    const lampMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x2c2c2c,
      metalness: 0.9,
      roughness: 0.1
    });
    const lampStand = new THREE.Mesh(lampStandGeometry, lampMaterial);
    lampStand.position.set(1.5, 2.35, 0.5);
    lampStand.castShadow = true;
    scene.add(lampStand);

    const lampShadeGeometry = new THREE.CylinderGeometry(0.5, 0.6, 0.7, 16, 1, true);
    const lampShadeMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xffffdd,
      emissive: 0xffffaa,
      emissiveIntensity: 0.5,
      side: THREE.DoubleSide
    });
    const lampShade = new THREE.Mesh(lampShadeGeometry, lampShadeMaterial);
    lampShade.position.set(1.5, 3.3, 0.5);
    scene.add(lampShade);

    // Mouse movement handler
    const handleMouseMove = (event) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    document.addEventListener('mousemove', handleMouseMove);

    // Keyboard controls
    const keys = {};
    const handleKeyDown = (e) => { keys[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e) => { keys[e.key.toLowerCase()] = false; };
    
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    // Animation loop
    const clock = new THREE.Clock();
    
    const animate = () => {
      requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Camera follows mouse with smooth interpolation
      const targetX = mouseRef.current.x * 5;
      const targetY = 2 + mouseRef.current.y * 2;
      
      cameraRef.current.x += (targetX - cameraRef.current.x) * 0.05;
      cameraRef.current.y += (targetY - cameraRef.current.y) * 0.05;
      
      camera.position.x = cameraRef.current.x;
      camera.position.y = cameraRef.current.y;
      
      // Keyboard movement
      const moveSpeed = 5 * delta;
      if (keys['w'] || keys['arrowup']) camera.position.z -= moveSpeed;
      if (keys['s'] || keys['arrowdown']) camera.position.z += moveSpeed;
      if (keys['a'] || keys['arrowleft']) camera.position.x -= moveSpeed;
      if (keys['d'] || keys['arrowright']) camera.position.x += moveSpeed;
      if (keys['q']) camera.position.y += moveSpeed;
      if (keys['e']) camera.position.y -= moveSpeed;

      camera.lookAt(0, 2, 0);

      // Animate cubes
      cubes.forEach(cube => {
        cube.position.y = cube.userData.initialY + Math.sin(time * 2 + cube.userData.offset) * 0.8;
        cube.rotation.x += cube.userData.rotationSpeed;
        cube.rotation.y += cube.userData.rotationSpeed;
      });

      // Animate sphere
      sphere.rotation.y += 0.02;
      sphere.position.y = 2 + Math.sin(time * 3) * 0.1;

      // Pulsating light
      pointLight.intensity = 0.6 + Math.sin(time * 2) * 0.2;

      renderer.render(scene, camera);
    };

    animate();
    setIsLoaded(true);

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-black">
      <div ref={mountRef} className="w-full h-full" />
      {isLoaded && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-80 text-white p-4 rounded-lg max-w-sm">
          <h2 className="text-xl font-bold mb-2 text-yellow-400">🏠 Virtual 3D Room</h2>
          <div className="text-sm space-y-2">
            <p className="font-semibold text-green-400">Mouse Controls:</p>
            <p>• Move mouse to look around the room</p>
            
            <p className="font-semibold text-green-400 mt-3">Keyboard Controls:</p>
            <p>• W/↑ - Move forward</p>
            <p>• S/↓ - Move backward</p>
            <p>• A/← - Move left</p>
            <p>• D/→ - Move right</p>
            <p>• Q - Move up</p>
            <p>• E - Move down</p>
            
            <p className="text-xs text-gray-400 mt-3">
              Features: Dynamic lighting, shadows, animations, interactive camera
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Virtual3DRoom;