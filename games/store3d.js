// 喵喵便利商店 3D 建設空間
// 直接複製「AI 辦公室」原程式碼改：自寫軌道相機（clamp/apply/reset/pan/pointer/wheel/fit）、
// mat/box/cyl 工廠、makeWoodTexture 厚地板 15x11、北牆＋西牆三窗、glass/beams/glow 光束光斑、
// sign/menu Canvas 紋理、register/storage/pastryCase/espresso/table/plant 家具拼法、
// 吊燈、hemi/sun/moon + KEYS/applyLighting 日夜光影（改台灣時間）。
// Three.js 以 dynamic import 從 jsdelivr 載入（CSP 已放行該路徑）。
(function () {
  'use strict';
  var THREE = null, cur = null;
  function loadThree() {
    if (THREE) return Promise.resolve(THREE);
    return import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
      .then(function (m) { THREE = m; return m; });
  }

  // layout x/y% <-> 地板世界座標。擴充店面是真的擴大：地板/牆面依等級重建為更大面積
  // （木紋重複數隨面積增加、窗戶加扇、招牌菜單維持原尺寸），不整組 scale 拉伸。
  var ROOM_DIMS = [[15, 11], [17.5, 12.8], [20, 14.6], [22.5, 16.4], [25, 18.2]]; // Lv1..5 [寬, 深]
  var roomW = ROOM_DIMS[0][0], roomD = ROOM_DIMS[0][1];
  var roomScale = 1; // 僅供相機距離/平移範圍參考（= roomW / 15）
  function toWorld(x, y) { return { x: (x / 100 - 0.5) * (roomW - 1.6), z: (y / 100 - 0.5) * (roomD - 1.6) }; }
  function toLayout(wx, wz) {
    return {
      x: Math.round(Math.min(96, Math.max(4, (wx / (roomW - 1.6) + 0.5) * 100)) * 2) / 2,
      y: Math.round(Math.min(97, Math.max(6, (wz / (roomD - 1.6) + 0.5) * 100)) * 2) / 2
    };
  }

  function mount(container, opts) {
    opts = opts || {};
    if (cur) cur.unmount();
    return loadThree().then(function () { return build(container, opts); });
  }

  function build(container, opts) {
    var winListeners = [];
    function addWin(type, fn) { window.addEventListener(type, fn); winListeners.push([type, fn]); }
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ═══════════ 基本設定（辦公室原碼，尺寸改容器） ═══════════ */
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(50, container.clientWidth), Math.max(50, container.clientHeight));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
    container.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9fc6e8);
    var camera = new THREE.PerspectiveCamera(38,
      Math.max(50, container.clientWidth) / Math.max(50, container.clientHeight), 0.1, 300);

    /* ═══════════ 相機控制：旋轉＋平移＋縮放（辦公室原碼） ═══════════ */
      var camTarget = new THREE.Vector3(0, 0.4, -0.3);
      var CAM_HOME = { az: 0.78, pol: 0.92, dist: 18.5, tx: 0, ty: 0.4, tz: -0.3 };
      var camAz = CAM_HOME.az;
      var camPol = CAM_HOME.pol;
      var camDist = CAM_HOME.dist * roomScale;
      var AZ_MIN = 0.02, AZ_MAX = 1.62;
      var POL_MIN = 0.32, POL_MAX = 1.28;
      var DIST_MIN = 12, DIST_MAX = 55;
      function clampCam() {
        camAz = Math.max(AZ_MIN, Math.min(AZ_MAX, camAz));
        camPol = Math.max(POL_MIN, Math.min(POL_MAX, camPol));
        camDist = Math.max(DIST_MIN, Math.min(DIST_MAX, camDist));
        // 平移範圍鎖在店面附近，避免把畫面拖到找不到店
        camTarget.x = Math.max(-5.5 * roomScale, Math.min(5.5 * roomScale, camTarget.x));
        camTarget.z = Math.max(-4.2 * roomScale, Math.min(4.8 * roomScale, camTarget.z));
        camTarget.y = CAM_HOME.ty;
      }
      function applyCamera() {
        clampCam();
        // 直式畫面較窄：拉遠有效距離讓整間店入鏡，但不改動 camDist 本身
        var fit = 1;
        if (camera.aspect < 1) fit = Math.min(1.55, Math.pow(1 / camera.aspect, 0.55));
        var d = camDist * fit;
        var sp = Math.sin(camPol), y = Math.cos(camPol);
        camera.position.set(
          camTarget.x + d * sp * Math.sin(camAz),
          camTarget.y + d * y,
          camTarget.z + d * sp * Math.cos(camAz)
        );
        camera.lookAt(camTarget);
      }
      function resetView() {
        camAz = CAM_HOME.az;
        camPol = CAM_HOME.pol;
        camDist = CAM_HOME.dist * roomScale;
        camTarget.set(CAM_HOME.tx, CAM_HOME.ty, CAM_HOME.tz);
        applyCamera();
      }
      applyCamera();

      function panBy(dxPx, dyPx) {
        var s = camDist * 0.0016;
        var rx = Math.cos(camAz), rz = -Math.sin(camAz);   // 畫面右方（地面投影）
        var fx = -Math.sin(camAz), fz = -Math.cos(camAz);  // 畫面遠方（地面投影）
        camTarget.x += (-dxPx * rx + dyPx * fx) * s;
        camTarget.z += (-dxPx * rz + dyPx * fz) * s;
        clampCam();
      }
      var pointers = {};
      var pinchDist = 0;
      var pinchMid = null;
      var panPointerId = null; // 以右鍵／中鍵／Shift 開始的那隻指標改為平移
      var el = renderer.domElement;
      function clearPointers() {
        pointers = {};
        pinchDist = 0;
        pinchMid = null;
        panPointerId = null;
      }
      el.addEventListener('pointerdown', function (e) {
        if (furnPointerDown(e)) return; // 布置模式拖家具／營業模式點收銀台貨架：不進相機拖曳
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* capture 失敗不影響拖曳追蹤 */ }
        if (e.button === 1 || e.button === 2 || e.shiftKey) panPointerId = e.pointerId;
        var ids = Object.keys(pointers);
        if (ids.length === 2) {
          var a = pointers[ids[0]], b = pointers[ids[1]];
          pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
          pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }
      });
      el.addEventListener('pointermove', function (e) {
        if (furnPointerMove(e)) return;
        if (!pointers[e.pointerId]) return;
        var prev = pointers[e.pointerId];
        var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pointers);
        if (ids.length === 2) {
          var a = pointers[ids[0]], b = pointers[ids[1]];
          var d = Math.hypot(a.x - b.x, a.y - b.y);
          var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          if (pinchDist > 0 && d > 0) {
            camDist = Math.max(DIST_MIN, Math.min(DIST_MAX, camDist * pinchDist / d));
          }
          if (pinchMid) panBy(mid.x - pinchMid.x, mid.y - pinchMid.y); // 雙指拖移＝平移
          pinchDist = d;
          pinchMid = mid;
        } else if (ids.length === 1) {
          if (e.pointerId === panPointerId || (e.buttons & 6)) {
            panBy(dx, dy);
          } else {
            camAz -= dx * 0.0052;
            camPol -= dy * 0.0042;
          }
        }
        applyCamera();
      });
      function endPointer(e) {
        furnPointerUp(e);
        if (e.pointerId != null) delete pointers[e.pointerId];
        if (e.pointerId === panPointerId) panPointerId = null;
        pinchDist = 0;
        pinchMid = null;
      }
      el.addEventListener('pointerup', endPointer);
      el.addEventListener('pointercancel', endPointer);
      el.addEventListener('lostpointercapture', endPointer);
      // 視窗層級再清一次：指標在畫布外放開也不會殘留幽靈指標
      addWin('pointerup', endPointer);
      addWin('pointercancel', endPointer);
      addWin('blur', clearPointers);
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('dblclick', resetView);
      el.addEventListener('wheel', function (e) {
        e.preventDefault();
        camDist = Math.max(DIST_MIN, Math.min(DIST_MAX, camDist * (1 + Math.sign(e.deltaY) * 0.08)));
        applyCamera();
      }, { passive: false });
      /* 重置視角改由 Store3D.resetView 提供 */
      function fitCamera() {
        var w = Math.max(50, container.clientWidth), h = Math.max(50, container.clientHeight);
        camera.aspect = w / h;
        camera.fov = camera.aspect < 1 ? 55 : 38; // 直式加寬垂直視角，店面左右不被裁掉
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        applyCamera();
      }
      addWin('resize', fitCamera);
      addWin('orientationchange', fitCamera);


    /* ═══════════ 家具拖曳／點選（raycast 地板；拖家具時不轉相機） ═══════════ */
    var state = { mode: 'open', selId: null, layout: [], cats: [] };
    var furnGroup = new THREE.Group(); scene.add(furnGroup);
    var catGroup = new THREE.Group(); scene.add(catGroup);
    var furnById = {}, catByKey = {};
    var raycaster = new THREE.Raycaster();
    var floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    var dragFurn = null, tapCand = null;
    function ndc(e) {
      var r = renderer.domElement.getBoundingClientRect();
      return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1);
    }
    function floorPoint(e) {
      raycaster.setFromCamera(ndc(e), camera);
      var p = new THREE.Vector3();
      return raycaster.ray.intersectPlane(floorPlane, p) ? p : null;
    }
    function pickFurn(e) {
      raycaster.setFromCamera(ndc(e), camera);
      var hits = raycaster.intersectObjects(furnGroup.children, true);
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object;
        while (o && !o.userData.furnId) o = o.parent;
        if (o) return o;
      }
      return null;
    }
    function furnPointerDown(e) {
      if (e.button === 1 || e.button === 2 || e.shiftKey) return false; // 平移照辦公室原碼
      var hit = pickFurn(e);
      if (state.mode === 'arrange') {
        if (!hit) { tapCand = { type: 'floor', x: e.clientX, y: e.clientY }; return false; }
        var fp = floorPoint(e); if (!fp) return false;
        dragFurn = { id: hit.userData.furnId, pointerId: e.pointerId,
          dx: hit.position.x - fp.x, dz: hit.position.z - fp.z, moved: false };
        try { renderer.domElement.setPointerCapture(e.pointerId); } catch (err) {}
        if (opts.onSelect) opts.onSelect(dragFurn.id);
        return true;
      }
      if (hit) tapCand = { type: hit.userData.furnType, id: hit.userData.furnId, x: e.clientX, y: e.clientY };
      return false;
    }
    function furnPointerMove(e) {
      if (!dragFurn || e.pointerId !== dragFurn.pointerId) return false;
      var fp = floorPoint(e); if (!fp) return true;
      var g = furnById[dragFurn.id]; if (!g) return true;
      g.position.x = Math.max(-(roomW / 2 - 0.8), Math.min(roomW / 2 - 0.8, fp.x + dragFurn.dx));
      g.position.z = Math.max(-(roomD / 2 - 0.8), Math.min(roomD / 2 - 0.8, fp.z + dragFurn.dz));
      dragFurn.moved = true;
      var lp = toLayout(g.position.x, g.position.z);
      if (opts.onDrag) opts.onDrag(dragFurn.id, lp.x, lp.y, 'move');
      return true;
    }
    function furnPointerUp(e) {
      if (dragFurn && e.pointerId === dragFurn.pointerId) {
        var g = furnById[dragFurn.id];
        if (g && opts.onDrag) {
          var lp = toLayout(g.position.x, g.position.z);
          opts.onDrag(dragFurn.id, lp.x, lp.y, 'end');
        }
        dragFurn = null;
        return;
      }
      if (tapCand && e.clientX != null &&
          Math.hypot(e.clientX - tapCand.x, e.clientY - tapCand.y) < 9) {
        if (tapCand.type === 'floor') { if (opts.onSelect) opts.onSelect(null); }
        else if (opts.onTap) opts.onTap(tapCand.type, tapCand.id);
      }
      tapCand = null;
    }

    /* ═══════════ 材質工具（辦公室原碼） ═══════════ */
      function mat(color, rough, metal) {
        return new THREE.MeshStandardMaterial({
          color: color,
          roughness: rough == null ? 0.85 : rough,
          metalness: metal == null ? 0 : metal
        });
      }
      function box(w, h, d, material, x, y, z, parent, shadow) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        m.position.set(x, y, z);
        if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
        (parent || scene).add(m);
        return m;
      }
      function cyl(rt, rb, h, material, x, y, z, parent, seg) {
        var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 20), material);
        m.position.set(x, y, z);
        m.castShadow = true; m.receiveShadow = true;
        (parent || scene).add(m);
        return m;
      }

    var PINK = 0xf0708d, PINK_D = 0xc94f6d, CREAM = 0xf2ecdf, WOOD = 0xb07a45, WOOD_D = 0x8a5a2e;
    var PK_COLS = [0xf28b82, 0xfbbc04, 0x7fc97f, 0x6ec3df, 0xb388eb, 0xef6f9c, 0xffd166, 0x57a773];

    /* ═══════════ 地板：木紋（辦公室原碼） ═══════════ */
      function makeWoodTexture() {
        var c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        var g = c.getContext('2d');
        var rows = 8, rh = 512 / rows;
        for (var r = 0; r < rows; r++) {
          var base = 168 + Math.floor(Math.random() * 26) - 13;
          g.fillStyle = 'rgb(' + (base + 22) + ',' + Math.floor(base * 0.72) + ',' + Math.floor(base * 0.44) + ')';
          g.fillRect(0, r * rh, 512, rh);
          g.strokeStyle = 'rgba(120,74,36,0.35)';
          g.lineWidth = 1.4;
          for (var i = 0; i < 5; i++) {
            g.beginPath();
            var yy = r * rh + 6 + Math.random() * (rh - 12);
            g.moveTo(0, yy);
            for (var x = 0; x <= 512; x += 64) {
              g.lineTo(x, yy + Math.sin(x * 0.02 + r) * 2.2);
            }
            g.stroke();
          }
          g.fillStyle = 'rgba(96,56,26,0.85)';
          g.fillRect(0, r * rh, 512, 2);
          var seam = ((r * 197) % 380) + 40;
          g.fillRect(seam, r * rh, 2, rh);
        }
        var tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2.2, 1.6);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        return tex;
      }
      var floorTex = makeWoodTexture();
      var floorMat = new THREE.MeshStandardMaterial({
        map: floorTex, roughness: 0.75, metalness: 0
      });
      var floor = box(roomW, 0.3, roomD, floorMat, 0, -0.15, 0, scene, false);
      floor.receiveShadow = true;
      var floorBase = box(roomW + 0.4, 0.5, roomD + 0.4, mat(0x9a6274, 0.9), 0, -0.42, 0, scene, false);
      var groundPlane = new THREE.Mesh(
        new THREE.CircleGeometry(60, 40),
        new THREE.MeshStandardMaterial({ color: 0x2c3e55, roughness: 1 })
      );
      groundPlane.rotation.x = -Math.PI / 2;
      groundPlane.position.y = -0.72;
      scene.add(groundPlane);


    /* ═══════════ 牆面（北牆整面＋西牆三窗，辦公室原碼） ═══════════ */
      var wallMatIn = mat(0xf2ecdf, 0.95);
      var WALL_H = 4.4, WALL_T = 0.3;
      var northWall = box(roomW, WALL_H, WALL_T, wallMatIn, 0, WALL_H / 2, -roomD / 2); // 北牆：菜單牆

      var westWindows = [];
      var skyMat = new THREE.MeshBasicMaterial({ color: 0xbfdcf5 });
      var skyWest = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), skyMat);
      skyWest.rotation.y = Math.PI / 2;
      scene.add(skyWest);
      var skyNorth = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), skyMat);
      scene.add(skyNorth);
      var glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xcfe8ff, transparent: true, opacity: 0.16,
        roughness: 0.08, metalness: 0, depthWrite: false
      });
      var beamMat = new THREE.MeshBasicMaterial({
        color: 0xffdf9e, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
        side: THREE.DoubleSide, fog: false
      });
      var westGroup = new THREE.Group(); scene.add(westGroup);
      var beamGroup = new THREE.Group(); scene.add(beamGroup);
      // 西牆依店深重建：牆變長、窗戶加扇（窗尺寸固定 2.1，不拉伸）
      function buildWestWall() {
        [westGroup, beamGroup].forEach(function (grp) {
          grp.children.slice().forEach(function (o) {
            grp.remove(o);
            o.traverse(function (n) { if (n.geometry) n.geometry.dispose(); });
          });
        });
        var x = -roomW / 2;
        var nWin = Math.max(3, Math.round(roomD / 3.6));
        var wins = [];
        for (var i = 0; i < nWin; i++) wins.push((i - (nWin - 1) / 2) * 3.4);
        westWindows = wins.slice();
        var segs = [], cursor = -roomD / 2;
        wins.forEach(function (zc) { segs.push([cursor, zc - 1.05]); cursor = zc + 1.05; });
        segs.push([cursor, roomD / 2]);
        segs.forEach(function (sg) {
          var len = sg[1] - sg[0];
          if (len <= 0.01) return;
          box(WALL_T, WALL_H, len, wallMatIn, x, WALL_H / 2, (sg[0] + sg[1]) / 2, westGroup);
        });
        wins.forEach(function (zc) {
          box(WALL_T, 1.35, 2.1, wallMatIn, x, 0.675, zc, westGroup);
          box(WALL_T, 0.75, 2.1, wallMatIn, x, 4.025, zc, westGroup);
          box(0.36, 0.1, 2.2, mat(0x6b4f35, 0.7), x, 1.33, zc, westGroup);
          box(0.36, 0.1, 2.2, mat(0x6b4f35, 0.7), x, 3.67, zc, westGroup);
          box(0.36, 2.4, 0.09, mat(0x6b4f35, 0.7), x, 2.5, zc, westGroup);
          var gp = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.3), glassMat);
          gp.position.set(x, 2.5, zc);
          gp.rotation.y = Math.PI / 2;
          gp.renderOrder = 5;
          westGroup.add(gp);
          var beamLen = roomW * 0.72;
          var geo = new THREE.PlaneGeometry(beamLen, 2.15);
          geo.translate(beamLen / 2, 0, 0);
          var beam = new THREE.Mesh(geo, beamMat);
          beam.rotation.x = -Math.PI / 2;
          beam.renderOrder = 8;
          var holder = new THREE.Group();
          holder.position.set(x + 0.15, 3.1, zc);
          holder.add(beam);
          holder.rotation.z = -0.5;
          beamGroup.add(holder);
        });
        skyWest.position.set(-roomW / 2 - 3.5, 5, 0);
        skyNorth.position.set(0, 5, -roomD / 2 - 4);
      }
      buildWestWall();


    /* ═══════════ 陽光光束與地板光斑（辦公室原碼） ═══════════ */
      function makeGlowTexture() {
        var c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        var g = c.getContext('2d');
        var grad = g.createRadialGradient(128, 128, 8, 128, 128, 126);
        grad.addColorStop(0, 'rgba(255,225,160,0.9)');
        grad.addColorStop(0.55, 'rgba(255,205,120,0.38)');
        grad.addColorStop(1, 'rgba(255,200,110,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 256, 256);
        var t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      }
      var patchMat = new THREE.MeshBasicMaterial({
        map: makeGlowTexture(), transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      var sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 7.6), patchMat);
      sunPatch.rotation.x = -Math.PI / 2;
      sunPatch.position.set(-1.5, 0.02, 0);
      sunPatch.renderOrder = 3;
      scene.add(sunPatch);

    /* ═══════════ 招牌／菜單 Canvas 紋理（辦公室原碼，改粉色系） ═══════════ */
      function makeSignTexture(text, sub) {
        var c = document.createElement('canvas');
        c.width = 512; c.height = 160;
        var g = c.getContext('2d');
        g.fillStyle = '#f0708d';
        g.fillRect(0, 0, 512, 160);
        g.fillStyle = '#ffffff';
        g.textAlign = 'center';
        g.font = 'bold 62px "PingFang TC","Microsoft JhengHei",sans-serif';
        g.fillText(text, 256, sub ? 78 : 102);
        if (sub) {
          g.font = '26px sans-serif';
          g.fillStyle = 'rgba(255,255,255,0.85)';
          g.fillText(sub, 256, 126);
        }
        var t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }
      function addSign(text, sub, w, x, y, z, parent) {
        var m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, w * 160 / 512),
          new THREE.MeshBasicMaterial({ map: makeSignTexture(text, sub), side: THREE.DoubleSide })
        );
        m.position.set(x, y, z);
        (parent || scene).add(m);
        return m;
      }
      function makeTextTexture(text, fontPx, color, spacing) {
        var c = document.createElement('canvas');
        c.width = 1024; c.height = 128;
        var g = c.getContext('2d');
        g.clearRect(0, 0, 1024, 128);
        g.fillStyle = color;
        g.textAlign = 'center';
        g.font = 'bold ' + fontPx + 'px sans-serif';
        try { g.letterSpacing = spacing || '0px'; } catch (e) {}
        g.fillText(text, 512, 92);
        var t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }

      function makeMenuTexture(title, items) {
        var c = document.createElement('canvas');
        c.width = 512; c.height = 320;
        var g = c.getContext('2d');
        g.fillStyle = '#6b4256';
        g.fillRect(0, 0, 512, 320);
        g.strokeStyle = '#ffb4c8';
        g.lineWidth = 4;
        g.strokeRect(10, 10, 492, 300);
        g.fillStyle = '#ffffff';
        g.textAlign = 'left';
        g.font = 'bold 40px "PingFang TC","Microsoft JhengHei",sans-serif';
        g.fillText(title, 36, 62);
        g.fillStyle = '#ffb4c8';
        g.fillRect(36, 80, 440, 3);
        g.font = '30px "PingFang TC","Microsoft JhengHei",sans-serif';
        items.forEach(function (it, i) {
          var y = 128 + i * 40;
          g.fillStyle = '#f2ecdf';
          g.fillText(it[0], 36, y);
          g.textAlign = 'right';
          g.fillStyle = '#ffd9a0';
          g.fillText('$' + it[1], 476, y);
          g.textAlign = 'left';
        });
        var t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }

    /* ═══════════ 北牆品牌帶＋價目牆＋貓掌標誌（辦公室品牌帶/菜單牆改） ═══════════ */
    var northGroup = new THREE.Group(); scene.add(northGroup);
    var brandBand = box(roomW, 0.78, 0.06, mat(PINK, 0.7), 0, 3.98, 0.18, northGroup, false);
    var brandText = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 0.95),
      new THREE.MeshBasicMaterial({ map: makeTextTexture('喵喵便利商店', 72, '#ffffff', '12px'), transparent: true })
    );
    brandText.position.set(0, 3.98, 0.22);
    northGroup.add(brandText);
    // 「今日上架／貓咪最愛／店內服務」看版與貓掌 logo 招牌已移除（北牆只留品牌帶）
    northGroup.position.z = -roomD / 2;
    // 入口（南側開放正面）：門框＋歡迎招牌（辦公室 entrance 改；尺寸固定，隨店深移到新正面）
    var entranceGroup = new THREE.Group(); scene.add(entranceGroup);
    box(1.7, 0.04, 0.9, mat(PINK_D, 0.95), -2.2, 0.02, -0.65, entranceGroup, false).receiveShadow = true;
    box(0.14, 2.6, 0.14, mat(PINK, 0.7), -3.15, 1.3, -0.15, entranceGroup);
    box(0.14, 2.6, 0.14, mat(PINK, 0.7), -1.25, 1.3, -0.15, entranceGroup);
    box(2.1, 0.16, 0.16, mat(PINK, 0.7), -2.2, 2.62, -0.15, entranceGroup);
    addSign('歡迎光臨', 'MEOW 24H', 1.7, -2.2, 2.28, -0.2, entranceGroup);
    entranceGroup.position.z = roomD / 2;

    /* ═══════════ 家具工廠：辦公室 register/storage/pastry/espresso/table/plant 原碼改 ═══════════ */
      function makeEspressoMachine(x, parent, y, z) {
        var g = new THREE.Group();
        g.position.set(x, y == null ? 0.98 : y, z == null ? -5.02 : z);
        (parent || scene).add(g);
        var steel = mat(0x9aa4b2, 0.3, 0.7);
        var dark = mat(0x23272e, 0.4, 0.5);
        box(0.95, 0.52, 0.58, dark, 0, 0.3, 0, g);
        box(0.99, 0.07, 0.62, steel, 0, 0.6, 0, g);            // 頂部置杯盤
        box(0.86, 0.05, 0.34, steel, 0, 0.03, 0.36, g);         // 滴水盤
        [-0.23, 0.23].forEach(function (hx) {
          box(0.13, 0.11, 0.1, steel, hx, 0.34, 0.32, g);       // 沖煮頭
          var handle = box(0.3, 0.045, 0.045, mat(0x191919, 0.5), hx + 0.14, 0.28, 0.34, g);
          handle.rotation.z = -0.25;                            // 把手
          cyl(0.055, 0.055, 0.05, mat(0xe8e2d4, 0.4), hx, 0.2, 0.36, g); // 杯子
        });
        var wand = cyl(0.02, 0.02, 0.34, steel, 0.56, 0.22, 0.2, g);
        wand.rotation.z = 0.5;                                  // 蒸氣棒
        box(0.07, 0.07, 0.03, new THREE.MeshBasicMaterial({ color: 0xff5d4d }), -0.38, 0.47, 0.3, g, false); // 電源燈
        // 頂部備用杯
        [-0.28, 0, 0.28].forEach(function (cx) {
          cyl(0.05, 0.04, 0.09, mat(0xffffff, 0.4), cx, 0.68, 0, g);
        });
        return g;
      }
      function makeCupMesh() {
        var g = new THREE.Group();
        cyl(0.055, 0.042, 0.15, mat(0xffffff, 0.4), 0, 0.075, 0, g);
        cyl(0.057, 0.05, 0.05, mat(0xf0708d, 0.5), 0, 0.07, 0, g);   // 綠色杯套
        cyl(0.058, 0.058, 0.025, mat(0xe8e2d4, 0.4), 0, 0.16, 0, g); // 杯蓋
        return g;
      }

      function plant(x, z, s, parent) {
        var g = new THREE.Group();
        g.position.set(x, 0, z);
        g.scale.setScalar(s || 1);
        (parent || scene).add(g);
        box(0.42, 0.4, 0.42, mat(0x3a3f45, 0.85), 0, 0.2, 0, g);
        box(0.09, 0.5, 0.09, mat(0x4a3220, 0.9), 0, 0.6, 0, g);
        box(0.62, 0.5, 0.62, mat(0x2e7d4f, 0.95), 0, 1.05, 0, g);
        box(0.45, 0.4, 0.45, mat(0x35965e, 0.95), 0.14, 1.42, 0.08, g);
        box(0.38, 0.34, 0.38, mat(0x256b43, 0.95), -0.16, 1.36, -0.1, g);
        return g;
      }

    // 收銀台：辦公室前櫃檯＋register() 收銀機改
    function makeCounter() {
      var g = new THREE.Group();
      box(2.6, 1.02, 0.9, mat(0x8a5a6b, 0.75), 0, 0.51, 0, g);
      box(2.8, 0.07, 1.05, mat(0xd9b98c, 0.55), 0, 1.06, 0, g);
      box(2.6, 0.14, 0.04, mat(PINK, 0.6), 0, 0.88, 0.46, g, false);
      box(0.5, 0.34, 0.04, mat(PINK, 0.6), 0, 0.45, 0.46, g, false);
      (function register() { // 辦公室 register() 原碼改結帳畫面
        var rg = new THREE.Group();
        rg.position.set(0.65, 1.1, -0.12);
        g.add(rg);
        box(0.44, 0.09, 0.36, mat(0x23272e, 0.4), 0, 0.045, 0, rg);
        var c = document.createElement('canvas');
        c.width = 256; c.height = 170;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#2b1a22'; ctx.fillRect(0, 0, 256, 170);
        ctx.fillStyle = '#f0708d'; ctx.fillRect(0, 0, 256, 36);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif';
        ctx.fillText('結帳 CHECKOUT', 14, 26);
        ctx.font = '17px sans-serif';
        var rows = [['鮮奶 x1', '$14'], ['鮭魚飯糰 x1', '$22'], ['布丁 x1', '$28']];
        rows.forEach(function (r, i) {
          ctx.fillStyle = '#fdeef2';
          ctx.fillText(r[0], 14, 66 + i * 28);
          ctx.textAlign = 'right'; ctx.fillText(r[1], 242, 66 + i * 28); ctx.textAlign = 'left';
        });
        ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 19px sans-serif';
        ctx.fillText('TOTAL  $64', 14, 158);
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.33), new THREE.MeshBasicMaterial({ map: tex }));
        scr.position.set(0, 0.32, -0.05);
        scr.rotation.x = -0.28;
        scr.rotation.y = Math.PI; // 面向店員
        rg.add(scr);
        box(0.54, 0.37, 0.04, mat(0x23272e, 0.4), 0, 0.32, -0.08, rg);
        box(0.08, 0.2, 0.08, mat(0x23272e, 0.4), 0, 0.16, -0.02, rg);
      })();
      // 檯面小商品
      box(0.22, 0.3, 0.16, mat(0xef6f9c, 0.7), -0.85, 1.25, 0.1, g);
      box(0.2, 0.26, 0.16, mat(0xffd166, 0.7), -0.55, 1.23, 0.12, g);
      cyl(0.07, 0.06, 0.18, mat(0x6ec3df, 0.5), -0.2, 1.19, 0.15, g);
      return g;
    }
    // 零食貨架：辦公室 storage() 層架改（彩色包裝盒排滿三層）
    function makeShelf() {
      var g = new THREE.Group();
      box(2.3, 2.05, 0.14, mat(WOOD, 0.8), 0, 1.03, -0.26, g);
      box(0.12, 2.05, 0.6, mat(WOOD, 0.8), -1.12, 1.03, 0, g);
      box(0.12, 2.05, 0.6, mat(WOOD, 0.8), 1.12, 1.03, 0, g);
      box(2.36, 0.16, 0.66, mat(PINK, 0.65), 0, 2.12, 0, g);
      addSign('零食・飲料', '', 1.7, 0, 2.12, 0.35, g);
      [0.32, 0.92, 1.52].forEach(function (y, row) {
        box(2.14, 0.06, 0.56, mat(WOOD_D, 0.8), 0, y - 0.2, 0.02, g);
        for (var i = 0; i < 6; i++) {
          box(0.3, 0.38, 0.3, mat(PK_COLS[(i + row * 2) % PK_COLS.length], 0.75),
            -0.9 + i * 0.36, y + 0.02, 0.04, g);
          box(0.3, 0.08, 0.31, mat(0xffffff, 0.6), -0.9 + i * 0.36, y + 0.16, 0.04, g, false);
        }
      });
      box(2.2, 0.24, 0.58, mat(WOOD_D, 0.8), 0, 0.12, 0, g);
      return g;
    }
    // 飲料冷藏櫃：辦公室 storage() 牛奶冰箱改雙門玻璃＋瓶罐
    function makeFridge() {
      var g = new THREE.Group();
      box(1.7, 2.25, 0.75, mat(0xdfeef5, 0.3, 0.4), 0, 1.13, 0, g);
      box(1.74, 0.22, 0.79, mat(0x8fc7dd, 0.5), 0, 2.32, 0, g);
      addSign('冰涼飲料', '', 1.3, 0, 2.32, 0.42, g);
      [-0.42, 0.42].forEach(function (dx) {
        box(0.76, 1.85, 0.05, mat(0xbfe3f2, 0.2), dx, 1.18, 0.36, g, false);
        [0.55, 1.05, 1.55].forEach(function (y, row) {
          box(0.7, 0.04, 0.3, mat(0xffffff, 0.5), dx, y - 0.18, 0.28, g, false);
          for (var i = 0; i < 3; i++)
            cyl(0.07, 0.07, 0.3, mat(PK_COLS[(i + row * 3 + (dx > 0 ? 1 : 0)) % PK_COLS.length], 0.4),
              dx - 0.22 + i * 0.22, y, 0.3, g);
        });
        var glass = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.85),
          new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false }));
        glass.position.set(dx, 1.18, 0.42); glass.renderOrder = 6; g.add(glass);
      });
      box(0.05, 0.55, 0.06, mat(0x7fa8ba, 0.3, 0.7), -0.05, 1.2, 0.44, g);
      box(0.05, 0.55, 0.06, mat(0x7fa8ba, 0.3, 0.7), 0.05, 1.2, 0.44, g);
      return g;
    }
    // 麵包玻璃櫃：辦公室 pastryCase() 放大改
    function makeBakery() {
      var g = new THREE.Group();
      box(2.5, 0.85, 0.95, mat(0xc98d5a, 0.75), 0, 0.43, 0, g);
      box(2.6, 0.08, 1.05, mat(0xe8b07d, 0.6), 0, 0.89, 0, g);
      addSign('現烤麵包', '', 1.5, 0, 0.45, 0.5, g);
      (function pastryCase() { // 辦公室 pastryCase() 原碼放大
        var pg = new THREE.Group();
        pg.position.set(0, 0.93, 0);
        pg.scale.setScalar(2.05);
        g.add(pg);
        box(1.15, 0.05, 0.6, mat(0x23272e, 0.4), 0, 0.03, 0, pg);
        var glass = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.42, 0.6),
          new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false })
        );
        glass.position.set(0, 0.27, 0);
        glass.renderOrder = 6;
        pg.add(glass);
        var pastryCols = [0xd9a05a, 0xb5651d, 0xe8c87a, 0x8a5a2b];
        for (var i = 0; i < 4; i++) {
          box(0.2, 0.11, 0.2, mat(pastryCols[i], 0.7), -0.42 + i * 0.28, 0.12, 0.05, pg);
          cyl(0.07, 0.07, 0.09, mat(pastryCols[(i + 1) % 4], 0.7), -0.42 + i * 0.28, 0.23, -0.1, pg);
        }
      })();
      return g;
    }
    // 冰品櫃：冰櫃箱體＋斜玻璃蓋＋冰棒
    function makeIce() {
      var g = new THREE.Group();
      box(2.1, 0.95, 1.0, mat(0xe8f4f8, 0.35, 0.3), 0, 0.48, 0, g);
      box(2.14, 0.1, 1.04, mat(0xa8ccd8, 0.4), 0, 0.98, 0, g);
      var lid = box(2.0, 0.05, 0.9, new THREE.MeshPhysicalMaterial(
        { color: 0xcfeaf8, transparent: true, opacity: 0.35, roughness: 0.08, depthWrite: false }),
        0, 1.12, -0.05, g, false);
      lid.rotation.x = -0.18; lid.renderOrder = 6;
      for (var i = 0; i < 5; i++) {
        var pop = box(0.16, 0.42, 0.08, mat(PK_COLS[i * 2 % PK_COLS.length], 0.6),
          -0.72 + i * 0.36, 1.12, 0.08, g);
        pop.rotation.z = -0.25; pop.rotation.x = -0.3;
      }
      addSign('冰品 ❄', '', 1.2, 0, 0.55, 0.53, g);
      return g;
    }
    // 咖啡機台：櫃台＋辦公室 makeEspressoMachine/grinder 改
    function makeCoffee() {
      var g = new THREE.Group();
      box(1.9, 0.92, 0.85, mat(WOOD, 0.75), 0, 0.46, 0, g);
      box(2.0, 0.07, 0.95, mat(0xe8b07d, 0.6), 0, 0.95, 0, g);
      addSign('貓掌咖啡', '', 1.3, 0, 0.5, 0.46, g);
      makeEspressoMachine(-0.35, g, 0.99, -0.08);
      (function grinder() { // 辦公室 grinder 原碼改位置
        var gg = new THREE.Group();
        gg.position.set(0.62, 0.99, -0.12);
        g.add(gg);
        box(0.3, 0.52, 0.32, mat(0x23272e, 0.4, 0.5), 0, 0.26, 0, gg);
        cyl(0.13, 0.1, 0.3, mat(0x4a2f1d, 0.5), 0, 0.67, 0, gg);
        box(0.2, 0.14, 0.2, mat(0xb9c2cc, 0.3, 0.6), 0, 0.1, 0.2, gg);
      })();
      var cup = makeCupMesh(); cup.position.set(0.35, 0.99, 0.25); g.add(cup);
      return g;
    }
    function makePlantFurn() { // 辦公室 plant() 原碼，盆改陶土色
      var g = plant(0, 0, 1.25);
      g.children[0].material = mat(0xd98a5a, 0.85);
      return g;
    }
    // 休閒桌椅：辦公室 makeTable() 改（圓桌＋杯＋椅子）
    function makeTableFurn() {
      var g = new THREE.Group();
      cyl(0.62, 0.62, 0.06, mat(0xf5efe2, 0.4), 0, 0.73, 0, g);
      cyl(0.07, 0.07, 0.7, mat(0x3a3f45, 0.5, 0.4), 0, 0.37, 0, g);
      cyl(0.3, 0.34, 0.05, mat(0x3a3f45, 0.5, 0.4), 0, 0.03, 0, g);
      var cup = makeCupMesh();
      cup.position.set(0.22, 0.76, 0.12);
      cup.scale.setScalar(0.9);
      g.add(cup);
      cyl(0.045, 0.06, 0.14, mat(PINK, 0.6), -0.24, 0.83, -0.14, g);
      [0.4, 2.6, 4.6].forEach(function (a) {
        var sx = Math.sin(a) * 0.85, sz = Math.cos(a) * 0.85;
        var ch = new THREE.Group();
        ch.position.set(sx, 0, sz);
        ch.rotation.y = Math.atan2(-sx, -sz);
        g.add(ch);
        box(0.44, 0.06, 0.44, mat(0x8a6844, 0.7), 0, 0.46, 0, ch);
        box(0.44, 0.52, 0.06, mat(0x8a6844, 0.7), 0, 0.76, -0.2, ch);
        box(0.4, 0.1, 0.4, mat(PINK, 0.75), 0, 0.52, 0, ch);
        box(0.07, 0.44, 0.07, mat(0x54381f, 0.7), 0, 0.22, 0, ch);
      });
      return g;
    }
    // 貓掌地毯
    function makeRug() {
      var g = new THREE.Group();
      var rug = cyl(1.35, 1.35, 0.035, mat(0xf9c6d4, 0.95), 0, 0.02, 0, g, 36);
      rug.castShadow = false;
      cyl(1.08, 1.08, 0.04, mat(0xfdeef2, 0.95), 0, 0.025, 0, g, 36).castShadow = false;
      cyl(0.34, 0.34, 0.045, mat(PINK, 0.95), 0, 0.03, 0.18, g, 24).castShadow = false;
      [[-0.5, -0.32], [-0.18, -0.48], [0.18, -0.48], [0.5, -0.32]].forEach(function (p) {
        cyl(0.15, 0.15, 0.045, mat(PINK, 0.95), p[0], 0.03, p[1], g, 18).castShadow = false;
      });
      return g;
    }
    var FURN_BUILDERS = {
      counter: makeCounter, shelf: makeShelf, fridge: makeFridge, bakery: makeBakery,
      ice: makeIce, coffee: makeCoffee, plant: makePlantFurn,
      table: makeTableFurn, rug: makeRug
    };
    var FURN_RADIUS = { counter: 1.7, shelf: 1.5, fridge: 1.2, bakery: 1.6, ice: 1.4, coffee: 1.3,
      plant: 0.7, table: 1.3, rug: 1.5 };


    /* ═══════════ 家具風格主題包：換造型不是只換色 ═══════════
       每款在家具本體上加專屬幾何裝飾（鳥居/拱門/霓虹/LED/蘑菇/貓耳/X支撐/茅草/雪屋頂），
       同時把木色/粉色材質換成該風格材質色。單件購買或整套購買、每件家具分開換（style 存 layout）。 */
    var STYLE_PAL3D = { // [主體, 深色, 強調, 淺色]
      japanese: [0x9a5a34, 0x6e3b22, 0xc73e2e, 0xf3e2c7], nordic: [0xd9c3a5, 0xb59a78, 0x9db8a4, 0xf7f1e6],
      retro: [0xe85d75, 0xb83a4e, 0x2a9d8f, 0xfde8e0],    tech: [0x2b3442, 0x171d28, 0x22d3ee, 0x3d4a5f],
      fairy: [0xc9a0dc, 0x9b72b8, 0xf78fb0, 0xfdeef7],    cat: [0xf2c9a4, 0xd99a6c, 0xf78fb0, 0xfff1e0],
      industrial: [0x6b4a35, 0x3a3a3a, 0xb5533c, 0x8a7a6a], island: [0xc9a86a, 0x9a7b45, 0x3fa97c, 0xf3e5c3],
      xmas: [0x8a5a3a, 0x5f3d26, 0xc73e2e, 0xeaf5ec]
    };
    var FURN_DIM = { // [寬, 高, 深] 裝飾對位用
      shelf: [2.36, 2.2, 0.66], fridge: [1.74, 2.43, 0.79], bakery: [2.6, 1.85, 1.05], ice: [2.14, 1.25, 1.04],
      coffee: [2.0, 1.85, 0.95], counter: [2.8, 1.55, 1.05], plant: [0.85, 1.95, 0.85], table: [1.9, 0.85, 1.9], rug: [2.7, 0.06, 2.7]
    };
    function sph(r, material, x, y, z, parent) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), material);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      (parent || scene).add(m); return m;
    }
    function cone(r, h, material, x, y, z, parent, seg) {
      var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 20), material);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      (parent || scene).add(m); return m;
    }
    function torus(r, tube, material, x, y, z, parent, arc) {
      var m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 32, arc || Math.PI * 2), material);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      (parent || scene).add(m); return m;
    }
    function glowMat(color) {
      return new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 1.15, roughness: 0.4 });
    }
    function applyFurnStyle(g, type, style) {
      if (!style || style === 'classic' || !STYLE_PAL3D[style]) return g;
      var pal = STYLE_PAL3D[style], main = pal[0], dark = pal[1], accent = pal[2], light = pal[3];
      var cmap = {};
      [0xb07a45, 0xc98d5a, 0xd98a5a, 0x8a5a6b].forEach(function (c) { cmap[c] = main; });
      [0x8a5a2e, 0xa96f3f, 0xb96f3f, 0x7fa8ba, 0xa8ccd8].forEach(function (c) { cmap[c] = dark; });
      cmap[0xf0708d] = accent; cmap[0xc94f6d] = accent; cmap[0x8fc7dd] = accent;
      [0xe8b07d, 0xd9b98c, 0xdfeef5, 0xbfe3f2, 0xe8f4f8, 0xf9c6d4, 0xfdeef2, 0xf5efe2].forEach(function (c) { cmap[c] = light; });
      g.traverse(function (o) {
        if (o.material && o.material.color && cmap[o.material.color.getHex()] != null)
          o.material = o.material.clone(), o.material.color.setHex(cmap[o.material.color.getHex()]);
      });
      var dim = FURN_DIM[type] || [2, 1.8, 0.9], W = dim[0], H = dim[1], D = dim[2], hw = W / 2, hd = D / 2;
      var M = function (c, r, m) { return mat(c, r == null ? 0.75 : r, m || 0); };
      if (type === 'rug') { // 地毯：花紋圈＋主題圖案貼在毯面上，不加屋頂
        var ringCols = { japanese: 0xc73e2e, nordic: 0xb59a78, retro: 0x2a9d8f, tech: 0x22d3ee, fairy: 0xc9a0dc,
          cat: 0xf78fb0, industrial: 0x3a3a3a, island: 0x3fa97c, xmas: 0x2e7d4f };
        var ring = torus(1.18, 0.045, style === 'tech' ? glowMat(0x22d3ee) : M(ringCols[style], 0.9), 0, 0.055, 0, g);
        ring.rotation.x = Math.PI / 2; ring.castShadow = false;
        if (style === 'cat') [[-0.62, 0.45], [0.62, -0.45]].forEach(function (pp) {
          sph(0.17, M(0xf78fb0, 0.95), pp[0], 0.05, pp[1], g).scale.y = 0.25;
          [-0.16, -0.05, 0.05, 0.16].forEach(function (dx) { sph(0.06, M(0xf78fb0, 0.95), pp[0] + dx, 0.05, pp[1] - 0.2, g).scale.y = 0.25; });
        });
        if (style === 'japanese') sph(0.3, M(0xc73e2e, 0.9), 0, 0.05, 0, g).scale.y = 0.18;
        if (style === 'xmas') [[-0.8, -0.6], [0.8, 0.6], [0, -0.95]].forEach(function (pp) { sph(0.09, M(0xc73e2e, 0.6), pp[0], 0.07, pp[1], g); });
        if (style === 'fairy' || style === 'retro') [[-0.7, -0.5], [0.7, 0.5]].forEach(function (pp) {
          cone(0.13, 0.1, glowMat(0xffd166), pp[0], 0.07, pp[1], g, 5); });
        return g;
      }
      switch (style) {
        case 'japanese': // 鳥居頂＋暖簾＋燈籠
          box(W + 0.35, 0.13, 0.16, M(0xc73e2e, 0.65), 0, H + 0.34, hd - 0.05, g);
          box(W - 0.1, 0.09, 0.13, M(0xa93226, 0.65), 0, H + 0.16, hd - 0.05, g);
          [-hw + 0.08, hw - 0.08].forEach(function (x) { cyl(0.055, 0.055, 0.62, M(0xc73e2e, 0.65), x, H + 0.02, hd - 0.05, g); });
          for (var i = 0; i < 4; i++) {
            var nx = -hw + (i + 0.5) * W / 4;
            box(W / 4 - 0.05, 0.3, 0.035, M(0x35507a, 0.9), nx, H - 0.14, hd + 0.03, g, false);
            cyl(0.07, 0.07, 0.03, M(0xffffff, 0.8), nx, H - 0.14, hd + 0.055, g).rotation.x = Math.PI / 2;
          }
          sph(0.13, glowMat(0xf6c453), hw + 0.12, H - 0.18, hd, g);
          box(0.16, 0.05, 0.16, M(dark), hw + 0.12, H - 0.03, hd, g);
          break;
        case 'nordic': // 拱門框＋細長木腳＋小盆栽
          var arch = torus(hw + 0.06, 0.055, M(0xc8ab84, 0.7), 0, H - hw + 0.28, hd - 0.02, g, Math.PI);
          [-hw - 0.06, hw + 0.06].forEach(function (x) {
            cyl(0.045, 0.045, Math.max(0.3, H - hw + 0.28), M(0xc8ab84, 0.7), x, (H - hw + 0.28) / 2, hd - 0.02, g);
            var leg = cyl(0.035, 0.028, 0.34, M(0x8a6a45, 0.7), x * 0.82, 0.14, hd - 0.08, g);
            leg.rotation.z = x > 0 ? -0.22 : 0.22;
          });
          sph(0.13, M(0x7fb08a, 0.95), hw - 0.16, H + 0.16, 0, g);
          cyl(0.09, 0.07, 0.13, M(0xd98a5a, 0.85), hw - 0.16, H + 0.03, 0, g);
          break;
        case 'retro': // 霓虹 OPEN 橢圓＋棋盤格底座＋星星
          var neon = torus(0.42, 0.035, glowMat(0xff4d8d), 0, H + 0.3, hd - 0.02, g);
          neon.scale.set(1.45, 0.62, 1);
          addSign('OPEN', '', 0.95, 0, H + 0.3, hd + 0.02, g);
          for (var j = 0; j < 8; j++)
            box(W / 8 - 0.015, 0.17, 0.04, M(j % 2 ? 0x2b2b2b : 0xffffff, 0.7), -hw + (j + 0.5) * W / 8, 0.1, hd + 0.03, g, false);
          cone(0.11, 0.16, glowMat(0xffd166), hw + 0.05, H - 0.25, hd, g, 5);
          break;
        case 'tech': // 切角金屬框＋LED 光條＋全息螢幕
          var led = glowMat(0x22d3ee);
          box(W + 0.1, 0.05, 0.05, led, 0, H + 0.1, hd + 0.02, g, false);
          box(W + 0.1, 0.05, 0.05, led, 0, 0.12, hd + 0.02, g, false);
          [-hw - 0.03, hw + 0.03].forEach(function (x) {
            var panel = box(0.07, H, D * 0.8, M(0x2b3442, 0.35, 0.65), x, H / 2, 0, g);
            box(0.04, H * 0.8, 0.04, led, x, H / 2, hd - 0.02, g, false);
          });
          var holo = box(0.72, 0.46, 0.03, new THREE.MeshStandardMaterial({
            color: 0x22d3ee, transparent: true, opacity: 0.32, emissive: 0x22d3ee, emissiveIntensity: 0.9, depthWrite: false
          }), hw - 0.42, H + 0.42, hd - 0.12, g, false);
          holo.rotation.x = -0.18; holo.renderOrder = 7;
          sph(0.055, led, -hw + 0.16, 0.3, hd + 0.05, g);
          break;
        case 'fairy': // 蘑菇屋頂＋白點＋藤蔓星星
          var cap = sph(Math.max(hw, 0.75) + 0.22, M(0xf28bb4, 0.8), 0, H + 0.08, 0, g);
          cap.scale.set(1, 0.42, Math.max(0.55, D / W + 0.18));
          [[-0.45, 0.28], [0, 0.42], [0.45, 0.28], [-0.22, 0.36], [0.24, 0.37]].forEach(function (pp) {
            sph(0.085, M(0xffffff, 0.8), pp[0] * W * 0.62, H + pp[1], hd * 0.45, g).scale.y = 0.45;
          });
          [-hw - 0.02, hw + 0.02].forEach(function (x) {
            cyl(0.03, 0.03, H * 0.72, M(0x57a773, 0.9), x, H * 0.55, hd - 0.04, g);
            sph(0.09, M(0x7fc97f, 0.95), x, H * 0.78, hd - 0.02, g);
          });
          [[-hw + 0.2, H * 0.62], [hw - 0.2, H * 0.4], [0, H + 0.52]].forEach(function (pp) {
            cone(0.09, 0.15, glowMat(0xffd166), pp[0], pp[1], hd + 0.05, g, 5);
          });
          break;
        case 'cat': // 貓耳＋肉球＋尾巴
          [-hw + 0.24, hw - 0.24].forEach(function (x) {
            var ear = cone(0.24, 0.42, M(0xf2c9a4, 0.85), x, H + 0.2, 0, g, 4);
            ear.rotation.y = Math.PI / 4; ear.scale.z = 0.55;
            var inner = cone(0.13, 0.26, M(0xf9a8c0, 0.85), x, H + 0.17, hd * 0.32, g, 4);
            inner.rotation.y = Math.PI / 4; inner.scale.z = 0.4;
          });
          [-W * 0.24, W * 0.24].forEach(function (x) {
            sph(0.16, M(0xf78fb0, 0.9), x, 0.34, hd + 0.035, g).scale.set(1, 0.78, 0.3);
            [-0.17, -0.06, 0.06, 0.17].forEach(function (dx) {
              sph(0.055, M(0xf78fb0, 0.9), x + dx, 0.52, hd + 0.035, g).scale.z = 0.3;
            });
          });
          for (var k = 0; k < 5; k++) {
            var ta = k / 4;
            sph(0.085 - ta * 0.02, M(0xd99a6c, 0.9), hw + 0.14 + Math.sin(ta * 2.2) * 0.13, 0.18 + ta * H * 0.55, hd * 0.4, g);
          }
          break;
        case 'industrial': // 黑鐵 X 支撐＋紅磚底座＋愛迪生燈泡
          var iron = M(0x2f2f2f, 0.45, 0.6);
          box(W + 0.16, 0.09, 0.09, iron, 0, H + 0.12, hd - 0.02, g);
          [-hw - 0.05, hw + 0.05].forEach(function (x) { box(0.08, H + 0.12, 0.08, iron, x, (H + 0.12) / 2, hd - 0.02, g); });
          var diag = Math.hypot(W, H * 0.78), ang = Math.atan2(H * 0.78, W);
          [ang, -ang].forEach(function (a) {
            var brace = box(diag, 0.055, 0.045, iron, 0, H * 0.48, hd + 0.045, g, false);
            brace.rotation.z = a; brace.material = iron.clone(); brace.material.transparent = true; brace.material.opacity = 0.55;
          });
          for (var b = 0; b < 6; b++)
            box(W / 6 - 0.03, 0.17, 0.05, M(0xb5533c, 0.9), -hw + (b + 0.5) * W / 6, 0.1, hd + 0.03, g, false);
          [-W * 0.32, 0, W * 0.32].forEach(function (x) {
            cyl(0.014, 0.014, 0.2, iron, x, H + 0.02, hd - 0.02, g);
            sph(0.075, glowMat(0xffcf87), x, H - 0.13, hd - 0.02, g);
          });
          break;
        case 'island': // 茅草屋頂＋竹柱＋棕櫚葉
          var roof = cone(Math.max(hw, 0.8) + 0.3, 0.62, M(0xd9b96a, 0.95), 0, H + 0.34, 0, g, 4);
          roof.rotation.y = Math.PI / 4; roof.scale.z = Math.max(0.5, D / W + 0.22);
          var roof2 = cone(Math.max(hw, 0.8) + 0.12, 0.42, M(0xc9a86a, 0.95), 0, H + 0.52, 0, g, 4);
          roof2.rotation.y = Math.PI / 4; roof2.scale.z = Math.max(0.5, D / W + 0.22);
          [-hw - 0.02, hw + 0.02].forEach(function (x) {
            cyl(0.05, 0.05, H + 0.1, M(0xc9a86a, 0.85), x, (H + 0.1) / 2, hd - 0.04, g);
            [0.3, 0.55, 0.8].forEach(function (f) {
              torus(0.055, 0.016, M(0x9a7b45, 0.85), x, H * f, hd - 0.04, g).rotation.x = Math.PI / 2;
            });
          });
          for (var lf = 0; lf < 4; lf++) {
            var leaf = box(0.62, 0.035, 0.16, M(0x3fa97c, 0.9), hw + 0.18, H + 0.42, hd * 0.3, g, false);
            leaf.rotation.z = 0.5 - lf * 0.32; leaf.rotation.y = lf * 0.5;
          }
          break;
        case 'xmas': // 雪屋頂＋花圈＋拐杖糖柱＋星星
          var snow = sph(Math.max(hw, 0.75) + 0.18, M(0xffffff, 0.95), 0, H + 0.06, 0, g);
          snow.scale.set(1, 0.34, Math.max(0.55, D / W + 0.16));
          [[-hw + 0.3, H + 0.18], [0, H + 0.26], [hw - 0.3, H + 0.18]].forEach(function (pp) {
            sph(0.17, M(0xffffff, 0.95), pp[0], pp[1], hd * 0.42, g).scale.y = 0.6;
          });
          torus(0.21, 0.075, M(0x2e7d4f, 0.9), hw - 0.34, H - 0.34, hd + 0.05, g);
          [[-0.16, 0.14], [0.16, 0.14], [0, -0.2]].forEach(function (pp) {
            sph(0.045, M(0xc73e2e, 0.6), hw - 0.34 + pp[0], H - 0.34 + pp[1], hd + 0.12, g);
          });
          [-hw - 0.02, hw + 0.02].forEach(function (x) {
            cyl(0.05, 0.05, H, M(0xffffff, 0.8), x, H / 2, hd - 0.03, g);
            for (var seg = 0; seg < 5; seg++) {
              var stripe = torus(0.055, 0.02, M(0xc73e2e, 0.7), x, H * (0.14 + seg * 0.18), hd - 0.03, g);
              stripe.rotation.x = Math.PI / 2; stripe.rotation.z = 0.5;
            }
          });
          cone(0.1, 0.17, glowMat(0xffd166), 0, H + 0.42, hd * 0.3, g, 5);
          break;
      }
      return g;
    }

    // 選中高亮圈
    var selRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40),
      new THREE.MeshBasicMaterial({ color: 0xf0708d, transparent: true, opacity: 0.9,
        side: THREE.DoubleSide, depthWrite: false }));
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = 0.04;
    selRing.renderOrder = 4;
    selRing.visible = false;
    scene.add(selRing);

    /* ═══════════ 貓：小窩像素貓 SVG → texture 貼 billboard plane ═══════════ */
    var texCache = {};
    function catTexture(svg) {
      var key = svg; // 完整 SVG 當快取鍵：不同貓常同長度同頭尾，用長度+頭尾會撞鍵、第二隻貓共用第一隻貼圖（自己的貓顯示不出來）
      if (texCache[key]) return texCache[key];
      var tex = new THREE.Texture();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.magFilter = THREE.NearestFilter;
      var img = new Image();
      // 防護：重複屬性會讓 SVG 以圖片載入時整張失敗（貓消失），載入前清掉重複的 style
      var clean = svg.replace(/(<svg[^>]*?)\sstyle="[^"]*"(?=[^>]*\sstyle=)/, '$1');
      var sized = clean.replace('<svg ', '<svg width="256" height="256" ');
      var url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
      img.onload = function () { tex.image = img; tex.needsUpdate = true; URL.revokeObjectURL(url); };
      img.src = url;
      texCache[key] = tex;
      return tex;
    }
    function textTexture(text, opts2) {
      var key = 't:' + text + ':' + (opts2 && opts2.name ? 'n' : 'b');
      if (texCache[key]) return texCache[key];
      var c = document.createElement('canvas'); c.width = 256; c.height = 128;
      var g = c.getContext('2d');
      g.fillStyle = 'rgba(255,255,255,0.96)';
      g.strokeStyle = '#ffaac0'; g.lineWidth = 7;
      var r = 34;
      g.beginPath();
      g.roundRect(6, 6, 244, 116, r);
      g.fill(); g.stroke();
      g.fillStyle = '#5a372d';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold ' + (text.length > 4 ? 40 : 56) + 'px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.fillText(text, 128, 68);
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      texCache[key] = t;
      return t;
    }
    function makeCat(c) {
      var g = new THREE.Group();
      var size = c.size || 1.15;
      var plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({ map: catTexture(c.svg), transparent: true, alphaTest: 0.08,
          depthTest: !c.clerk, depthWrite: false }));
      plane.position.y = size / 2;
      plane.renderOrder = c.clerk ? 20 + (c.order || 0) : 6; // 店員永遠畫在收銀台前面，不被櫃台擋住看不見
      g.add(plane);
      var bub = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45),
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      bub.position.y = size + 0.24;
      bub.renderOrder = c.clerk ? 21 : 7;
      bub.visible = false;
      g.add(bub);
      var name = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.38),
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      name.position.y = size + 0.58;
      name.renderOrder = c.clerk ? 21 : 7;
      name.visible = false;
      g.add(name);
      g.userData = { plane: plane, bub: bub, name: name, target: new THREE.Vector3(),
        svgKey: c.svg, bubble: null, nameText: null, phase: Math.random() * 6.28, speed: 2.3,
        // 駐店寵物隨意走動：idle 停留趴下 / walk 走去下一個點；flip 面向移動方向（左右翻面）
        wander: !!c.wander, svgIdle: c.svg, svgWalk: c.svgWalk || c.svg, pose: 'idle',
        wState: 'idle', wWait: 0.6 + Math.random() * 1.2, wSpeed: 1, flip: 1, wBubble: null };
      return g;
    }
    /* ═══════════ 駐店寵物隨意走動 ═══════════
       自己挑店內空地走過去、停留趴下休息一會、再去下一個點；
       避開家具（地毯可踩過），面向移動方向左右翻面。 */
    var WANDER_CLEAR = { rug: 0, plant: 0.85 };
    function wanderObstacles() {
      return (state.layout || []).map(function (i) {
        var w = toWorld(i.x, i.y);
        return { x: w.x, z: w.z, r: WANDER_CLEAR[i.type] != null ? WANDER_CLEAR[i.type] : 1.3 };
      }).filter(function (o) { return o.r > 0; });
    }
    function wanderPick(g) {
      var obs = wanderObstacles(), best = null, bestScore = -1;
      for (var n = 0; n < 16; n++) {
        // 偶爾回地毯（home）休息，其餘隨機挑店內一點（避開牆邊）
        var cand = (n === 0 && g.userData.home && Math.random() < 0.3)
          ? { x: g.userData.home.x, z: g.userData.home.z }
          : toWorld(10 + Math.random() * 80, 16 + Math.random() * 76);
        var clear = 99;
        obs.forEach(function (o) { clear = Math.min(clear, Math.hypot(cand.x - o.x, cand.z - o.z) - o.r); });
        var far = Math.hypot(cand.x - g.position.x, cand.z - g.position.z);
        if (clear < 0.1 || far < 2.4) continue;
        var score = Math.min(clear, 1.5) + Math.min(far, 8) * 0.5 + Math.random() * 1.5;
        if (score > bestScore) { bestScore = score; best = cand; }
      }
      return best;
    }
    function wanderStep(g, dt, t) {
      var u = g.userData;
      if (reduceMotion || !g.visible) { u.pose = 'idle'; return false; }
      if (u.wState === 'idle') {
        u.pose = 'idle';
        u.wWait -= dt;
        if (u.wWait <= 0) {
          var dest = wanderPick(g);
          if (dest) {
            u.target.set(dest.x, 0, dest.z);
            u.wState = 'walk';
            u.wSpeed = 1.0 + Math.random() * 0.5; // 悠閒散步速度
            u.wBubble = null;
          } else u.wWait = 1.5;
        }
        return false;
      }
      // walk：朝目的地走，繞開家具
      u.pose = 'walk';
      var dx = u.target.x - g.position.x, dz = u.target.z - g.position.z;
      var dist = Math.hypot(dx, dz);
      if (dist < 0.12) {
        u.wState = 'idle';
        var longRest = Math.random() < 0.2; // 偶爾趴久一點，但主要在走動
        u.wWait = longRest ? 4 + Math.random() * 3 : 1.2 + Math.random() * 2.2;
        u.wBubble = Math.random() < 0.45 ? (longRest ? '💤' : (Math.random() < 0.5 ? '♪' : '🐾')) : null;
        return false;
      }
      var vx = dx / dist, vz = dz / dist;
      wanderObstacles().forEach(function (o) {
        var ox = g.position.x - o.x, oz = g.position.z - o.z;
        var od = Math.hypot(ox, oz), rr = o.r + 0.45;
        if (od > 0.001 && od < rr) { // 太靠近家具就往外推、沿邊滑過去
          var push = (rr - od) / rr * 1.6;
          vx += ox / od * push; vz += oz / od * push;
        }
      });
      var vl = Math.hypot(vx, vz) || 1;
      var step = Math.min(dist, u.wSpeed * dt);
      g.position.x += vx / vl * step;
      g.position.z += vz / vl * step;
      // 不走出店外
      g.position.x = Math.max(-roomW / 2 + 0.9, Math.min(roomW / 2 - 0.9, g.position.x));
      g.position.z = Math.max(-roomD / 2 + 0.9, Math.min(roomD / 2 - 0.7, g.position.z));
      g.position.y = Math.abs(Math.sin(t * 7 + u.phase)) * 0.07; // 走路小彈跳
      // 面向移動方向：移動向量投影到相機右方向，決定左右翻面
      var right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      var side = vx * right.x + vz * right.z;
      if (Math.abs(side) > 0.18) u.flip = side > 0 ? 1 : -1;
      return true;
    }
    function syncCats(cats) {
      var seen = {};
      cats.forEach(function (c) {
        seen[c.key] = true;
        var w = toWorld(c.x, c.y);
        var g = catByKey[c.key];
        if (!g) {
          g = makeCat(c);
          if (c.enter) { var e = toWorld(34, 96); g.position.set(e.x, 0, e.z); }
          else g.position.set(w.x, 0, w.z);
          catGroup.add(g);
          catByKey[c.key] = g;
        }
        var u0 = g.userData;
        u0.wander = !!c.wander;
        if (u0.wander) { u0.svgIdle = c.svg; u0.svgWalk = c.svgWalk || c.svg; u0.home = w; }
        var wantSvg = u0.wander && u0.pose === 'walk' ? u0.svgWalk : c.svg;
        if (u0.svgKey !== wantSvg) {
          u0.svgKey = wantSvg;
          u0.plane.material.map = catTexture(wantSvg);
          u0.plane.material.needsUpdate = true;
        }
        if (!u0.wander) u0.target.set(w.x, 0, w.z); // 走動中的寵物自己決定目的地，不被 home 拉回去
        else if (!u0.wInit) { u0.wInit = true; u0.target.set(w.x, 0, w.z); }
        u0.speed = c.leave ? 3.6 : 2.3;
        g.visible = state.mode !== 'arrange' || !!c.always || !!c.clerk;
        if (c.clerk) { g.userData.plane.material.depthTest = false; g.userData.plane.renderOrder = 20 + (c.order || 0); }
        var bub = c.bubble || (u0.wander ? u0.wBubble : null);
        if (g.userData.bubble !== bub) {
          g.userData.bubble = bub;
          g.userData.bub.visible = !!bub;
          if (bub) { g.userData.bub.material.map = textTexture(bub); g.userData.bub.material.needsUpdate = true; }
        }
        var nm = c.name || null;
        if (g.userData.nameText !== nm) {
          g.userData.nameText = nm;
          g.userData.name.visible = !!nm;
          if (nm) { g.userData.name.material.map = textTexture(nm, { name: true }); g.userData.name.material.needsUpdate = true; }
        }
      });
      Object.keys(catByKey).forEach(function (k) {
        if (!seen[k]) { catGroup.remove(catByKey[k]); delete catByKey[k]; }
      });
    }
    function syncLayout(layout) {
      var seen = {};
      layout.forEach(function (i) {
        seen[i.id] = true;
        var g = furnById[i.id];
        var furnStyle = i.style || 'classic';
        if (!g || g.userData.furnType !== i.type || g.userData.furnStyle !== furnStyle) {
          if (g) furnGroup.remove(g);
          var builder = FURN_BUILDERS[i.type];
          if (!builder) return;
          g = applyFurnStyle(builder(), i.type, furnStyle); // 每件家具自己的風格造型
          g.userData.furnId = i.id;
          g.userData.furnType = i.type;
          g.userData.furnStyle = furnStyle;
          furnGroup.add(g);
          furnById[i.id] = g;
        }
        if (!dragFurn || dragFurn.id !== i.id) {
          var w = toWorld(i.x, i.y);
          g.position.set(w.x, 0, w.z);
        }
        g.rotation.y = -(i.r || 0) * Math.PI / 180;
        g.scale.setScalar(i.sc || 1);
      });
      Object.keys(furnById).forEach(function (id) {
        if (!seen[id]) { furnGroup.remove(furnById[id]); delete furnById[id]; }
      });
      var sel = state.mode === 'arrange' && state.selId ? furnById[state.selId] : null;
      selRing.visible = !!sel;
      if (sel) {
        selRing.position.x = sel.position.x;
        selRing.position.z = sel.position.z;
        var rr = (FURN_RADIUS[sel.userData.furnType] || 1.2) * sel.scale.x;
        selRing.scale.setScalar(rr);
      }
    }

    /* ═══════════ 燈具（辦公室原碼） ═══════════ */
      var lampShadeMat = new THREE.MeshStandardMaterial({
        color: 0xf5ead2, roughness: 0.6, emissive: 0xffc46b, emissiveIntensity: 0
      });
      var lampLights = [];
      // 天花板吊燈已移除（擋視野）；只留隱形點光源，夜間照明不變
      var ceilLights = [];
      [[-4.2, -2.6], [0, -2.6], [4.2, -2.6], [-4.2, 2.4], [0, 2.4], [4.2, 2.4]].forEach(function (pos) {
        var pl = new THREE.PointLight(0xffbe78, 0, 11, 1.6);
        pl.position.set(pos[0], 3.4, pos[1]);
        pl.userData.base = pos;
        scene.add(pl);
        lampLights.push(pl);
        ceilLights.push(pl);
      });
      var standLamp = new THREE.Group(); scene.add(standLamp);
      box(0.07, 1.5, 0.07, mat(0x555c66, 0.5), 0, 0.75, 0, standLamp);
      var standShade = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.36, 6), lampShadeMat);
      standShade.position.set(0, 1.62, 0);
      standLamp.add(standShade);
      var standLight = new THREE.PointLight(0xffbe78, 0, 7, 1.6);
      standLight.position.set(0, 1.55, 0);
      standLamp.add(standLight);
      standLamp.position.set(roomW / 2 - 0.8, 0, roomD / 2 - 1.15);
      lampLights.push(standLight);


    /* ═══════════ 光源（辦公室原碼） ═══════════ */
      var hemi = new THREE.HemisphereLight(0xbfd9f2, 0x8a6844, 0.5);
      scene.add(hemi);
      var sun = new THREE.DirectionalLight(0xffe3b3, 1.6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -14;
      sun.shadow.camera.right = 14;
      sun.shadow.camera.top = 14;
      sun.shadow.camera.bottom = -14;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 70;
      sun.shadow.bias = -0.0004;
      scene.add(sun);
      scene.add(sun.target);
      var moon = new THREE.DirectionalLight(0x8fb4e8, 0);
      moon.position.set(10, 16, -8);
      scene.add(moon);
      scene.add(moon.target);


    /* ═══════════ 日夜光影關鍵影格（辦公室原碼，台灣時間） ═══════════ */
    var lampFactor = 0;
      var KEYS = [
        { h: 0.0,  sky: 0x101c33, sunI: 0.0,  sunC: 0xffd9a0, hemiI: 0.14, lamp: 1.0 },
        { h: 4.8,  sky: 0x101c33, sunI: 0.0,  sunC: 0xffd9a0, hemiI: 0.14, lamp: 1.0 },
        { h: 6.2,  sky: 0x7d94bd, sunI: 0.25, sunC: 0xffb877, hemiI: 0.3,  lamp: 0.55 },
        { h: 7.6,  sky: 0xa8c6e6, sunI: 1.15, sunC: 0xffc98f, hemiI: 0.48, lamp: 0.12 },
        { h: 10.0, sky: 0xbfdcf5, sunI: 1.85, sunC: 0xffe9c4, hemiI: 0.62, lamp: 0.0 },
        { h: 13.0, sky: 0xc4e2f7, sunI: 2.0,  sunC: 0xfff2d8, hemiI: 0.66, lamp: 0.0 },
        { h: 16.0, sky: 0xbdd8f2, sunI: 1.7,  sunC: 0xffe3ae, hemiI: 0.58, lamp: 0.0 },
        { h: 17.8, sky: 0xe8b083, sunI: 1.05, sunC: 0xffab54, hemiI: 0.42, lamp: 0.25 },
        { h: 19.0, sky: 0x71587f, sunI: 0.22, sunC: 0xff8a4d, hemiI: 0.26, lamp: 0.8 },
        { h: 20.2, sky: 0x1a2a4a, sunI: 0.0,  sunC: 0xffd9a0, hemiI: 0.15, lamp: 1.0 },
        { h: 24.0, sky: 0x101c33, sunI: 0.0,  sunC: 0xffd9a0, hemiI: 0.14, lamp: 1.0 }
      ];
      var cA = new THREE.Color(), cB = new THREE.Color();
      function lerpKey(hour) {
        var i = 0;
        while (i < KEYS.length - 2 && hour >= KEYS[i + 1].h) i++;
        var a = KEYS[i], b = KEYS[i + 1];
        var f = Math.max(0, Math.min(1, (hour - a.h) / (b.h - a.h)));
        return { a: a, b: b, f: f };
      }
      function mixColor(ca, cb, f, out) {
        cA.setHex(ca); cB.setHex(cb);
        out.copy(cA).lerp(cB, f);
        return out;
      }
      var skyCol = new THREE.Color(), sunCol = new THREE.Color();
      function applyLighting(hour) {
        var k = lerpKey(hour), a = k.a, b = k.b, f = k.f;
        var sunI = a.sunI + (b.sunI - a.sunI) * f;
        var hemiI = a.hemiI + (b.hemiI - a.hemiI) * f;
        var lamp = a.lamp + (b.lamp - a.lamp) * f;

        mixColor(a.sky, b.sky, f, skyCol);
        scene.background.copy(skyCol);
        skyMat.color.copy(skyCol);
        hemi.color.copy(skyCol).lerp(new THREE.Color(0xffffff), 0.35);
        hemi.intensity = hemiI;

        mixColor(a.sunC, b.sunC, f, sunCol);
        sun.color.copy(sunCol);
        sun.intensity = sunI;

        var dayF = Math.max(0, Math.min(1, (hour - 6) / 12));
        var elev = Math.sin(dayF * Math.PI) * 17 + 3.5;
        var sunZ = -9 + dayF * 15;
        sun.position.set(-20, elev, sunZ);
        sun.target.position.set(4, 0, sunZ * 0.25);

        moon.intensity = (sunI <= 0.01) ? 0.22 : 0.0;

        var beamO = Math.max(0, Math.min(0.34, sunI * 0.21));
        beamMat.opacity = beamO;
        beamMat.color.copy(sunCol);
        var tilt = 0.78 - Math.sin(dayF * Math.PI) * 0.38;
        beamGroup.children.forEach(function (holder, idx) {
          holder.rotation.z = -tilt;
          holder.position.z = westWindows[idx] + (dayF - 0.5) * 1.1;
        });
        patchMat.opacity = Math.max(0, Math.min(0.5, sunI * 0.3));
        patchMat.color.copy(sunCol);
        sunPatch.position.x = -3.4 + dayF * 5.2;
        sunPatch.position.z = -1.6 + dayF * 2.6;

        lampFactor = lamp;
        lampShadeMat.emissiveIntensity = lamp * 1.6;
        lampLights.forEach(function (pl, i) {
          pl.intensity = lamp * (i === lampLights.length - 1 ? 5.5 : 9);
        });
      }

    function taipeiHour() {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei',
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
          .formatToParts(new Date());
        var v = {};
        parts.forEach(function (p) { v[p.type] = +p.value; });
        return (v.hour % 24) + v.minute / 60 + v.second / 3600;
      } catch (e) { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
    }

    /* ═══════════ 標籤投影（辦公室 projectLabel 改容器座標） ═══════════ */
    var projV = new THREE.Vector3();
    function project(x, y, h) {
      var w = toWorld(x, y);
      projV.set(w.x, h == null ? 2.2 : h, w.z).project(camera);
      return { x: (projV.x * 0.5 + 0.5) * 100, y: (-projV.y * 0.5 + 0.5) * 100,
        behind: projV.z > 1 || projV.z < -1 };
    }

    /* ═══════════ 主迴圈（辦公室 frame 改） ═══════════ */
    fitCamera();
    var raf = 0, lastNow = performance.now(), hourCache = taipeiHour(), hourAt = Date.now();
    var alive = true;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (Date.now() - hourAt > 30000) { hourCache = taipeiHour(); hourAt = Date.now(); }
      applyLighting(hourCache);
      var t = now * 0.001;
      if (selRing.visible) selRing.material.opacity = 0.65 + Math.sin(t * 5) * 0.3;
      Object.keys(catByKey).forEach(function (k) {
        var g = catByKey[k], u = g.userData;
        if (u.wander) {
          var wMoving = wanderStep(g, dt, t);
          if (!wMoving && u.wState === 'idle')
            g.position.y = reduceMotion ? 0 : Math.sin(t * 2 + u.phase) * 0.02; // 趴著呼吸起伏
          var poseSvg = u.pose === 'walk' ? u.svgWalk : u.svgIdle;
          if (u.svgKey !== poseSvg) {
            u.svgKey = poseSvg;
            u.plane.material.map = catTexture(poseSvg);
            u.plane.material.needsUpdate = true;
          }
          u.plane.quaternion.copy(camera.quaternion);
          u.plane.scale.x = u.flip; // 面向移動方向（名字/泡泡不翻）
          if (wMoving && !reduceMotion) u.plane.rotateZ(Math.sin(t * 7 + u.phase) * 0.045);
          u.bub.quaternion.copy(camera.quaternion);
          u.name.quaternion.copy(camera.quaternion);
          return;
        }
        var dx = u.target.x - g.position.x, dz = u.target.z - g.position.z;
        var dist = Math.hypot(dx, dz);
        var moving = dist > 0.04;
        if (moving && !reduceMotion) {
          var step = Math.min(dist, u.speed * dt);
          g.position.x += dx / dist * step;
          g.position.z += dz / dist * step;
          g.position.y = Math.abs(Math.sin(t * 9 + u.phase)) * 0.09;
        } else {
          if (dist > 0.04) { g.position.x = u.target.x; g.position.z = u.target.z; }
          g.position.y = reduceMotion ? 0 : Math.sin(t * 2 + u.phase) * 0.02;
        }
        // billboard 只轉貓圖本身（繞自己的中心），不要轉整個 group：
        // 轉 group 會把貓中心往後倒進收銀台後面被擋住（店員看不見的主因）
        u.plane.quaternion.copy(camera.quaternion);
        u.bub.quaternion.copy(camera.quaternion);
        u.name.quaternion.copy(camera.quaternion);
        if (moving && !reduceMotion) u.plane.rotateZ(Math.sin(t * 9 + u.phase) * 0.05);
      });
      if (opts.onCameraMove) {
        var cp = camera.position;
        if (!frame._cp || Math.abs(cp.x-frame._cp[0])>0.001 || Math.abs(cp.y-frame._cp[1])>0.001 || Math.abs(cp.z-frame._cp[2])>0.001) {
          frame._cp = [cp.x, cp.y, cp.z];
          opts.onCameraMove();
        }
      }
      renderer.render(scene, camera);
    }
    applyLighting(hourCache);
    raf = requestAnimationFrame(frame);

    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { fitCamera(); }); ro.observe(container); }

    // 擴充店面＝真的擴大空間：地板/牆面依等級重建為更大面積（木紋重複隨面積、
    // 窗戶加扇、招牌菜單入口維持原尺寸移位），家具與貓尺寸不變、layout % 對應新空間。
    var curLv = 1;
    function applyRoomLv(lv) {
      lv = Math.min(5, Math.max(1, Math.floor(+lv || 1)));
      if (lv === curLv && roomW === ROOM_DIMS[lv - 1][0]) return;
      var oldScale = roomScale;
      curLv = lv;
      roomW = ROOM_DIMS[lv - 1][0];
      roomD = ROOM_DIMS[lv - 1][1];
      roomScale = roomW / 15;
      floor.geometry.dispose();
      floor.geometry = new THREE.BoxGeometry(roomW, 0.3, roomD);
      floorTex.repeat.set(2.2 * roomW / 15, 1.6 * roomD / 11); // 木板寬度不變，面積越大重複越多
      floorBase.geometry.dispose();
      floorBase.geometry = new THREE.BoxGeometry(roomW + 0.4, 0.5, roomD + 0.4);
      northWall.geometry.dispose();
      northWall.geometry = new THREE.BoxGeometry(roomW, WALL_H, WALL_T);
      northWall.position.z = -roomD / 2;
      brandBand.geometry.dispose();
      brandBand.geometry = new THREE.BoxGeometry(roomW, 0.78, 0.06);
      northGroup.position.z = -roomD / 2;
      entranceGroup.position.z = roomD / 2;
      buildWestWall();
      sunPatch.geometry.dispose();
      sunPatch.geometry = new THREE.PlaneGeometry(10.5 * roomW / 15, 7.6 * roomD / 11);
      ceilLights.forEach(function (pl) {
        pl.position.x = pl.userData.base[0] * roomW / 15;
        pl.position.z = pl.userData.base[1] * roomD / 11;
      });
      standLamp.position.set(roomW / 2 - 0.8, 0, roomD / 2 - 1.15);
      var sc = sun.shadow.camera, ext = roomW / 2 + 5;
      sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
      sc.updateProjectionMatrix();
      camDist = Math.max(DIST_MIN, Math.min(DIST_MAX, camDist * roomScale / oldScale));
      applyCamera();
    }

    var api = {
      update: function (s) {
        if (!alive || !s) return;
        state = s;
        applyRoomLv(s.lv);
        syncLayout(s.layout || []);
        syncCats(s.cats || []);
      },
      resetView: resetView,
      project: project,
      unmount: function () {
        if (!alive) return;
        alive = false;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        winListeners.forEach(function (w) { window.removeEventListener(w[0], w[1]); });
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        });
        Object.keys(texCache).forEach(function (k) { texCache[k].dispose(); });
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        if (cur === api) cur = null;
      }
    };
    cur = api;
    return api;
  }

  window.Store3D = {
    mount: mount,
    update: function (s) { if (cur) cur.update(s); },
    resetView: function () { if (cur) cur.resetView(); },
    project: function (x, y, h) { return cur ? cur.project(x, y, h) : null; },
    unmount: function () { if (cur) cur.unmount(); }
  };
})();
