#!/usr/bin/env python3
"""Build the 'Show Unit vs. Handover: 3D Reality Check' WebGL vertical Reel.

Usage:
    python tools/build.py
"""
from __future__ import annotations

import json
import re
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMP = ROOT / "compositions"
W, H = 1080, 1920

# Brand & 3D Studio Palette
STUDIO_BG = "#0B1A16"
FOREST = "#142E2B"
IVORY = "#F3F0E7"
PEACH = "#FFAA78"
CORAL = "#F87947"
MINT = "#8FD9B6"
MUTED = "#B8C7C1"

IDS = [f"vo{i:02d}" for i in range(1, 6)]


def wav_len(vid: str) -> float:
    with wave.open(str(ROOT / f"assets/vo/{vid}.wav")) as w:
        return w.getnframes() / w.getframerate()


DUR = {v: wav_len(v) for v in IDS}

LINES = {}
t = 0.25
for v in IDS[:4]:
    LINES[v] = round(t, 2)
    t += DUR[v] + 0.28

CLOSE = round(t + 0.45, 2)
LINES["vo05"] = round(CLOSE + 0.35, 2)
FILM = round(LINES["vo05"] + DUR["vo05"] + 2.0, 1)

WORDS = {v: json.loads((ROOT / f"assets/vo/{v}.words.json").read_text(encoding="utf-8")) for v in IDS}


def at(vid: str, word: str, n: int = 0) -> float:
    target = word.strip('",.:?!').lower()
    hits = [w for w in WORDS[vid] if w["text"].strip('",.:?!').lower().startswith(target)]
    return round(LINES[vid] + hits[n]["start"], 2)


FONTS = """
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Regular.ttf"); font-weight: 400; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Medium.ttf"); font-weight: 500; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-SemiBold.ttf"); font-weight: 600; }
@font-face { font-family: "Gelasio"; src: url("assets/fonts/Gelasio-MediumItalic.ttf"); font-weight: 500; font-style: italic; }
"""


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


def load_grain_snippet() -> str:
    grain_path = COMP / "components/grain-overlay.html"
    if not grain_path.exists():
        return ""
    raw = grain_path.read_text(encoding="utf-8")
    # Convert infinite CSS loop into finite duration-matched steps so lint passes strictly
    reps = max(1, int(CLOSE / 0.5))
    raw = raw.replace("opacity: 0.15;", "opacity: 0.08;")
    raw = raw.replace("infinite;", f"{reps} both;")
    return raw


def stage3d_file() -> str:
    # Key beat markers computed directly from voice word timings
    t1_keys = at("vo01", "keys")
    t2_start = LINES["vo02"]
    t2_mirror = at("vo02", "Mirrors")
    t2_cove = at("vo02", "cove")
    t2_ward = at("vo02", "wardrobes")
    t2_cement = at("vo02", "bare")
    t3_start = LINES["vo03"]
    t3_hollow = at("vo03", "Hollow")
    t3_seal = at("vo03", "balcony")
    t3_latch = at("vo03", "door")
    t4_start = LINES["vo04"]
    t4_drill = at("vo04", "Drill")
    t4_warn = at("vo04", "warranty")

    grain = load_grain_snippet()

    html = f"""<template>
  <style>
    #root {{
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: radial-gradient(circle at 50% 48%, {FOREST} 0%, {STUDIO_BG} 78%);
    }}
    {FONTS}
    #s3d-canvas {{
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }}
    .scrim-top {{
      position: absolute;
      left: 0; right: 0; top: 0; height: 530px;
      background: linear-gradient(180deg, rgba(11,26,22,0.96) 0%, rgba(11,26,22,0.88) 72%, rgba(11,26,22,0) 100%);
      z-index: 2;
      pointer-events: none;
    }}
    .scrim-bot {{
      position: absolute;
      left: 0; right: 0; bottom: 0; height: 865px;
      background: linear-gradient(0deg, rgba(11,26,22,0.98) 0%, rgba(11,26,22,0.92) 86%, rgba(11,26,22,0) 100%);
      z-index: 2;
      pointer-events: none;
    }}
    .hud {{
      position: absolute;
      left: 118px;
      width: 650px;
      top: 968px;
      z-index: 6;
      pointer-events: none;
    }}
    .state-pill {{
      position: absolute;
      left: 118px;
      top: 472px;
      z-index: 6;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px;
      border-radius: 6px;
      background: rgba(11, 26, 22, 0.94);
      border: 2px solid rgba(255, 170, 120, 0.55);
      font: 600 28px/1.1 Outfit;
      color: {IVORY};
      letter-spacing: 0.04em;
    }}
    .state-dot {{
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: {CORAL};
      display: inline-block;
    }}
    .pins-row {{
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }}
    .pin-chip {{
      padding: 7px 14px;
      border-radius: 6px;
      background: rgba(11, 26, 22, 0.96);
      border: 2px solid {CORAL};
      font: 600 28px/1.15 Outfit;
      color: {IVORY};
      opacity: 0;
    }}
    .pin-chip span {{ color: {PEACH}; margin-right: 6px; }}
    .dlp-card {{
      position: absolute;
      left: 118px;
      width: 650px;
      top: 966px;
      z-index: 6;
      padding: 10px 16px;
      border-radius: 6px;
      background: rgba(11, 26, 22, 0.96);
      border-left: 6px solid {CORAL};
      font: 500 28px/1.22 Outfit;
      color: {IVORY};
      opacity: 0;
    }}
    .dlp-card b {{ color: {PEACH}; font-weight: 600; }}
  </style>
  <div id="root" data-composition-id="stage3d" data-width="{W}" data-height="{H}">
    <canvas id="s3d-canvas" width="{W}" height="{H}" data-layout-ignore></canvas>
    <div class="scrim-top"></div>
    <div class="scrim-bot"></div>
    {grain}

    <div class="state-pill" id="hud-mode">
      <span class="state-dot" id="hud-dot"></span>
      <span id="hud-mode-txt">SHOW UNIT · FINISHED</span>
    </div>

    <div class="clip" id="hud-pins-wrap" data-start="{t3_start:.2f}" data-duration="{t4_start - t3_start:.2f}" data-track-index="0" style="position:absolute;inset:0;pointer-events:none;">
      <div class="hud">
        <div class="pins-row">
          <div class="pin-chip" id="chip-1"><span>1</span>Hollow tiles</div>
          <div class="pin-chip" id="chip-2"><span>2</span>Water seals</div>
          <div class="pin-chip" id="chip-3"><span>3</span>Door latches</div>
        </div>
      </div>
    </div>

    <div class="clip" id="hud-dlp-wrap" data-start="{t4_start:.2f}" data-duration="{CLOSE - t4_start:.2f}" data-track-index="0" style="position:absolute;inset:0;pointer-events:none;">
      <div class="dlp-card" id="hud-dlp">
        <b>Guide only:</b> Inspect defects before drilling — check your SPA first.
      </div>
    </div>
  </div>
  <script>
    window.__hf = window.__hf || {{}};
    window.__hf.buildReady = window.__hf.buildReady || {{}};

    window.__hf.buildReady["stage3d"] = (async () => {{
      const THREE = await import("./assets/lib/three.module.js");
      const W_PX = {W}, H_PX = {H};
      const DUR = {CLOSE:.2f};

      // Deterministic PRNG (mulberry32) — zero Math.random()
      function mulberry32(a) {{
        return function() {{
          let t = a += 0x6D2B79F5;
          t = Math.imul(t ^ t >>> 15, t | 1);
          t ^= t + Math.imul(t ^ t >>> 7, t | 61);
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        }};
      }}
      const rand = mulberry32(20261203);

      // Helper utilities
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const smooth = (t0, t1, t) => {{
        const x = clamp01((t - t0) / Math.max(1e-4, t1 - t0));
        return x * x * (3 - 2 * x);
      }};
      const lerp = (a, b, k) => a + (b - a) * k;

      // Procedural seeded CanvasTextures so concrete, oak timber, and tiles feel rich & matte
      function makeNoiseTex(baseHex, grainDelta, gridPx, gridHex) {{
        const c = document.createElement("canvas");
        c.width = 512; c.height = 512;
        const ctx = c.getContext("2d");
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4200; i++) {{
          const x = rand() * 512, y = rand() * 512;
          const v = rand() > 0.5 ? 255 : 0;
          ctx.fillStyle = `rgba(${{v}},${{v}},${{v}},${{(rand() * grainDelta).toFixed(3)}})`;
          ctx.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 4);
        }}
        if (gridPx > 0) {{
          ctx.strokeStyle = gridHex;
          ctx.lineWidth = 3;
          for (let p = 0; p <= 512; p += gridPx) {{
            ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
          }}
        }}
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      }}

      function makeWoodPlankTex() {{
        const c = document.createElement("canvas");
        c.width = 512; c.height = 512;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#B5835A";
        ctx.fillRect(0, 0, 512, 512);
        const plankH = 64;
        for (let row = 0; row < 8; row++) {{
          const y = row * plankH;
          const tone = 165 + Math.floor((rand() - 0.5) * 24);
          ctx.fillStyle = `rgb(${{tone + 15}}, ${{tone - 25}}, ${{tone - 65}})`;
          ctx.fillRect(0, y + 1, 512, plankH - 2);
          ctx.fillStyle = "rgba(40,22,12,0.18)";
          for (let g = 0; g < 18; g++) {{
            ctx.fillRect(0, y + rand() * plankH, 512, 1.5);
          }}
          ctx.fillRect(0, y, 512, 2);
          const jointX = ((row * 173) % 420) + 45;
          ctx.fillRect(jointX, y, 2, plankH);
        }}
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      }}

      const canvas = document.getElementById("s3d-canvas");
      const renderer = new THREE.WebGLRenderer({{
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      }});
      renderer.setPixelRatio(1);
      renderer.setSize(W_PX, H_PX, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0B1A16, 0.025);

      // Offset view downward in screen-space (+180px shifts projected diorama neatly between y=515..1025)
      const camera = new THREE.PerspectiveCamera(38, W_PX / H_PX, 0.1, 60);
      camera.setViewOffset(W_PX, H_PX, 0, 175, W_PX, H_PX);

      // Lighting rig: warm key, cool architectural rim, subtle hemisphere fill + interior cove light
      const hemi = new THREE.HemisphereLight(0x9EE6D2, 0x0B1A16, 0.65);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xFFE2C4, 2.1);
      keyLight.position.set(5.5, 8.5, 5.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0008;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x5CD6B8, 1.35);
      rimLight.position.set(-6.0, 4.2, -5.0);
      scene.add(rimLight);

      const coveLight = new THREE.PointLight(0xFFA85C, 4.2, 8.5, 1.4);
      coveLight.position.set(0.0, 2.25, -0.3);
      scene.add(coveLight);

      const bareBulbLight = new THREE.PointLight(0xE8F4EE, 0.0, 7.5, 1.6);
      bareBulbLight.position.set(0.0, 1.95, 0.0);
      scene.add(bareBulbLight);

      // Root Diorama Assembly (scaled smoothly to nest cleanly inside safe portrait viewport)
      const world = new THREE.Group();
      world.scale.setScalar(0.76);
      scene.add(world);

      // Soft studio contact shadow plinth
      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(4.4, 48),
        new THREE.MeshBasicMaterial({{ color: 0x050D0B, transparent: true, opacity: 0.58 }})
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = -0.26;
      world.add(shadowDisc);

      // Materials
      const concreteWallMat = new THREE.MeshStandardMaterial({{
        map: makeNoiseTex("#7A827E", 0.09, 0, ""),
        roughness: 0.92,
        metalness: 0.02,
      }});
      const screedFloorMat = new THREE.MeshStandardMaterial({{
        map: makeNoiseTex("#59605D", 0.12, 0, ""),
        roughness: 0.95,
        metalness: 0.02,
      }});
      const balconyTileMat = new THREE.MeshStandardMaterial({{
        map: makeNoiseTex("#D8D0C2", 0.04, 128, "rgba(70,78,74,0.35)"),
        roughness: 0.62,
        metalness: 0.04,
      }});
      const oakFloorMat = new THREE.MeshStandardMaterial({{
        map: makeWoodPlankTex(),
        roughness: 0.55,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }});
      const plasterWarmMat = new THREE.MeshStandardMaterial({{
        color: 0xEAE3D5,
        roughness: 0.78,
        transparent: true,
        opacity: 1,
      }});
      const walnutMat = new THREE.MeshStandardMaterial({{
        color: 0x6B442A,
        roughness: 0.6,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }});
      const linenSofaMat = new THREE.MeshStandardMaterial({{
        color: 0xEDE7DA,
        roughness: 0.88,
        transparent: true,
        opacity: 1,
      }});
      const coralMat = new THREE.MeshStandardMaterial({{
        color: 0xF87947,
        roughness: 0.45,
        emissive: 0x4A1805,
        transparent: true,
        opacity: 1,
      }});
      const travertineMat = new THREE.MeshStandardMaterial({{
        color: 0xDFD5C3,
        roughness: 0.65,
        transparent: true,
        opacity: 1,
      }});
      const darkMetalMat = new THREE.MeshStandardMaterial({{
        color: 0x1A2220,
        roughness: 0.48,
        metalness: 0.65,
      }});
      const brassMat = new THREE.MeshStandardMaterial({{
        color: 0xD9A441,
        roughness: 0.46,
        metalness: 0.72,
      }});
      const mirrorMat = new THREE.MeshStandardMaterial({{
        color: 0xB8D4CD,
        roughness: 0.25,
        metalness: 0.75,
        emissive: 0x1A2E29,
        transparent: true,
        opacity: 0.92,
      }});
      const glassMat = new THREE.MeshPhysicalMaterial({{
        color: 0x72ACA0,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.28,
      }});
      const coveStripMat = new THREE.MeshStandardMaterial({{
        color: 0xFFE3B8,
        emissive: 0xFFA247,
        emissiveIntensity: 2.0,
        roughness: 0.3,
        transparent: true,
        opacity: 1,
      }});

      // 1. Concrete Structural Plinth & Balcony Slab (stays permanently)
      const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, 3.8), screedFloorMat);
      slab.position.set(0, -0.17, 0);
      slab.receiveShadow = true;
      world.add(slab);

      // Tiled balcony inspection zone on front-right quadrant
      const tilePatch = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 1.55), balconyTileMat);
      tilePatch.position.set(1.22, 0.02, 1.02);
      tilePatch.receiveShadow = true;
      world.add(tilePatch);

      // Raised slightly hollow tile (pops subtly for Pin 1!)
      const hollowTile = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), balconyTileMat.clone());
      hollowTile.position.set(1.05, 0.025, 0.92);
      hollowTile.castShadow = true;
      world.add(hollowTile);

      // Exposed bare concrete back wall (z = -1.78) & left wall (x = -2.08)
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.65, 0.24), concreteWallMat);
      backWall.position.set(0, 1.32, -1.78);
      backWall.receiveShadow = true;
      backWall.castShadow = true;
      world.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.65, 3.8), concreteWallMat);
      leftWall.position.set(-2.08, 1.32, 0);
      leftWall.receiveShadow = true;
      leftWall.castShadow = true;
      world.add(leftWall);

      // Raw concrete perimeter cutaway beam (open front ceiling lets camera look cleanly into bare unit!)
      const bareCeilingBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.05), concreteWallMat);
      bareCeilingBack.position.set(0, 2.72, -1.38);
      const bareCeilingLeft = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 2.75), concreteWallMat);
      bareCeilingLeft.position.set(-1.68, 2.72, 0.52);
      const bulbBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 2.2), concreteWallMat);
      bulbBar.position.set(0.0, 2.74, -0.35);
      world.add(bareCeilingBack, bareCeilingLeft, bulbBar);

      const bulbGroup = new THREE.Group();
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.58, 8), darkMetalMat);
      cord.position.set(0, 2.40, -0.35);
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.09, 12), darkMetalMat);
      socket.position.set(0, 2.09, -0.35);
      const bareBulbMat = new THREE.MeshStandardMaterial({{
        color: 0xFFF3D4, emissive: 0xFFD98E, emissiveIntensity: 0.6, roughness: 0.2,
      }});
      const bareBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), bareBulbMat);
      bareBulb.position.set(0, 1.99, -0.35);
      bulbGroup.add(cord, socket, bareBulb);
      bulbGroup.visible = false;
      world.add(bulbGroup);

      // 2. Balcony Aluminum Sliding Doors + Track + Latch (Right Edge x = +2.08)
      const doorFrame = new THREE.Group();
      const trackTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 3.55), darkMetalMat);
      trackTop.position.set(2.08, 2.55, 0.02);
      const trackBot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 3.55), darkMetalMat);
      trackBot.position.set(2.08, 0.05, 0.02);
      doorFrame.add(trackTop, trackBot);
      for (const zPos of [-1.7, -0.02, 1.72]) {{
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.52, 0.09), darkMetalMat);
        mullion.position.set(2.08, 1.3, zPos);
        mullion.castShadow = true;
        doorFrame.add(mullion);
      }}
      const slidingGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.46, 3.4), glassMat);
      slidingGlass.position.set(2.08, 1.3, 0.01);
      doorFrame.add(slidingGlass);

      // Brass sliding door latch handle (target for Pin 3!)
      const latchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.07), brassMat);
      latchHandle.position.set(2.04, 1.15, 0.12);
      doorFrame.add(latchHandle);
      world.add(doorFrame);

      // Subtle KL city skyline silhouettes framed cleanly behind balcony glass
      const skylineGroup = new THREE.Group();
      const skyMat = new THREE.MeshStandardMaterial({{ color: 0x183832, emissive: 0x0E2420, roughness: 0.85 }});
      const towers = [[3.1, 1.35, -1.2, 0.5, 2.8, 0.5], [3.4, 1.55, -0.1, 0.55, 3.3, 0.55], [3.0, 1.15, 0.95, 0.45, 2.4, 0.45]];
      for (const [x, y, z, w, h, d] of towers) {{
        const tMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), skyMat);
        tMesh.position.set(x, y - 0.5, z);
        skylineGroup.add(tMesh);
      }}
      world.add(skylineGroup);

      // 3. Removable Show-Unit Layers ("The Extras Stay Behind")
      // 3a. Engineered oak overlay floor
      const oakOverlay = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.045, 3.55), oakFloorMat);
      oakOverlay.position.set(-0.02, 0.03, 0);
      oakOverlay.receiveShadow = true;
      world.add(oakOverlay);

      // 3b. Framed Mirror Wall on Left Wall
      const mirrorGroup = new THREE.Group();
      const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.9, 2.15), mirrorMat);
      mirrorGlass.position.set(-1.92, 1.32, 0.15);
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.02, 2.27), brassMat);
      mirrorFrame.position.set(-1.93, 1.32, 0.15);
      mirrorGroup.add(mirrorFrame, mirrorGlass);
      world.add(mirrorGroup);

      // 3c. Cove Ceiling Soffit + Glowing Amber LED perimeter
      const coveGroup = new THREE.Group();
      const soffit = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.18, 3.35), plasterWarmMat);
      soffit.position.set(-0.02, 2.52, -0.05);
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.05, 3.42), coveStripMat);
      ledStrip.position.set(-0.02, 2.46, -0.05);
      coveGroup.add(soffit, ledStrip);
      world.add(coveGroup);

      // 3d. Built-in Wardrobe + Walnut Fluted Feature Slats on Back Wall
      const wardrobeGroup = new THREE.Group();
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.25, 0.62), plasterWarmMat);
      cab.position.set(1.28, 1.15, -1.32);
      cab.castShadow = true;
      const cabSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.22, 0.64), darkMetalMat);
      cabSeam.position.set(1.28, 1.15, -1.31);
      wardrobeGroup.add(cab, cabSeam);
      for (let s = 0; s < 14; s++) {{
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.26, 0.08), walnutMat);
        slat.position.set(-1.72 + s * 0.16, 1.15, -1.62);
        slat.castShadow = true;
        wardrobeGroup.add(slat);
      }}
      world.add(wardrobeGroup);

      // 3e. Designer Sofa + Cushions + Coffee Table + Rug
      const furnitureGroup = new THREE.Group();
      const rug = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.02, 1.75), travertineMat);
      rug.position.set(-0.15, 0.06, 0.35);
      rug.receiveShadow = true;
      furnitureGroup.add(rug);

      const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.88), linenSofaMat);
      sofaBase.position.set(-0.62, 0.25, -0.58);
      sofaBase.castShadow = true;
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.44, 0.22), linenSofaMat);
      sofaBack.position.set(-0.62, 0.56, -0.92);
      sofaBack.castShadow = true;
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.88), linenSofaMat);
      armL.position.set(-1.45, 0.42, -0.58);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.88), linenSofaMat);
      armR.position.set(0.21, 0.42, -0.58);
      const pill1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), coralMat);
      pill1.position.set(-1.05, 0.54, -0.72); pill1.rotation.z = 0.12;
      const pill2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), coralMat);
      pill2.position.set(-0.18, 0.54, -0.72); pill2.rotation.z = -0.1;
      const coffeeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.34, 24), travertineMat);
      coffeeTable.position.set(-0.22, 0.24, 0.48);
      coffeeTable.castShadow = true;
      furnitureGroup.add(sofaBase, sofaBack, armL, armR, pill1, pill2, coffeeTable);
      world.add(furnitureGroup);

      // 4. Inspection 3D Beacons (Beat 3)
      function makeBeacon(colorHex, pos) {{
        const g = new THREE.Group();
        const pinMat = new THREE.MeshStandardMaterial({{
          color: colorHex, emissive: colorHex, emissiveIntensity: 0.8, roughness: 0.35,
          transparent: true, opacity: 1,
        }});
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.015, 0.55, 12), pinMat);
        stem.position.y = 0.32;
        const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), pinMat);
        head.position.y = 0.68;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.18, 0.28, 24),
          new THREE.MeshBasicMaterial({{ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }})
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.05;
        g.add(stem, head, ring);
        g.position.copy(pos);
        g.visible = false;
        world.add(g);
        return {{ g, head, ring, pinMat }};
      }}

      const pin1 = makeBeacon(0xF87947, new THREE.Vector3(0.88, 0.05, 0.92));   // hollow floor tile
      const pin2 = makeBeacon(0x8FD9B6, new THREE.Vector3(1.72, 0.28, 0.58));   // balcony water seal
      const pin3 = makeBeacon(0xFFAA78, new THREE.Vector3(1.80, 0.82, -0.12));  // door latch

      // 5. Bold Coral Drill/Hack Warning Frame + Crossbars on Back Concrete Wall (Beat 4)
      const hazardBox = new THREE.Group();
      const hazMat = new THREE.MeshStandardMaterial({{
        color: 0xF87947, emissive: 0xF87947, emissiveIntensity: 0.95, roughness: 0.35, transparent: true, opacity: 0.95,
      }});
      const hbTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.06, 0.06), hazMat); hbTop.position.set(0, 0.62, 0);
      const hbBot = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.06, 0.06), hazMat); hbBot.position.set(0, -0.62, 0);
      const hbL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.30, 0.06), hazMat); hbL.position.set(-0.80, 0, 0);
      const hbR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.30, 0.06), hazMat); hbR.position.set(0.80, 0, 0);
      const hbX1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.05), hazMat); hbX1.rotation.z = 0.64;
      const hbX2 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.05), hazMat); hbX2.rotation.z = -0.64;
      hazardBox.add(hbTop, hbBot, hbL, hbR, hbX1, hbX2);
      hazardBox.position.set(-0.35, 1.25, -1.62);
      hazardBox.visible = false;
      world.add(hazardBox);

      const hudModeTxt = document.getElementById("hud-mode-txt");
      const hudDot = document.getElementById("hud-dot");

      function draw(t) {{
        // Camera spline across 4 beats (clean centered cutaway framing)
        let camX = 5.9, camY = 4.55, camZ = 6.7;
        let lookX = 0.1, lookY = 0.78, lookZ = 0.05;
        let rotY = -0.06;

        if (t < {t2_start:.2f}) {{
          const k = smooth(0, {t2_start:.2f}, t);
          camX = lerp(5.9, 5.45, k);
          camY = lerp(4.55, 4.15, k);
          camZ = lerp(6.7, 6.2, k);
          lookY = lerp(0.78, 0.88, k);
          rotY = lerp(-0.06, 0.03, k);
        }} else if (t < {t3_start:.2f}) {{
          // Beat 2: Dive inward while show-unit fittings strip away
          const k = smooth({t2_start:.2f}, {t2_cement:.2f} + 0.35, t);
          camX = lerp(5.45, 4.75, k);
          camY = lerp(4.15, 3.65, k);
          camZ = lerp(6.2, 5.25, k);
          lookX = lerp(0.1, 0.18, k);
          lookY = lerp(0.88, 0.92, k);
          rotY = lerp(0.03, -0.04, k);
        }} else if (t < {t4_start:.2f}) {{
          // Beat 3: Clean corner dive showing ALL 3 pins (tile, seal, latch) vividly above bottom scrim
          const k = smooth({t3_start:.2f}, {t3_hollow:.2f} + 0.65, t);
          camX = lerp(4.75, 4.95, k);
          camY = lerp(3.65, 3.62, k);
          camZ = lerp(5.25, 5.45, k);
          lookX = lerp(0.18, 0.78, k);
          lookY = lerp(0.92, 0.68, k);
          lookZ = lerp(0.05, 0.32, k);
          rotY = lerp(-0.04, 0.12, k);
        }} else {{
          // Beat 4: Pull back cleanly to reveal bare shell + bright coral wall warning zone
          const k = smooth({t4_start:.2f}, {t4_warn:.2f} + 0.35, t);
          camX = lerp(4.95, 5.75, k);
          camY = lerp(3.62, 4.4, k);
          camZ = lerp(5.45, 6.5, k);
          lookX = lerp(0.78, 0.0, k);
          lookY = lerp(0.68, 0.92, k);
          lookZ = lerp(0.32, -0.1, k);
          rotY = lerp(0.12, 0.02, k);
        }}

        // Exit drop right before CLOSE
        const kExit = smooth({CLOSE - 0.36:.2f}, {CLOSE:.2f}, t);
        world.position.y = lerp(0, -5.5, kExit * kExit);
        world.rotation.y = rotY;
        camera.position.set(camX, camY, camZ);
        camera.lookAt(lookX, lookY, lookZ);

        // Strip-down transitions in Beat 2
        const kMirror = smooth({t2_mirror:.2f}, {t2_mirror + 0.55:.2f}, t);
        mirrorGroup.visible = kMirror < 0.98;
        mirrorGroup.position.y = lerp(0, 1.8, kMirror);
        mirrorMat.opacity = lerp(0.92, 0, kMirror);

        const kCove = smooth({t2_cove:.2f}, {t2_cove + 0.6:.2f}, t);
        coveGroup.visible = kCove < 0.98;
        coveGroup.position.y = lerp(0, 1.6, kCove);
        coveLight.intensity = lerp(4.2, 0.0, kCove);
        coveStripMat.emissiveIntensity = lerp(2.0, 0.0, kCove);
        bulbGroup.visible = kCove > 0.25;
        bareBulbLight.intensity = lerp(0.0, 1.9, smooth({t2_cove + 0.2:.2f}, {t2_cement:.2f}, t));

        const kWard = smooth({t2_ward:.2f}, {t2_ward + 0.65:.2f}, t);
        wardrobeGroup.visible = kWard < 0.98;
        wardrobeGroup.position.y = lerp(0, 2.2, kWard);
        wardrobeGroup.scale.y = lerp(1, 0.1, kWard);

        const kFurn = smooth({t2_ward + 0.15:.2f}, {t2_cement + 0.45:.2f}, t);
        furnitureGroup.visible = kFurn < 0.98;
        furnitureGroup.position.y = lerp(0, 1.8, kFurn);
        furnitureGroup.scale.setScalar(lerp(1, 0.05, kFurn));
        oakOverlay.visible = kFurn < 0.95;
        oakFloorMat.opacity = lerp(1, 0, kFurn);

        // Cool-to-warm key shift when handed over
        keyLight.intensity = lerp(2.1, 1.55, kCove);

        // Mode indicator text flips right as cove lights strip away
        if (t < {t2_cove:.2f}) {{
          hudModeTxt.textContent = "SHOW UNIT · FINISHED";
          hudDot.style.background = "{CORAL}";
        }} else if (t < {t3_start:.2f}) {{
          hudModeTxt.textContent = "VP HANDOVER · BARE SHELL";
          hudDot.style.background = "{MINT}";
        }} else if (t < {t4_start:.2f}) {{
          hudModeTxt.textContent = "DEFECT CHECK · 3 TARGETS";
          hudDot.style.background = "{CORAL}";
        }} else {{
          hudModeTxt.textContent = "PROTECT DEFECT WARRANTY";
          hudDot.style.background = "{PEACH}";
        }}

        // Defect Pins (Beat 3 & Beat 4)
        const showPins = t >= {t3_hollow - 0.1:.2f} && t < {t4_start + 0.3:.2f};
        function animPin(pin, tOn) {{
          if (!showPins || t < tOn) {{
            pin.g.visible = false;
            return;
          }}
          pin.g.visible = true;
          const k = smooth(tOn, tOn + 0.35, t);
          pin.g.scale.setScalar(k);
          pin.head.rotation.y = (t - tOn) * 1.8;
          const pulse = 1 + 0.18 * Math.sin((t - tOn) * 6.0);
          pin.ring.scale.setScalar(pulse);
        }}
        animPin(pin1, {t3_hollow:.2f});
        animPin(pin2, {t3_seal:.2f});
        animPin(pin3, {t3_latch:.2f});
        hollowTile.position.y = (showPins && t >= {t3_hollow:.2f}) ? 0.08 : 0.025;

        // Hazard zone frame in Beat 4
        const kHaz = smooth({t4_drill:.2f}, {t4_drill + 0.30:.2f}, t);
        if (t >= {t4_drill:.2f} && t < {CLOSE:.2f}) {{
          hazardBox.visible = true;
          hazMat.opacity = 0.92 * kHaz * (0.72 + 0.28 * Math.sin((t - {t4_drill:.2f}) * 7));
        }} else {{
          hazardBox.visible = false;
        }}

        renderer.render(scene, camera);
      }}

      // Compile shaders once before readiness so Chrome capture never stalls mid-flight
      await renderer.compileAsync(scene, camera);

      const tl = gsap.timeline({{ paused: true }});
      const driver = {{ _t: 0 }};
      Object.defineProperty(driver, "t", {{
        get: () => driver._t,
        set: (v) => {{
          driver._t = v;
          draw(v);
        }},
      }});
      tl.to(driver, {{ t: DUR, duration: DUR, ease: "none" }}, 0);

      // Synced HTML HUD chips & DLP banner
      tl.fromTo("#chip-1", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }}, {t3_hollow:.2f});
      tl.fromTo("#chip-2", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }}, {t3_seal:.2f});
      tl.fromTo("#chip-3", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }}, {t3_latch:.2f});
      tl.fromTo("#hud-dlp", {{ opacity: 0, y: 16 }}, {{ opacity: 1, y: 0, duration: 0.30, ease: "power2.out" }}, {t4_drill:.2f});
      tl.to("#hud-dlp, #hud-mode", {{ opacity: 0, duration: 0.20 }}, {CLOSE - 0.34:.2f});

      draw(0);
      window.__timelines["stage3d"] = tl;
    }})();
  </script>
</template>
"""
    return html


def heads_file() -> str:
    heads = [
        (0.0, LINES["vo02"], "SALES GALLERY · 3D VIEW", "The show unit looks huge.", "now strip the extras"),
        (LINES["vo02"], LINES["vo03"], "AT KEY HANDOVER", "The extras stay behind.", "you get bare cement"),
        (LINES["vo03"], LINES["vo04"], "INSPECT BEFORE RENOVATION", "Check 3 spots first.", "before calling contractors"),
        (LINES["vo04"], CLOSE, "DEFECT LIABILITY PERIOD", "Drill or hack too early", "and claims get tricky"),
    ]
    groups, js = [], []
    for i, (s, e, lbl, a, b) in enumerate(heads):
        groups.append(
            f'<div class="hg clip" id="h{i}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">'
            f'<div class="label">{lbl}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>'
        )
        if i > 0:
            js.append(f'words("#h{i}", {s + 0.04:.2f});')
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .hg {{ position: absolute; left: 120px; top: 292px; width: 740px; }}
    .label {{ font: 500 28px Outfit; letter-spacing: .12em; color: {PEACH}; text-transform: uppercase; }}
    .a {{ margin-top: 6px; font: 600 58px/1.05 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 48px/1.12 Gelasio; color: {PEACH}; margin-top: 4px; }}
  </style>
  <div id="root" data-composition-id="heads" data-width="{W}" data-height="{H}">
    {''.join(groups)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const words = (sel, t, gap = 0.06) => tl.fromTo(sel + " .hw", {{ opacity: 0, filter: "blur(10px)" }},
      {{ opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out", stagger: gap }}, t);
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["heads"] = tl;
  </script>
</template>
"""


def close_file() -> str:
    t_comment = max(0.16, round(at("vo05", "Comment") - CLOSE, 2))
    t_keys = max(0.50, round(at("vo05", "KEYS") - CLOSE, 2))
    t_logo = round(t_keys + 0.45, 2)
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {FONTS}
    .ground {{ position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, {FOREST} 0%, {STUDIO_BG} 82%); }}
    .hw {{ display: inline-block; }}
    .label {{ position: absolute; left: 120px; top: 292px; font: 500 28px Outfit; letter-spacing: .12em; color: {PEACH}; text-transform: uppercase; }}
    .head {{ position: absolute; left: 120px; top: 340px; width: 740px; }}
    .a {{ font: 600 62px/1.04 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 50px/1.12 Gelasio; color: {PEACH}; margin-top: 6px; }}
    .bullets {{ position: absolute; left: 120px; top: 530px; width: 740px; font: 500 32px/1.55 Outfit; color: {IVORY}; }}
    .li-1 {{ color: {CORAL}; }}
    .li-2 {{ color: {MINT}; }}
    .li-3 {{ color: {PEACH}; }}
    .li-note {{ color: {MUTED}; margin-top: 6px; font-size: 28px; }}
    .cta-box {{ position: absolute; left: 120px; top: 775px; width: 740px; height: 146px; background: {CORAL};
                border-radius: 6px; padding: 18px 28px; display: flex; flex-direction: column; justify-content: center;
                clip-path: inset(-10% 100% -10% 0); }}
    .cta-main {{ font: 600 52px/1.05 Outfit; color: {FOREST}; }}
    .cta-sub {{ font: 500 28px/1.2 Outfit; color: {FOREST}; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="{W}" data-height="{H}">
    <div class="ground"></div>
    <div class="label">BEFORE YOUR KEYS</div>
    <div class="head" id="c-head">
      <div class="a">Inspect before you drill.</div>
      <div class="b">{sp("Protect your defect window.")}</div>
    </div>
    <div class="bullets">
      <div class="li li-1">1. Tap hollow floor tiles corner to corner</div>
      <div class="li li-2">2. Test balcony track and water seals</div>
      <div class="li li-3">3. Check window, door, and latch alignment</div>
      <div class="li li-note">Guide only · Check your SPA defect terms</div>
    </div>
    <div class="cta-box" id="c-cta">
      <div class="cta-main" id="c-ctat">Comment "KEYS"</div>
      <div class="cta-sub">Get our 1-page defect checklist</div>
    </div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:120px;top:960px;width:420px;height:84px;opacity:0" alt="Senang Homes"/>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const words = (sel, t, gap = 0.06) => tl.fromTo(sel + " .hw", {{ opacity: 0, filter: "blur(10px)" }},
      {{ opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out", stagger: gap }}, t);
    const reveal = (sel, t, d = 0.40) => tl.fromTo(sel, {{ clipPath: "inset(-10% 100% -10% 0)" }},
      {{ clipPath: "inset(-10% -4% -10% 0)", duration: d, ease: "power2.inOut" }}, t);
    const pulse = (sel, t, s = 1.07) => tl.fromTo(sel, {{ scale: 1 }},
      {{ keyframes: [{{ scale: s, duration: 0.13, ease: "power2.out" }}, {{ scale: 1, duration: 0.28, ease: "power2.inOut" }}], immediateRender: false }}, t);

    words("#c-head .b", 0.04);
    tl.fromTo(".bullets .li", {{ opacity: 0, x: -24 }}, {{ opacity: 1, x: 0, duration: 0.32, ease: "expo.out", stagger: 0.12 }}, 0.18);
    reveal("#c-cta", {t_comment:.2f}, 0.36);
    pulse("#c-ctat", {t_keys:.2f}, 1.07);
    tl.fromTo("#c-logo", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.42, ease: "expo.out" }}, {t_logo:.2f});
    window.__timelines["close"] = tl;
  </script>
</template>
"""


def caption_groups():
    groups = []
    for vid in IDS:
        s = LINES[vid]
        words = WORDS[vid]
        cur = []
        for i, w in enumerate(words):
            text = w["text"]
            cur.append((text, s + w["start"], s + w["end"]))
            nxt = words[i + 1] if i + 1 < len(words) else None
            pause = nxt is not None and nxt["start"] - w["end"] >= 0.15
            if (text[-1] in ".?!:," and len(cur) >= 2) or len(cur) == 4 or pause or nxt is None:
                if len(cur) == 1 and groups and groups[-1][2][-1][2] > s:
                    prev = groups.pop()
                    cur = prev[2] + cur
                groups.append((cur[0][1], cur[-1][2], cur))
                cur = []
    return groups


def captions_file() -> str:
    groups = caption_groups()
    html, js = [], []
    for gi, (gs, ge, words) in enumerate(groups):
        end = max(ge + 0.14, gs + 0.65)
        if gi + 1 < len(groups):
            end = min(end, groups[gi + 1][0])
        spans = "".join(f'<span class="w" id="cw{gi}-{wi}">{t}</span> ' for wi, (t, _, _) in enumerate(words))
        html.append(f'<div class="g clip" id="cg{gi}" data-start="{gs:.2f}" data-duration="{end - gs:.2f}" data-track-index="0">{spans.strip()}</div>')
        for wi, (_, ws, _) in enumerate(words):
            next_ws = words[wi + 1][1] if wi + 1 < len(words) else end
            js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{PEACH}" }}, {ws:.2f});')
            js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{IVORY}" }}, {min(end, next_ws):.2f});')
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .g {{ position: absolute; left: 118px; width: 650px; top: 1104px; text-align: center; font: 600 40px/1.16 Outfit; color: {IVORY}; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
    {chr(10).join('    ' + h for h in html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""


def index_file() -> str:
    sfx = [
        (at("vo01", "keys"), "pop", 0.22, 0.40),
        (at("vo02", "Mirrors"), "whoosh-short", 0.22, 0.57),
        (at("vo02", "cove"), "click-soft", 0.24, 0.36),
        (at("vo02", "wardrobes"), "whoosh-cinematic", 0.24, 0.85),
        (at("vo02", "bare"), "impact-bass-1", 0.26, 1.15),
        (LINES["vo03"], "whoosh-short", 0.20, 0.57),
        (at("vo03", "Hollow"), "pop", 0.26, 0.40),
        (at("vo03", "balcony"), "pop", 0.26, 0.40),
        (at("vo03", "door"), "pop", 0.26, 0.40),
        (at("vo04", "Drill"), "click-soft", 0.25, 0.36),
        (CLOSE, "whoosh", 0.22, 0.57),
        (at("vo05", "KEYS"), "impact-bass-2", 0.26, 1.40),
    ]
    hosts = [
        f'      <div id="stage3d" data-composition-id="stage3d" data-composition-src="compositions/stage3d.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
        f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>',
        f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{CLOSE:.2f}" data-duration="{FILM - CLOSE:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:2"></div>',
        f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{FILM}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>',
    ]
    audio = [
        f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.13" data-fade-in="0.25" data-fade-out="2.0"></audio>'
    ]
    for i, vid in enumerate(IDS):
        audio.append(f'      <audio id="{vid}" class="clip" src="assets/vo/{vid}.wav" data-start="{LINES[vid]:.2f}" data-track-index="{10 + i}" data-volume="1"></audio>')
    for i, (ts, name, vol, dur) in enumerate(sfx):
        audio.append(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{name}.mp3" data-start="{ts:.2f}" data-duration="{dur:.2f}" data-track-index="{30 + i}" data-volume="{vol}"></audio>')

    vars_json = json.dumps([
        {"id": "color-ground", "type": "color", "label": "Studio Background", "default": STUDIO_BG},
        {"id": "color-ink", "type": "color", "label": "Text", "default": IVORY},
        {"id": "color-accent", "type": "color", "label": "Accent", "default": CORAL},
        {"id": "font-display", "type": "string", "label": "Display font", "default": "Outfit"},
    ])
    return f"""<!doctype html>
<html lang="en" data-composition-variables='{vars_json}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {{
        --color-ground: {STUDIO_BG};
        --color-ink: {IVORY};
        --color-accent: {CORAL};
        --font-display: "Outfit", sans-serif;
      }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: var(--color-ground); }}
      #root {{ position: relative; width: 100%; height: 100%; background: var(--color-ground); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="{W}" data-height="{H}">
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


if __name__ == "__main__":
    COMP.mkdir(exist_ok=True)
    (COMP / "stage3d.html").write_text(stage3d_file(), encoding="utf-8")
    (COMP / "heads.html").write_text(heads_file(), encoding="utf-8")
    (COMP / "close.html").write_text(close_file(), encoding="utf-8")
    (COMP / "captions.html").write_text(captions_file(), encoding="utf-8")
    (ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"Built show-unit-vs-handover: FILM={FILM}s, CLOSE={CLOSE}s, captions={len(caption_groups())}")
