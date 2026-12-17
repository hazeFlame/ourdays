"use client";

import { useEffect, useRef, useState } from "react";
import { Hand, Heart, MousePointerClick } from "lucide-react";

import type * as ThreeTypes from "three";

import { useHearts } from "./use-hearts";

export type GalaxyImage = { url: string; title: string };

/**
 * A little WebGL universe built with three.js:
 * a beating particle heart at the centre, the couple's photos (and a
 * few public Pexels scenes) orbiting it like planets, and a starfield.
 * Drag to spin it, click the heart to send a real heart to the database.
 */
export function HeartGalaxy({ images }: { images: GalaxyImage[] }) {
	const mountRef = useRef<HTMLDivElement>(null);
	const sendHeartRef = useRef<() => void>(() => {});
	const [ready, setReady] = useState(false);
	const { stats, sendHeart, rateLimited } = useHearts();
	useEffect(() => {
		sendHeartRef.current = () => void sendHeart();
	}, [sendHeart]);

	const imageKey = images.map((image) => image.url).join("|");

	useEffect(() => {
		const mount = mountRef.current;
		if (!mount) return;
		let disposed = false;
		let cleanup = () => {};

		void (async () => {
			const THREE = await import("three");
			const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
			const { EffectComposer } = await import("three/addons/postprocessing/EffectComposer.js");
			const { RenderPass } = await import("three/addons/postprocessing/RenderPass.js");
			const { UnrealBloomPass } = await import("three/addons/postprocessing/UnrealBloomPass.js");
			const { OutputPass } = await import("three/addons/postprocessing/OutputPass.js");
			if (disposed || !mountRef.current) return;

			const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
			renderer.toneMapping = THREE.ACESFilmicToneMapping;
			renderer.toneMappingExposure = 1.12;
			renderer.domElement.style.touchAction = "pan-y";
			renderer.domElement.style.cursor = "grab";
			mount.appendChild(renderer.domElement);

			const scene = new THREE.Scene();
			// Studio reflections so the crystal heart has something to refract.
			const pmrem = new THREE.PMREMGenerator(renderer);
			scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
			const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
			camera.position.set(0, 0.6, 11.5);

			const world = new THREE.Group();
			scene.add(world);

			scene.add(new THREE.AmbientLight(0xffe9ec, 1.1));
			const roseLight = new THREE.PointLight(0xff7d9c, 90, 40);
			roseLight.position.set(-5, 4, 6);
			scene.add(roseLight);
			const goldLight = new THREE.PointLight(0xffd9a0, 60, 40);
			goldLight.position.set(6, -3, 5);
			scene.add(goldLight);

			// Soft round sprite for every particle.
			const sprite = (() => {
				const canvas = document.createElement("canvas");
				canvas.width = canvas.height = 64;
				const ctx = canvas.getContext("2d")!;
				const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
				gradient.addColorStop(0, "rgba(255,255,255,1)");
				gradient.addColorStop(0.35, "rgba(255,255,255,0.75)");
				gradient.addColorStop(1, "rgba(255,255,255,0)");
				ctx.fillStyle = gradient;
				ctx.fillRect(0, 0, 64, 64);
				return new THREE.CanvasTexture(canvas);
			})();

			// --- The beating heart: solid core + particle shell -----------
			const heartGroup = new THREE.Group();
			world.add(heartGroup);

			const heartShape = new THREE.Shape();
			heartShape.moveTo(0, -1.15);
			heartShape.bezierCurveTo(-1.7, 0.05, -1.35, 1.25, -0.62, 1.25);
			heartShape.bezierCurveTo(-0.22, 1.25, 0, 0.95, 0, 0.72);
			heartShape.bezierCurveTo(0, 0.95, 0.22, 1.25, 0.62, 1.25);
			heartShape.bezierCurveTo(1.35, 1.25, 1.7, 0.05, 0, -1.15);
			const coreGeometry = new THREE.ExtrudeGeometry(heartShape, {
				depth: 0.55,
				bevelEnabled: true,
				bevelThickness: 0.32,
				bevelSize: 0.26,
				bevelSegments: 6,
				curveSegments: 36,
			});
			coreGeometry.center();
			// A rose crystal: real light transmission and refraction,
			// iridescent sheen, and a frosted clearcoat like frozen glass.
			const core = new THREE.Mesh(
				coreGeometry,
				new THREE.MeshPhysicalMaterial({
					color: 0xfff1f4,
					metalness: 0,
					roughness: 0.12,
					transmission: 0.96,
					thickness: 2.4,
					ior: 1.52,
					attenuationColor: new THREE.Color(0xff5d83),
					attenuationDistance: 1.15,
					clearcoat: 1,
					clearcoatRoughness: 0.22,
					iridescence: 0.55,
					iridescenceIOR: 1.3,
					specularIntensity: 1.1,
					envMapIntensity: 1.35,
				})
			);
			heartGroup.add(core);

			// The warm heart glowing inside the crystal.
			const innerGlow = new THREE.Mesh(
				coreGeometry,
				new THREE.MeshStandardMaterial({
					color: 0xff4d74,
					emissive: 0xd81b4c,
					emissiveIntensity: 1.5,
					roughness: 0.4,
				})
			);
			innerGlow.scale.setScalar(0.58);
			heartGroup.add(innerGlow);
			const heartLight = new THREE.PointLight(0xff6b8f, 26, 9);
			heartGroup.add(heartLight);

			// Sample points inside the 2D heart silhouette, puffed in z.
			const insideHeart = (x: number, y: number) => {
				const a = x * x + y * y - 1;
				return a * a * a - x * x * y * y * y < 0;
			};
			const particleCount = 2400;
			const positions = new Float32Array(particleCount * 3);
			const colors = new Float32Array(particleCount * 3);
			const palette = [new THREE.Color(0xff8fab), new THREE.Color(0xffc2d1), new THREE.Color(0xffd9a0), new THREE.Color(0xffffff)];
			let placed = 0;
			while (placed < particleCount) {
				const x = (Math.random() * 2 - 1) * 1.25;
				const y = (Math.random() * 2 - 1) * 1.25;
				if (!insideHeart(x, y * 1.05 - 0.08)) continue;
				const edge = Math.max(0, 1 - Math.hypot(x, y) / 1.3);
				positions[placed * 3] = x * 1.55;
				positions[placed * 3 + 1] = y * 1.45 + 0.1;
				positions[placed * 3 + 2] = (Math.random() * 2 - 1) * (0.25 + edge * 0.75);
				const color = palette[Math.floor(Math.random() * palette.length)];
				colors[placed * 3] = color.r;
				colors[placed * 3 + 1] = color.g;
				colors[placed * 3 + 2] = color.b;
				placed += 1;
			}
			const shellGeometry = new THREE.BufferGeometry();
			shellGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
			shellGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
			const shell = new THREE.Points(
				shellGeometry,
				new THREE.PointsMaterial({
					size: 0.085,
					map: sprite,
					vertexColors: true,
					transparent: true,
					opacity: 0.95,
					depthWrite: false,
					blending: THREE.AdditiveBlending,
				})
			);
			heartGroup.add(shell);

			// Halo ring around the heart, like a tiny Saturn.
			const ring = new THREE.Mesh(
				new THREE.TorusGeometry(2.45, 0.016, 8, 160),
				new THREE.MeshBasicMaterial({ color: 0xffc2d1, transparent: true, opacity: 0.55 })
			);
			ring.rotation.x = Math.PI / 2.35;
			heartGroup.add(ring);

			// --- Orbiting photo cards --------------------------------------
			const orbit = new THREE.Group();
			world.add(orbit);
			const loader = new THREE.TextureLoader();
			loader.setCrossOrigin("anonymous");
			const cards: { group: ThreeTypes.Group; baseY: number; phase: number }[] = [];
			const cardImages = imageKey ? imageKey.split("|").slice(0, 8) : [];
			cardImages.forEach((url, index) => {
				const angle = (index / Math.max(cardImages.length, 1)) * Math.PI * 2;
				const group = new THREE.Group();
				group.position.set(Math.cos(angle) * 4.7, Math.sin(index * 2.3) * 0.55, Math.sin(angle) * 4.7);
				group.rotation.y = -angle + Math.PI / 2;

				const frame = new THREE.Mesh(
					new THREE.PlaneGeometry(1.62, 2.02),
					new THREE.MeshBasicMaterial({ color: 0xfffdf8, side: THREE.DoubleSide })
				);
				group.add(frame);
				const photoMaterial = new THREE.MeshBasicMaterial({
					color: 0x8a7bb8,
					side: THREE.DoubleSide,
				});
				const photo = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.68), photoMaterial);
				photo.position.set(0, 0.1, 0.012);
				group.add(photo);
				loader.load(
					url,
					(texture) => {
						texture.colorSpace = THREE.SRGBColorSpace;
						// Cover-crop the texture into the card's aspect ratio.
						const image = texture.image as { width: number; height: number };
						const cardAspect = 1.44 / 1.68;
						const imageAspect = image.width / image.height;
						if (imageAspect > cardAspect) {
							texture.repeat.x = cardAspect / imageAspect;
							texture.offset.x = (1 - texture.repeat.x) / 2;
						} else {
							texture.repeat.y = imageAspect / cardAspect;
							texture.offset.y = (1 - texture.repeat.y) / 2;
						}
						photoMaterial.map = texture;
						photoMaterial.color.set(0xffffff);
						photoMaterial.needsUpdate = true;
					},
					undefined,
					() => {
						// Keep the dreamy gradient placeholder colour on failure.
					}
				);
				orbit.add(group);
				cards.push({ group, baseY: group.position.y, phase: index * 0.9 });
			});

			// --- Starfield --------------------------------------------------
			const starCount = 1100;
			const starPositions = new Float32Array(starCount * 3);
			for (let i = 0; i < starCount; i += 1) {
				const radius = 13 + Math.random() * 16;
				const theta = Math.random() * Math.PI * 2;
				const phi = Math.acos(Math.random() * 2 - 1);
				starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
				starPositions[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
				starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
			}
			const starGeometry = new THREE.BufferGeometry();
			starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
			const stars = new THREE.Points(
				starGeometry,
				new THREE.PointsMaterial({
					size: 0.11,
					map: sprite,
					color: 0xdfe6ff,
					transparent: true,
					opacity: 0.85,
					depthWrite: false,
					blending: THREE.AdditiveBlending,
				})
			);
			scene.add(stars);

			// --- Heart burst particles (click feedback) ---------------------
			const burstCount = 260;
			const burstPositions = new Float32Array(burstCount * 3);
			const burstVelocities = new Float32Array(burstCount * 3);
			const burstGeometry = new THREE.BufferGeometry();
			burstGeometry.setAttribute("position", new THREE.BufferAttribute(burstPositions, 3));
			const burstMaterial = new THREE.PointsMaterial({
				size: 0.14,
				map: sprite,
				color: 0xff8fab,
				transparent: true,
				opacity: 0,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
			});
			const burst = new THREE.Points(burstGeometry, burstMaterial);
			burst.visible = false;
			world.add(burst);
			let burstAge = Infinity;
			const fireBurst = () => {
				for (let i = 0; i < burstCount; i += 1) {
					burstPositions[i * 3] = 0;
					burstPositions[i * 3 + 1] = 0;
					burstPositions[i * 3 + 2] = 0;
					const theta = Math.random() * Math.PI * 2;
					const phi = Math.acos(Math.random() * 2 - 1);
					const speed = 1.6 + Math.random() * 2.6;
					burstVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
					burstVelocities[i * 3 + 1] = Math.cos(phi) * speed + 0.8;
					burstVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
				}
				burstGeometry.attributes.position.needsUpdate = true;
				burstAge = 0;
				burst.visible = true;
			};

			// --- Interaction: drag to spin, click the heart to send one -----
			let targetRotationY = 0.35;
			let targetRotationX = 0.08;
			let velocityY = 0;
			let dragging = false;
			let dragDistance = 0;
			let lastX = 0;
			let lastY = 0;
			const raycaster = new THREE.Raycaster();
			const pointer = new THREE.Vector2();

			const onPointerDown = (event: PointerEvent) => {
				dragging = true;
				dragDistance = 0;
				lastX = event.clientX;
				lastY = event.clientY;
				renderer.domElement.setPointerCapture(event.pointerId);
				renderer.domElement.style.cursor = "grabbing";
			};
			const onPointerMove = (event: PointerEvent) => {
				if (!dragging) return;
				const dx = event.clientX - lastX;
				const dy = event.clientY - lastY;
				lastX = event.clientX;
				lastY = event.clientY;
				dragDistance += Math.abs(dx) + Math.abs(dy);
				targetRotationY += dx * 0.008;
				velocityY = dx * 0.008;
				targetRotationX = THREE.MathUtils.clamp(targetRotationX + dy * 0.004, -0.45, 0.55);
			};
			const onPointerUp = (event: PointerEvent) => {
				dragging = false;
				renderer.domElement.style.cursor = "grab";
				if (dragDistance > 6) return;
				const rect = renderer.domElement.getBoundingClientRect();
				pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
				pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
				raycaster.setFromCamera(pointer, camera);
				if (raycaster.intersectObject(heartGroup, true).length > 0) {
					fireBurst();
					sendHeartRef.current();
				}
			};
			renderer.domElement.addEventListener("pointerdown", onPointerDown);
			renderer.domElement.addEventListener("pointermove", onPointerMove);
			renderer.domElement.addEventListener("pointerup", onPointerUp);

			// Gentle bloom so the crystal edges and particles glow.
			const composer = new EffectComposer(renderer);
			composer.addPass(new RenderPass(scene, camera));
			const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.85, 0.82);
			composer.addPass(bloom);
			composer.addPass(new OutputPass());

			const resize = () => {
				const width = mount.clientWidth;
				const height = mount.clientHeight;
				if (!width || !height) return;
				renderer.setSize(width, height);
				composer.setSize(width, height);
				camera.aspect = width / height;
				camera.position.z = width < 640 ? 15.5 : 11.5;
				camera.updateProjectionMatrix();
			};
			resize();
			const resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(mount);

			let visible = true;
			const visibilityObserver = new IntersectionObserver(
				(entries) => {
					visible = entries[0]?.isIntersecting ?? true;
				},
				{ threshold: 0.02 }
			);
			visibilityObserver.observe(mount);

			const clock = new THREE.Clock();
			let frame = 0;
			const animate = () => {
				frame = requestAnimationFrame(animate);
				if (!visible || document.hidden) return;
				const delta = Math.min(clock.getDelta(), 0.05);
				const t = clock.elapsedTime;

				if (!dragging) {
					targetRotationY += velocityY;
					velocityY *= 0.95;
					if (!reduceMotion) targetRotationY += delta * 0.12;
				}
				world.rotation.y += (targetRotationY - world.rotation.y) * 0.08;
				world.rotation.x += (targetRotationX - world.rotation.x) * 0.08;

				// Double-thump heartbeat.
				const beat = reduceMotion
					? 1
					: 1 + 0.07 * Math.pow(Math.max(0, Math.sin(t * 4.4)), 3) + 0.04 * Math.pow(Math.max(0, Math.sin(t * 4.4 + 0.55)), 3);
				heartGroup.scale.setScalar(beat);
				heartGroup.position.y = Math.sin(t * 0.9) * 0.14;
				shell.rotation.y = t * 0.25;
				ring.rotation.z = t * 0.35;
				orbit.rotation.y = -t * 0.07;
				stars.rotation.y = t * 0.008;
				for (const card of cards) {
					card.group.position.y = card.baseY + Math.sin(t * 1.1 + card.phase) * 0.16;
				}

				if (burstAge < 1.6) {
					burstAge += delta;
					for (let i = 0; i < burstCount; i += 1) {
						burstPositions[i * 3] += burstVelocities[i * 3] * delta;
						burstPositions[i * 3 + 1] += burstVelocities[i * 3 + 1] * delta;
						burstPositions[i * 3 + 2] += burstVelocities[i * 3 + 2] * delta;
						burstVelocities[i * 3 + 1] -= delta * 0.9;
					}
					burstGeometry.attributes.position.needsUpdate = true;
					burstMaterial.opacity = Math.max(0, 1 - burstAge / 1.6);
					if (burstAge >= 1.6) burst.visible = false;
				}

				innerGlow.scale.setScalar(0.58 * (1 + 0.1 * Math.pow(Math.max(0, Math.sin(t * 4.4)), 3)));
				heartLight.intensity = 22 + 12 * Math.pow(Math.max(0, Math.sin(t * 4.4)), 3);
				composer.render();
			};
			animate();
			if (!disposed) setReady(true);

			cleanup = () => {
				cancelAnimationFrame(frame);
				resizeObserver.disconnect();
				visibilityObserver.disconnect();
				renderer.domElement.removeEventListener("pointerdown", onPointerDown);
				renderer.domElement.removeEventListener("pointermove", onPointerMove);
				renderer.domElement.removeEventListener("pointerup", onPointerUp);
				scene.traverse((object) => {
					const mesh = object as { geometry?: { dispose: () => void }; material?: unknown };
					mesh.geometry?.dispose();
					const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
					for (const material of materials as { map?: { dispose: () => void }; dispose: () => void }[]) {
						material.map?.dispose();
						material.dispose();
					}
				});
				sprite.dispose();
				scene.environment?.dispose();
				pmrem.dispose();
				composer.dispose();
				renderer.dispose();
				renderer.domElement.remove();
			};
		})();

		return () => {
			disposed = true;
			cleanup();
		};
	}, [imageKey]);

	return (
		<div className="relative">
			<div
				aria-label="3D 爱心星系：拖动可以旋转，点击中间的爱心可以送一颗心"
				className="h-[480px] w-full sm:h-[560px]"
				ref={mountRef}
				role="img"
			/>
			<div
				className={`pointer-events-none absolute inset-x-0 bottom-1 flex flex-wrap items-center justify-center gap-2 text-caption text-white/70 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
			>
				<span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 backdrop-blur">
					<Hand className="size-3.5" />
					拖动旋转我们的星系
				</span>
				<span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 backdrop-blur">
					<MousePointerClick className="size-3.5" />
					{rateLimited
						? "慢一点，心要溢出来了"
						: stats
							? `点中间的爱心送一颗心 · 已收到 ${stats.total.toLocaleString("zh-CN")} 颗`
							: "点中间的爱心送一颗心"}
					<Heart className="size-3.5 fill-rose-300 text-rose-300" />
				</span>
			</div>
		</div>
	);
}
