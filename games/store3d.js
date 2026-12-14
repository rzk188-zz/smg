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
    scene.background = new THREE.Color(0x20243a); // 店後方不放藍色牆/藍背景
    var camera = new THREE.PerspectiveCamera(38,
      Math.max(50, container.clientWidth) / Math.max(50, container.clientHeight), 0.1, 300);

    /* ═══════════ 相機控制：旋轉＋平移＋縮放（辦公室原碼） ═══════════ */
      var camTarget = new THREE.Vector3(0, 0.4, -0.3);
      var CAM_HOME = { az: 0.88, pol: 0.95, dist: 30, tx: 4.4, ty: 0.4, tz: 2.8 }; // 拉遠讓店外台灣街景＋東側卸貨區/貨車入鏡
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
      /* ═══════════ 地板／牆壁風格紋理（與家具主題包對應，單件或整套購買解鎖切換） ═══════════ */
      function canvasTex(draw) {
        var c = document.createElement('canvas'); c.width = 512; c.height = 512;
        draw(c.getContext('2d'));
        var t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        return t;
      }
      function makeFloorTexture(style) {
        if (style === 'classic') return makeWoodTexture();
        return canvasTex(function (g) {
          var i, j;
          if (style === 'japanese') { // 榻榻米：2×2 疊蓆＋深綠布邊＋蓆紋
            g.fillStyle = '#5f7a4a'; g.fillRect(0, 0, 512, 512);
            for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
              var x = 10 + i * 256, y = 10 + j * 256;
              g.fillStyle = (i + j) % 2 ? '#d3c794' : '#ddd2a2'; g.fillRect(x, y, 236, 236);
              g.strokeStyle = 'rgba(150,138,88,.55)'; g.lineWidth = 1.5;
              for (var k = 1; k < 12; k++) { g.beginPath(); g.moveTo(x + 8, y + k * 19); g.lineTo(x + 228, y + k * 19); g.stroke(); }
              g.strokeStyle = '#49603a'; g.lineWidth = 7; g.strokeRect(x + 3, y + 3, 230, 230);
            }
          } else if (style === 'nordic') { // 淺色寬木板
            for (i = 0; i < 6; i++) {
              g.fillStyle = i % 2 ? '#e3d3b4' : '#ecdfc6'; g.fillRect(0, i * 86, 512, 86);
              g.strokeStyle = 'rgba(170,140,100,.4)'; g.lineWidth = 1.4;
              for (j = 0; j < 4; j++) { g.beginPath(); var yy = i * 86 + 14 + j * 18;
                g.moveTo(0, yy); for (var x2 = 0; x2 <= 512; x2 += 64) g.lineTo(x2, yy + Math.sin(x2 * 0.015 + i) * 2); g.stroke(); }
              g.fillStyle = '#c8ab84'; g.fillRect(0, i * 86, 512, 3);
              g.fillRect(((i * 211) % 400) + 40, i * 86, 3, 86);
            }
          } else if (style === 'retro') { // 棋盤格
            for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
              g.fillStyle = (i + j) % 2 ? '#2a9d8f' : '#fdf3e3'; g.fillRect(i * 64, j * 64, 64, 64);
              g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i * 64, j * 64, 64, 10);
            }
          } else if (style === 'tech') { // 深色金屬格＋發光線
            g.fillStyle = '#1b2432'; g.fillRect(0, 0, 512, 512);
            for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
              g.fillStyle = (i + j) % 2 ? '#202b3c' : '#1e2838'; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
            }
            g.strokeStyle = '#22d3ee'; g.lineWidth = 4; g.shadowColor = '#22d3ee'; g.shadowBlur = 12;
            for (i = 0; i <= 4; i++) {
              g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
              g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
            }
            g.shadowBlur = 0; g.fillStyle = '#a5f3fc';
            for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 128 + 64, j * 128 + 64, 6, 0, 7); g.fill(); }
          } else if (style === 'xmas') { // 深木地板＋紅地毯走道（金邊＋綠色虛線紋）
            for (i = 0; i < 6; i++) {
              g.fillStyle = i % 2 ? '#63331d' : '#7a4527'; g.fillRect(0, i * 86, 512, 86);
              g.strokeStyle = 'rgba(50,26,12,.5)'; g.lineWidth = 1.6;
              for (j = 0; j < 4; j++) { g.beginPath(); var yy2 = i * 86 + 14 + j * 18;
                g.moveTo(0, yy2); for (var x3 = 0; x3 <= 512; x3 += 64) g.lineTo(x3, yy2 + Math.sin(x3 * 0.015 + i) * 2); g.stroke(); }
              g.fillStyle = '#472512'; g.fillRect(0, i * 86, 512, 3);
              g.fillRect(((i * 197) % 400) + 40, i * 86, 3, 86);
            }
            g.fillStyle = '#b83a2e'; g.fillRect(166, 0, 180, 512);
            g.fillStyle = '#ffd166'; g.fillRect(166, 0, 6, 512); g.fillRect(340, 0, 6, 512);
            g.strokeStyle = '#2e6b43'; g.lineWidth = 5; g.setLineDash([18, 14]);
            g.beginPath(); g.moveTo(190, 0); g.lineTo(190, 512); g.stroke();
            g.beginPath(); g.moveTo(322, 0); g.lineTo(322, 512); g.stroke(); g.setLineDash([]);
            g.fillStyle = 'rgba(255,209,102,.85)';
            for (i = 0; i < 4; i++) { g.beginPath(); g.arc(256, 64 + i * 128, 9, 0, 7); g.fill(); }
          } else { // industrial 水泥大磚
            g.fillStyle = '#5c574f'; g.fillRect(0, 0, 512, 512);
            for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
              g.fillStyle = (i + j) % 2 ? '#a39d93' : '#948f85'; g.fillRect(i * 256 + 5, j * 256 + 5, 246, 246);
              for (var n = 0; n < 260; n++) {
                g.fillStyle = 'rgba(' + (90 + Math.random() * 60) + ',' + (86 + Math.random() * 52) + ',' + (78 + Math.random() * 44) + ',.35)';
                g.fillRect(i * 256 + 12 + Math.random() * 232, j * 256 + 12 + Math.random() * 232, 3, 3);
              }
            }
            g.fillStyle = '#4a463f';
            [[36, 36], [476, 36], [36, 476], [476, 476], [256, 36], [256, 476]].forEach(function (pt) {
              g.beginPath(); g.arc(pt[0], pt[1], 8, 0, 7); g.fill();
            });
          }
        });
      }
      function makeWallTexture(style) {
        return canvasTex(function (g) {
          var i, j;
          if (style === 'japanese') { // 障子紙門格
            g.fillStyle = '#f7efdc'; g.fillRect(0, 0, 512, 512);
            g.fillStyle = '#6e3b22';
            for (i = 0; i <= 4; i++) g.fillRect(i * 128 - 6, 0, 12, 512);
            for (i = 0; i <= 4; i++) g.fillRect(0, i * 128 - 6, 512, 12);
            g.fillStyle = 'rgba(199,62,46,.9)'; g.beginPath(); g.arc(384, 128, 34, 0, 7); g.fill();
            g.fillStyle = '#f6c453'; g.beginPath(); g.arc(384, 128, 17, 0, 7); g.fill();
          } else if (style === 'nordic') { // 留白＋鼠尾草拱門＋淺木格柵
            g.fillStyle = '#faf6ec'; g.fillRect(0, 0, 512, 512);
            g.fillStyle = '#dfe8dc';
            g.beginPath(); g.moveTo(52, 512); g.lineTo(52, 190); g.quadraticCurveTo(52, 52, 168, 52);
            g.quadraticCurveTo(284, 52, 284, 190); g.lineTo(284, 512); g.closePath(); g.fill();
            g.fillStyle = '#efe3cb';
            g.beginPath(); g.moveTo(340, 512); g.lineTo(340, 250); g.quadraticCurveTo(340, 140, 426, 140);
            g.quadraticCurveTo(512, 140, 512, 250); g.lineTo(512, 512); g.closePath(); g.fill();
            g.fillStyle = '#c8ab84';
            for (i = 0; i < 10; i++) g.fillRect(28 + i * 50, 430, 7, 82);
          } else if (style === 'retro') { // 粉紅牆＋青綠腰線＋棋盤踢腳＋霓虹圈
            g.fillStyle = '#f9c6d4'; g.fillRect(0, 0, 512, 512);
            g.fillStyle = 'rgba(255,255,255,.35)';
            for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) { g.beginPath(); g.arc(44 + i * 86, 52 + j * 82, 9, 0, 7); g.fill(); }
            g.strokeStyle = '#ff4d8d'; g.lineWidth = 9; g.shadowColor = '#ff4d8d'; g.shadowBlur = 16;
            g.beginPath(); g.ellipse(256, 150, 118, 52, 0, 0, 7); g.stroke(); g.shadowBlur = 0;
            g.fillStyle = '#ff4d8d'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('OPEN', 256, 170);
            g.fillStyle = '#2a9d8f'; g.fillRect(0, 356, 512, 26);
            for (i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#2b2b2b' : '#ffffff'; g.fillRect(i * 64, 448, 64, 64); }
          } else if (style === 'tech') { // 深色面板＋LED 線
            g.fillStyle = '#232e3f'; g.fillRect(0, 0, 512, 512);
            for (i = 0; i < 3; i++) {
              g.fillStyle = '#2b3442'; g.fillRect(18 + i * 168, 22, 150, 468);
              g.strokeStyle = '#3d4a5f'; g.lineWidth = 4; g.strokeRect(18 + i * 168, 22, 150, 468);
            }
            g.strokeStyle = '#22d3ee'; g.lineWidth = 5; g.shadowColor = '#22d3ee'; g.shadowBlur = 14;
            [150, 330].forEach(function (y) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); });
            g.shadowBlur = 0; g.fillStyle = '#22d3ee';
            g.beginPath(); g.arc(256, 240, 13, 0, 7); g.fill();
            g.fillStyle = 'rgba(165,243,252,.8)';
            for (i = 0; i < 5; i++) g.fillRect(52, 392 + i * 18, 110 - i * 16, 7);
          } else if (style === 'xmas') { // 奶油牆＋細雪花紋＋深綠腰牆（花環燈串改 3D 實體，見 buildXmasWallDecor，不再畫進紋理被 repeat 拉成橢圓）
            g.fillStyle = '#f8ecd4'; g.fillRect(0, 0, 512, 512);
            for (i = 0; i < 8; i++) { // 直條壁紙（可無縫重複，西牆短牆段也不會出現碎花環）
              g.fillStyle = i % 2 ? 'rgba(199,62,46,.055)' : 'rgba(46,107,67,.06)';
              g.fillRect(i * 64, 0, 32, 512);
              g.fillStyle = 'rgba(180,130,80,.20)'; g.fillRect(i * 64, 0, 2, 512);
            }
            g.strokeStyle = 'rgba(190,150,90,.34)'; g.lineWidth = 2.4; g.lineCap = 'round';
            for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { // 小雪花點綴
              var sx = 64 + i * 128 + (j % 2) * 34, sy = 58 + j * 92;
              for (var k2 = 0; k2 < 3; k2++) { var sa = k2 * Math.PI / 3;
                g.beginPath(); g.moveTo(sx - Math.cos(sa) * 11, sy - Math.sin(sa) * 11);
                g.lineTo(sx + Math.cos(sa) * 11, sy + Math.sin(sa) * 11); g.stroke(); }
              g.fillStyle = 'rgba(199,62,46,.30)'; g.beginPath(); g.arc(sx, sy, 3, 0, 7); g.fill();
            }
            g.fillStyle = '#a93226'; g.fillRect(0, 330, 512, 10); // 紅色腰線
            g.fillStyle = '#ffd166'; g.fillRect(0, 340, 512, 5); // 金邊
            g.fillStyle = '#245c39'; g.fillRect(0, 345, 512, 167); // 深綠腰牆
            for (i = 0; i < 4; i++) { // 腰牆鑲板框
              g.strokeStyle = 'rgba(255,209,102,.42)'; g.lineWidth = 4;
              g.strokeRect(18 + i * 128, 368, 92, 104);
              g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2;
              g.strokeRect(27 + i * 128, 377, 74, 86);
            }
            g.fillStyle = '#6e3b22'; g.fillRect(0, 488, 512, 24); // 木踢腳
            g.fillStyle = '#ffd166'; g.fillRect(0, 484, 512, 4);
          } else if (style === 'industrial') { // 紅磚牆＋黑鐵樑＋燈泡
            g.fillStyle = '#8a6a58'; g.fillRect(0, 0, 512, 512);
            for (j = 0; j < 12; j++) for (i = -1; i < 5; i++) {
              g.fillStyle = (i + j) % 2 ? '#b5533c' : '#a84a34';
              g.fillRect(i * 128 + (j % 2 ? 64 : 0) + 4, j * 43 + 4, 120, 35);
              g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(i * 128 + (j % 2 ? 64 : 0) + 4, j * 43 + 4, 120, 7);
            }
            g.fillStyle = '#2f2f2f'; g.fillRect(0, 0, 512, 34);
            [86, 256, 426].forEach(function (x) {
              g.fillRect(x - 2, 34, 4, 42);
              g.fillStyle = '#ffcf87'; g.beginPath(); g.arc(x, 92, 17, 0, 7); g.fill();
              g.fillStyle = '#2f2f2f';
            });
          } else { // classic 奶油牆＋木色踢腳
            g.fillStyle = '#f2ecdf'; g.fillRect(0, 0, 512, 512);
            g.fillStyle = 'rgba(201,141,90,.14)';
            for (i = 0; i < 8; i++) g.fillRect(i * 64, 0, 2, 512);
            g.fillStyle = '#e8b07d'; g.fillRect(0, 432, 512, 80);
            g.fillStyle = '#c98d5a'; g.fillRect(0, 424, 512, 10);
          }
        });
      }
      var ROOM_STYLES = ['classic', 'japanese', 'nordic', 'retro', 'tech', 'industrial', 'xmas'];
      var floorTexCache = {}, wallTexCache = {};
      var curFloorStyle = 'classic', curWallStyle = 'classic';
      function floorTexture(style) {
        if (!floorTexCache[style]) floorTexCache[style] = makeFloorTexture(style);
        return floorTexCache[style];
      }
      function wallTexture(style) {
        if (!wallTexCache[style]) wallTexCache[style] = makeWallTexture(style);
        return wallTexCache[style];
      }
      // 各風格紋理一格代表的實際尺寸不同，依房間大小換算 repeat，擴店不拉伸
      function floorRepeat(style) {
        var unit = { classic: [6.8, 6.9], japanese: [7.6, 5.6], nordic: [7.5, 7.3], retro: [5.6, 5.6], tech: [6.4, 6.4], industrial: [7.6, 5.6], xmas: [7.6, 6.4] }[style] || [6.8, 6.9];
        return [roomW / unit[0], roomD / unit[1]];
      }
      var floorTex = floorTexture('classic');
      var floorMat = new THREE.MeshStandardMaterial({
        map: floorTex, roughness: 0.75, metalness: 0
      });
      var fr0 = floorRepeat('classic'); floorTex.repeat.set(fr0[0], fr0[1]);
      var floor = box(roomW, 0.3, roomD, floorMat, 0, -0.15, 0, scene, false);
      floor.receiveShadow = true;
      var floorBaseMat = mat(0x9a6274, 0.9);
      var floorBase = box(roomW + 0.4, 0.5, roomD + 0.4, floorBaseMat, 0, -0.42, 0, scene, false);
      var groundPlane = new THREE.Mesh(
        new THREE.CircleGeometry(60, 40),
        new THREE.MeshStandardMaterial({ color: 0x2c3e55, roughness: 1 })
      );
      groundPlane.rotation.x = -Math.PI / 2;
      groundPlane.position.y = -0.72;
      scene.add(groundPlane);


    /* ═══════════ 牆面（北牆整面＋西牆三窗，辦公室原碼） ═══════════ */
      var wallMatIn = new THREE.MeshStandardMaterial({ map: wallTexture('classic'), roughness: 0.95, metalness: 0 });
      var frameMat = mat(0x6b4f35, 0.7); // 窗框色跟牆壁風格走
      // 牆面紋理依牆段實際長高裁切（clone 紋理）：窗下/窗上短牆段只取對應高度的那一段紋理，
      // 不把整張牆紙壓扁；橫向 offset 依牆面座標連續，腰牆/鑲板跨牆段與窗洞都對齊。
      // len=牆段長、y0/y1=牆段實際高度範圍（0..4.4）、along0=沿牆起點座標、flip=西牆 +x 面 u 反向
      function wallMaterial(len, y0, y1, along0, flip) {
        y0 = y0 || 0; y1 = (y1 == null ? 4.4 : y1); along0 = along0 || 0;
        var t = wallTexture(curWallStyle).clone();
        t.needsUpdate = true;
        t.repeat.set(len / 7.2, (y1 - y0) / 4.4);
        t.offset.set((flip ? -(along0 + len) : along0) / 7.2, y0 / 4.4);
        var m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 });
        m.userData.own = true;
        return m;
      }
      var WALL_H = 4.4, WALL_T = 0.3;
      var northWall = box(roomW, WALL_H, WALL_T, wallMaterial(roomW, 0, WALL_H, -roomW / 2), 0, WALL_H / 2, -roomD / 2); // 北牆

      var westWindows = [];
      // 店後方不放藍色天空板（看起來像一面藍牆）；窗外只用場景背景色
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
            o.traverse(function (n) {
              if (n.geometry) n.geometry.dispose();
              if (n.material && n.material.userData && n.material.userData.own) {
                if (n.material.map) n.material.map.dispose();
                n.material.dispose();
              }
            });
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
          box(WALL_T, WALL_H, len, wallMaterial(len, 0, WALL_H, sg[0], true), x, WALL_H / 2, (sg[0] + sg[1]) / 2, westGroup);
        });
        wins.forEach(function (zc) {
          box(WALL_T, 1.35, 2.1, wallMaterial(2.1, 0, 1.35, zc - 1.05, true), x, 0.675, zc, westGroup);
          box(WALL_T, 0.75, 2.1, wallMaterial(2.1, 3.65, WALL_H, zc - 1.05, true), x, 4.025, zc, westGroup);
          box(0.36, 0.1, 2.2, frameMat, x, 1.33, zc, westGroup);
          box(0.36, 0.1, 2.2, frameMat, x, 3.67, zc, westGroup);
          box(0.36, 2.4, 0.09, frameMat, x, 2.5, zc, westGroup);
          box(0.36, 2.44, 0.12, frameMat, x, 2.5, zc - 1.06, westGroup); // 窗框左右側柱（玻璃邊不裸露）
          box(0.36, 2.44, 0.12, frameMat, x, 2.5, zc + 1.06, westGroup);
          box(0.46, 0.07, 2.3, frameMat, x + 0.04, 1.3, zc, westGroup); // 窗台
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

    /* ═══════════ 經典聖誕牆面裝飾：3D 花環燈串＋花環（不畫進紋理，避免 repeat 拉伸/西牆碎片） ═══════════ */
    var xmasWallGroup = new THREE.Group(); scene.add(xmasWallGroup);
    function clearGroup(grp) {
      grp.children.slice().forEach(function (o) {
        grp.remove(o);
        o.traverse(function (n) {
          if (n.geometry) n.geometry.dispose();
          /* 材質共用快取，不 dispose */
        });
      });
    }
    var xmasMatCache = {};
    function xm(color, rough, glow) { // 裝飾共用材質＋低面數球，牆面裝飾多也不拖效能
      var key = color + '|' + (rough || 0.85) + '|' + (glow ? 1 : 0);
      if (!xmasMatCache[key]) xmasMatCache[key] = glow ? glowMat(color) : mat(color, rough);
      return xmasMatCache[key];
    }
    function sphLow(r, material, x, y, z, parent) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), material);
      m.position.set(x, y, z); m.receiveShadow = true; (parent || scene).add(m); return m;
    }
    function xmasBow(parent, x, y, z, scale) {
      var red = xm(0xc73e2e, 0.65), redD = xm(0xa93226, 0.7);
      [-1, 1].forEach(function (sgn) {
        var wing = box(0.34 * scale, 0.17 * scale, 0.07 * scale, red, x + sgn * 0.17 * scale, y, z, parent, false);
        wing.rotation.z = sgn * 0.38;
        var tail = box(0.11 * scale, 0.34 * scale, 0.05 * scale, redD, x + sgn * 0.11 * scale, y - 0.22 * scale, z - 0.01, parent, false);
        tail.rotation.z = -sgn * 0.28;
      });
      sphLow(0.075 * scale, xm(0xffd166, 0.4, true), x, y, z + 0.045 * scale, parent).castShadow = false;
    }
    function xmasWreath(parent, x, y, z, rotY, scale) {
      var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; g.scale.setScalar(scale || 1);
      parent.add(g);
      var greens = [0x245c39, 0x2e6b43, 0x35965e];
      torus(0.46, 0.115, xm(0x245c39, 0.95), 0, 0, 0, g); // 花環本體（正圓，不被紋理拉成橢圓）
      for (var i = 0; i < 22; i++) { // 葉簇讓花環蓬鬆立體
        var a = i / 22 * Math.PI * 2, rr = 0.46 + (i % 2 ? 0.045 : -0.03);
        var leaf = sphLow(0.105, xm(greens[i % 3], 0.95), Math.cos(a) * rr, Math.sin(a) * rr, 0.035 + (i % 3) * 0.018, g);
        leaf.scale.z = 0.72; leaf.castShadow = false;
      }
      for (i = 0; i < 12; i++) { // 彩球＋小燈
        a = i / 12 * Math.PI * 2 + 0.24;
        var bulb = sphLow(i % 3 === 0 ? 0.052 : 0.043,
          i % 2 ? xm(0xffd166, 0.4, true) : mat(i % 4 === 0 ? 0xe85d75 : 0xc73e2e, 0.35, 0.25),
          Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.14, g);
        bulb.castShadow = false;
      }
      box(0.075, 0.52, 0.035, xm(0xc73e2e, 0.7), 0, 0.72, -0.02, g, false); // 吊帶
      xmasBow(g, 0, -0.5, 0.13, 1.05);
      return g;
    }
    function xmasGarland(parent, len, x, y, z, rotY) {
      var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; parent.add(g);
      var greens = [0x245c39, 0x2e6b43, 0x35965e];
      var swags = Math.max(2, Math.round(len / 3.3)), sw = len / swags;
      for (var sgi = 0; sgi < swags; sgi++) {
        var x0 = -len / 2 + sgi * sw, pts = 15;
        for (var pi = 0; pi <= pts; pi++) {
          var t = pi / pts, px = x0 + t * sw, py = -Math.sin(t * Math.PI) * 0.34;
          var puff = sphLow(0.098, xm(greens[(pi + sgi) % 3], 0.95), px, py, 0, g);
          puff.scale.set(1.12, 0.92, 0.68); puff.castShadow = false;
          if (pi % 2 === 1) { // 燈泡垂在花環下方一點，發光看得見
            var bulb2 = sphLow(0.047, xm(pi % 4 === 1 ? 0xffd166 : 0xff7b72, 0.4, true), px, py - 0.105, 0.075, g);
            bulb2.castShadow = false;
            cyl(0.012, 0.012, 0.07, xm(0x2f2f2f, 0.7), px, py - 0.045, 0.06, g, 6).castShadow = false;
          } else if (pi % 4 === 2) { // 紅漿果串
            sphLow(0.038, xm(0xc73e2e, 0.45), px - 0.045, py - 0.055, 0.085, g).castShadow = false;
            sphLow(0.034, xm(0xe85d75, 0.45), px + 0.045, py - 0.08, 0.085, g).castShadow = false;
          }
        }
      }
      for (var ji = 0; ji <= swags; ji++) { // 每個垂弧接點：蝴蝶結＋金鈴
        var jx = -len / 2 + ji * sw;
        xmasBow(g, jx, 0.015, 0.1, 0.82);
        var bell = cone(0.075, 0.13, xm(0xffd166, 0.4, true), jx, -0.2, 0.1, g, 14);
        bell.rotation.x = Math.PI; bell.castShadow = false;
      }
      return g;
    }
    function buildXmasWallDecor() {
      clearGroup(xmasWallGroup);
      if (curWallStyle !== 'xmas') return;
      // 北牆：品牌帶下方一整排垂弧花環燈串＋三個正圓花環（依店寬等距，擴店跟著重排）
      xmasGarland(xmasWallGroup, roomW - 0.7, 0, 3.42, -roomD / 2 + 0.27, 0);
      [-0.33, 0, 0.33].forEach(function (fx) {
        xmasWreath(xmasWallGroup, fx * roomW, 2.38, -roomD / 2 + 0.28, 0, 1);
      });
      // 西牆：窗上垂弧燈串＋每扇窗掛一個花環（不再被牆段切碎）
      xmasGarland(xmasWallGroup, roomD - 1.5, -roomW / 2 + 0.27, 3.94, 0, Math.PI / 2);
      westWindows.forEach(function (zc) {
        xmasWreath(xmasWallGroup, -roomW / 2 + 0.28, 2.62, zc, Math.PI / 2, 0.86);
      });
    }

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
    // 盆栽款式：15 款不同樣子（盆栽不換風格、不進主題包；variant 存 layout，每盆分開換）
    function makePlantFurn(variant) {
      var g = new THREE.Group();
      var M = function (c, r) { return mat(c, r == null ? 0.9 : r); };
      var GREEN = 0x2e7d4f, GREEN2 = 0x35965e, GREEN3 = 0x7fc97f, BROWN = 0x5a4030;
      function pot(c, rim, w, h) {
        cyl((w || 0.34) * 0.82, (w || 0.34) * 0.62, h || 0.42, M(c, 0.85), 0, (h || 0.42) / 2, 0, g, 18);
        cyl(w || 0.34, w || 0.34, 0.09, M(rim, 0.85), 0, (h || 0.42) + 0.02, 0, g, 18);
        cyl((w || 0.34) * 0.88, (w || 0.34) * 0.88, 0.04, M(0x4a3220, 1), 0, (h || 0.42) + 0.05, 0, g, 18);
        return (h || 0.42) + 0.07;
      }
      function leafBall(x, y, z, r, c) { var m = sph(r, M(c, 0.95), x, y, z, g); m.scale.y = 0.72; return m; }
      function stem(x, y0, y1, z, c, r) { var m = cyl(r || 0.025, r || 0.025, y1 - y0, M(c || 0x3e7d4f, 0.9), x, (y0 + y1) / 2, z || 0, g); return m; }
      function flowerHead(x, y, z, r, petal, core) {
        for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3;
          sph(r * 0.62, M(petal, 0.8), x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.3, z + Math.sin(a) * r * 0.85, g); }
        sph(r * 0.55, M(core, 0.8), x, y + r * 0.25, z, g);
      }
      switch (variant) {
        case 'succulent': { var y0 = pot(0xe8a2b4, 0xc97a92, 0.36, 0.34);
          [0.3, 0.21, 0.12].forEach(function (rr, k) {
            for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + k * 0.4;
              var lf = sph(0.11 - k * 0.02, M([GREEN3, GREEN2, 0xa8d8a8][k], 0.9), Math.cos(a) * rr, y0 + 0.05 + k * 0.07, Math.sin(a) * rr, g);
              lf.scale.set(1.5, 0.55, 0.8); lf.rotation.y = -a; } });
          break; }
        case 'cactus': { var y1 = pot(0xc98d5a, 0xa96f3f, 0.34, 0.38);
          cyl(0.15, 0.17, 0.85, M(0x3e9e5f, 0.85), 0, y1 + 0.42, 0, g, 16);
          sph(0.15, M(0x3e9e5f, 0.85), 0, y1 + 0.85, 0, g);
          [[-0.3, 0.45], [0.3, 0.62]].forEach(function (arm) {
            var h = cyl(0.07, 0.07, 0.3, M(0x57b878, 0.85), arm[0] * 0.72, y1 + arm[1], 0, g);
            h.rotation.z = Math.PI / 2;
            cyl(0.08, 0.08, 0.42, M(0x57b878, 0.85), arm[0], y1 + arm[1] + 0.18, 0, g, 14);
            sph(0.08, M(0x57b878, 0.85), arm[0], y1 + arm[1] + 0.39, 0, g); });
          flowerHead(0, y1 + 1.02, 0, 0.09, 0xf78fb0, 0xffd166);
          break; }
        case 'catgrass': { var y2 = pot(0xf9c6d4, 0xf78fb0, 0.36, 0.4);
          for (var i2 = 0; i2 < 11; i2++) { var gx = -0.2 + (i2 % 6) * 0.08, gz = -0.14 + Math.floor(i2 / 6) * 0.22;
            var blade = cone(0.028, 0.72 + (i2 % 3) * 0.14, M(i2 % 2 ? GREEN2 : GREEN3, 0.9), gx, y2 + 0.38, gz, g, 6);
            blade.rotation.z = (i2 % 5 - 2) * 0.14; }
          var paw = sph(0.09, M(0xf0708d, 0.8), 0, 0.2, 0.3, g); paw.scale.set(1.25, 0.9, 0.4);
          [-0.13, -0.045, 0.045, 0.13].forEach(function (dx) { sph(0.038, M(0xf0708d, 0.8), dx, 0.31, 0.3, g); });
          break; }
        case 'sunflower': { var y3 = pot(0xd98a5a, 0xb96f3f);
          stem(0, y3, y3 + 0.85, 0, 0x3e7d4f, 0.035);
          leafBall(-0.22, y3 + 0.4, 0, 0.17, GREEN2); leafBall(0.22, y3 + 0.58, 0, 0.15, GREEN);
          for (var i3 = 0; i3 < 12; i3++) { var a3 = i3 * Math.PI / 6;
            var pt = sph(0.09, M(0xffcf3f, 0.8), Math.cos(a3) * 0.27, y3 + 1.0 + Math.sin(a3) * 0.27, 0.02, g);
            pt.scale.set(1.5, 0.6, 0.35); pt.rotation.z = a3; }
          var disk = cyl(0.19, 0.19, 0.07, M(0x8a5a2e, 0.9), 0, y3 + 1.0, 0.05, g, 20); disk.rotation.x = Math.PI / 2;
          break; }
        case 'lavender': { var y4 = pot(0xb8a9d9, 0x8f7ab8);
          for (var i4 = 0; i4 < 9; i4++) { var lx = -0.24 + (i4 % 5) * 0.12, lz = -0.12 + Math.floor(i4 / 5) * 0.22, lh = 0.62 + (i4 % 3) * 0.13;
            var st4 = stem(lx * 0.4, y4, y4 + lh, lz * 0.4, 0x5f8a5a, 0.018);
            st4.rotation.z = -lx * 0.55;
            for (var k4 = 0; k4 < 4; k4++)
              sph(0.05, M(k4 % 2 ? 0x9b7ede : 0x7c5cbf, 0.85), lx + (k4 % 2 ? 0.035 : -0.035), y4 + lh + k4 * 0.07, lz, g); }
          leafBall(0, y4 + 0.1, 0, 0.24, 0x6e9a6a);
          break; }
        case 'pothos': { // 小花架＋垂吊黃金葛
          [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]].forEach(function (pp) {
            cyl(0.03, 0.03, 1.35, M(0x8a5a2e, 0.8), pp[0], 0.68, pp[1], g); });
          box(0.95, 0.05, 0.7, M(0xa96f3f, 0.8), 0, 1.36, 0, g);
          box(0.95, 0.05, 0.7, M(0xa96f3f, 0.8), 0, 0.32, 0, g);
          var yp = pot(0x7fb3c8, 0x5a8aa0, 0.3, 0.3); // 盆在地上（花架下層視覺）
          leafBall(-0.16, 1.52, 0, 0.2, GREEN2); leafBall(0.16, 1.52, 0.05, 0.18, GREEN);
          [-0.34, -0.12, 0.12, 0.34].forEach(function (vx, vi) {
            var len = 0.55 + (vi % 3) * 0.22;
            stem(vx, 1.42 - len, 1.44, 0.34, GREEN, 0.016);
            for (var k5 = 0; k5 < 4; k5++)
              leafBall(vx + (k5 % 2 ? 0.07 : -0.07), 1.34 - k5 * (len / 4), 0.36, 0.075, k5 % 2 ? GREEN3 : GREEN2); });
          break; }
        case 'bamboo': {
          cyl(0.42, 0.36, 0.4, M(0x5a6e5a, 0.85), 0, 0.2, 0, g, 20);
          cyl(0.44, 0.44, 0.08, M(0x43543f, 0.85), 0, 0.42, 0, g, 20);
          var water = cyl(0.36, 0.36, 0.03, M(0x8fc7dd, 0.3), 0, 0.45, 0, g, 20); water.castShadow = false;
          [[-0.2, 0.05, 1.25], [-0.05, -0.12, 1.5], [0.12, 0.1, 1.35], [0.24, -0.05, 1.05]].forEach(function (b, bi) {
            cyl(0.045, 0.05, b[2], M(bi % 2 ? GREEN3 : GREEN2, 0.8), b[0], 0.45 + b[2] / 2, b[1], g, 12);
            for (var k6 = 1; k6 < 4; k6++)
              cyl(0.052, 0.052, 0.03, M(0x3e7d4f, 0.8), b[0], 0.45 + b[2] * k6 / 4, b[1], g, 12);
            leafBall(b[0] + 0.16, 0.45 + b[2] - 0.08, b[1], 0.13, GREEN2);
            leafBall(b[0] - 0.15, 0.45 + b[2] - 0.3, b[1], 0.11, GREEN); });
          break; }
        case 'tulip': { var y7 = pot(0xd98a5a, 0xb96f3f);
          [[-0.22, 0xf0708d], [0, 0xffcf3f], [0.22, 0xef6f9c]].forEach(function (tp) {
            var st7 = stem(tp[0] * 0.3, y7, y7 + 0.62, 0, 0x3e7d4f, 0.028); st7.rotation.z = -tp[0] * 0.5;
            leafBall(tp[0] * 0.7, y7 + 0.16, 0.08, 0.13, GREEN2);
            var cup = cone(0.13, 0.3, M(tp[1], 0.75), tp[0], y7 + 0.78, 0, g, 12); cup.rotation.x = Math.PI;
            sph(0.1, M(tp[1], 0.75), tp[0], y7 + 0.92, 0, g); });
          break; }
        case 'monstera': { var y8 = pot(0xe8e2d4, 0xc9bda6, 0.38, 0.46);
          [[-0.34, 0.85], [0, 1.12], [0.34, 0.92]].forEach(function (mp, mi) {
            var st8 = stem(mp[0] * 0.25, y8, y8 + mp[1] - 0.25, 0, 0x2e6b43, 0.03); st8.rotation.z = -mp[0] * 0.45;
            var lf8 = sph(0.3, M(mi === 1 ? 0x2e8b57 : 0x3e9e5f, 0.9), mp[0], y8 + mp[1], 0, g);
            lf8.scale.set(0.95, 1.15, 0.28); lf8.rotation.z = mp[0] * 0.5;
            [-0.14, 0.14].forEach(function (dx) {
              var slit = box(0.16, 0.035, 0.02, M(0xfdf3e3, 0.9), mp[0] + dx, y8 + mp[1] - 0.05, 0.09, g, false);
              slit.rotation.z = dx > 0 ? -0.5 : 0.5; }); });
          break; }
        case 'flytrap': { var y9 = pot(0x8a9a5b, 0x6e7d47);
          [[-0.3, 0.5], [0, 0.72], [0.3, 0.55]].forEach(function (fp) {
            var st9 = stem(fp[0] * 0.3, y9, y9 + fp[1], 0, GREEN2, 0.028); st9.rotation.z = -fp[0] * 0.5;
            var jawB = sph(0.17, M(0xa8d8a8, 0.85), fp[0], y9 + fp[1] + 0.05, 0, g); jawB.scale.set(1.15, 0.4, 0.9);
            var jawT = sph(0.17, M(GREEN3, 0.85), fp[0], y9 + fp[1] + 0.17, -0.05, g); jawT.scale.set(1.15, 0.4, 0.9); jawT.rotation.x = -0.55;
            var mouth = sph(0.12, M(0xe85d75, 0.8), fp[0], y9 + fp[1] + 0.1, 0.02, g); mouth.scale.set(1.1, 0.35, 0.8);
            for (var k9 = 0; k9 < 7; k9++) cone(0.016, 0.09, M(0xdff3e2, 0.8), fp[0] - 0.15 + k9 * 0.05, y9 + fp[1] + 0.16, 0.13, g, 5); });
          sph(0.045, M(0x5a4a42, 0.8), 0.44, y9 + 1.05, 0.1, g); // 小飛蟲
          leafBall(0.37, y9 + 1.12, 0.1, 0.06, 0xcfeaf8); leafBall(0.51, y9 + 1.12, 0.1, 0.06, 0xcfeaf8);
          break; }
        case 'palm': { var y10 = pot(0xc98d5a, 0xa96f3f, 0.38, 0.46);
          var trunk = cyl(0.07, 0.1, 1.05, M(0xa97c50, 0.9), 0.04, y10 + 0.5, 0, g, 12); trunk.rotation.z = -0.08;
          [0.25, 0.55, 0.85].forEach(function (ty) { cyl(0.085, 0.085, 0.04, M(0x8a5a2e, 0.9), 0.04 - ty * 0.08, y10 + ty, 0, g, 12); });
          for (var i10 = 0; i10 < 7; i10++) { var a10 = i10 * Math.PI * 2 / 7;
            var fr = sph(0.34, M(i10 % 2 ? GREEN2 : GREEN, 0.9), 0.08 + Math.cos(a10) * 0.42, y10 + 1.12 - Math.abs(Math.sin(a10)) * 0.08, Math.sin(a10) * 0.42, g);
            fr.scale.set(1.6, 0.22, 0.5); fr.rotation.y = -a10; fr.rotation.z = -0.35; }
          sph(0.07, M(BROWN, 0.9), -0.04, y10 + 0.98, 0.08, g);
          sph(0.07, M(0xa96f3f, 0.9), 0.16, y10 + 0.98, -0.05, g);
          break; }
        case 'sakura': { // 櫻花盆景寫實版：不用球體花簇；缺口彎曲花瓣、雄蕊、櫻樹皮紋與不規則枝幹
          var sakSeed = 20251215;
          var sakRnd = function () { sakSeed = (sakSeed * 1664525 + 1013904223) >>> 0; return sakSeed / 4294967296; };
          var sakTex = function (w, h, draw, rx, ry) {
            var c = document.createElement('canvas'); c.width = w; c.height = h;
            draw(c.getContext('2d'), w, h);
            var t = new THREE.CanvasTexture(c);
            t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
            t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
          };
          // 櫻樹皮：灰褐底、縱向裂紋與櫻屬特有的橫向皮孔
          var barkTex = sakTex(256, 256, function (x, w, h) {
            var grad = x.createLinearGradient(0, 0, w, 0);
            grad.addColorStop(0, '#6a4a36'); grad.addColorStop(.45, '#96745a');
            grad.addColorStop(.72, '#7a5a44'); grad.addColorStop(1, '#543a2c');
            x.fillStyle = grad; x.fillRect(0, 0, w, h);
            for (var i = 0; i < 95; i++) {
              var px = sakRnd() * w, py = sakRnd() * h, len = 18 + sakRnd() * 74;
              x.strokeStyle = sakRnd() > .42 ? 'rgba(35,22,16,.58)' : 'rgba(154,112,82,.42)';
              x.lineWidth = .7 + sakRnd() * 2.4; x.beginPath(); x.moveTo(px, py);
              x.bezierCurveTo(px + (sakRnd() - .5) * 9, py + len * .35,
                px + (sakRnd() - .5) * 12, py + len * .7, px + (sakRnd() - .5) * 7, py + len);
              x.stroke();
            }
            for (var j = 0; j < 210; j++) {
              var lx = sakRnd() * w, ly = sakRnd() * h, lw = 4 + sakRnd() * 13;
              x.strokeStyle = sakRnd() > .3 ? 'rgba(222,190,151,.72)' : 'rgba(54,35,25,.65)';
              x.lineWidth = 1 + sakRnd() * 1.7; x.beginPath();
              x.moveTo(lx - lw / 2, ly); x.quadraticCurveTo(lx, ly - 1.5, lx + lw / 2, ly); x.stroke();
            }
            for (var k = 0; k < 900; k++) {
              x.fillStyle = sakRnd() > .5 ? 'rgba(255,225,190,.12)' : 'rgba(20,12,8,.18)';
              x.fillRect(sakRnd() * w, sakRnd() * h, 1.4, 1.4);
            }
          }, 2, 2);
          var barkMat = new THREE.MeshStandardMaterial({
            map: barkTex, bumpMap: barkTex, bumpScale: .55, roughness: .96 });
          var twigMat = new THREE.MeshStandardMaterial({
            map: barkTex, bumpMap: barkTex, bumpScale: .3, color: 0xb99a86, roughness: .94 });
          var ceramicTex = sakTex(256, 160, function (x, w, h) {
            var grad = x.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#a9bfce'); grad.addColorStop(.48, '#87a2b5'); grad.addColorStop(1, '#637d91');
            x.fillStyle = grad; x.fillRect(0, 0, w, h);
            for (var i = 0; i < 70; i++) {
              x.strokeStyle = 'rgba(230,242,250,' + (.04 + sakRnd() * .12) + ')';
              x.lineWidth = 1 + sakRnd() * 3; x.beginPath();
              var px = sakRnd() * w; x.moveTo(px, 0);
              x.bezierCurveTo(px + 8, h * .3, px - 7, h * .65, px + 4, h); x.stroke();
            }
            for (var j = 0; j < 1500; j++) {
              x.fillStyle = sakRnd() > .55 ? 'rgba(255,255,255,.16)' : 'rgba(31,48,62,.2)';
              x.fillRect(sakRnd() * w, sakRnd() * h, 1.2, 1.2);
            }
            x.strokeStyle = 'rgba(238,248,255,.28)'; x.lineWidth = 1;
            for (var q = 0; q < 26; q++) {
              x.beginPath(); var cx = sakRnd() * w, cy = sakRnd() * h;
              x.moveTo(cx, cy); x.lineTo(cx + (sakRnd() - .5) * 34, cy + (sakRnd() - .5) * 22); x.stroke();
            }
          }, 2, 1);
          var ceramicMat = new THREE.MeshStandardMaterial({
            map: ceramicTex, bumpMap: ceramicTex, bumpScale: .08, roughness: .48 });
          var soilTex = sakTex(256, 256, function (x, w, h) {
            x.fillStyle = '#38251a'; x.fillRect(0, 0, w, h);
            for (var i = 0; i < 5200; i++) {
              var cols = ['#5a3d28', '#2b1b12', '#77543a', '#8b6a4c', '#46301f'];
              x.fillStyle = cols[Math.floor(sakRnd() * cols.length)];
              x.save(); x.translate(sakRnd() * w, sakRnd() * h); x.rotate(sakRnd() * Math.PI);
              x.fillRect(-2, -.7, 2 + sakRnd() * 4, 1 + sakRnd() * 2); x.restore();
            }
          }, 3, 2);
          // 沿曲線的收細枝幹：截面微橢圓、半徑帶噪聲，不是圓柱拼接
          var taperedTube = function (pts, r0, r1, material, radial, segs, wobble) {
            var curve = new THREE.CatmullRomCurve3(pts.map(function (p) {
              return new THREE.Vector3(p[0], p[1], p[2]); }));
            radial = radial || 10; segs = segs || 14;
            var frames = curve.computeFrenetFrames(segs, false);
            var pos = [], uv = [], idx = [];
            for (var i = 0; i <= segs; i++) {
              var t = i / segs, c = curve.getPointAt(t);
              var baseR = r0 + (r1 - r0) * Math.pow(t, .82);
              for (var j = 0; j <= radial; j++) {
                var a = j / radial * Math.PI * 2;
                var rr = baseR * (1 + (wobble == null ? .07 : wobble) *
                  Math.sin(a * 3 + t * 17) + .035 * Math.sin(a * 7 - t * 23));
                var off = frames.normals[i].clone().multiplyScalar(Math.cos(a) * rr)
                  .add(frames.binormals[i].clone().multiplyScalar(Math.sin(a) * rr * .9));
                pos.push(c.x + off.x, c.y + off.y, c.z + off.z);
                uv.push(j / radial * 2, t * Math.max(1, curve.getLength() * 1.8));
              }
            }
            for (var y = 0; y < segs; y++) for (var x2 = 0; x2 < radial; x2++) {
              var a2 = y * (radial + 1) + x2, b2 = a2 + radial + 1;
              idx.push(a2, b2, a2 + 1, b2, b2 + 1, a2 + 1);
            }
            var geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            geo.setIndex(idx); geo.computeVertexNormals();
            var mesh = new THREE.Mesh(geo, material);
            mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return curve;
          };
          // 花瓣：參數曲面，尖端有櫻花缺口、兩側上捲、末端後翻，帶放射脈紋
          var petalTex = sakTex(128, 160, function (x, w, h) {
            var grad = x.createLinearGradient(0, h, 0, 0);
            grad.addColorStop(0, '#ef8fae'); grad.addColorStop(.28, '#f8c3d2');
            grad.addColorStop(.68, '#fde3ea'); grad.addColorStop(1, '#fff7f8');
            x.fillStyle = grad; x.fillRect(0, 0, w, h);
            for (var i = -6; i <= 6; i++) {
              x.strokeStyle = 'rgba(205,95,130,' + (i === 0 ? .34 : .16) + ')';
              x.lineWidth = i === 0 ? 2 : 1; x.beginPath();
              x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 + i * 5, h * .55, w / 2 + i * 10, 4); x.stroke();
            }
            for (var j = 0; j < 260; j++) {
              x.fillStyle = 'rgba(255,255,255,.16)';
              x.fillRect(sakRnd() * w, sakRnd() * h, 1.2, 1.2);
            }
          });
          var bladeGeometry = function (kind) {
            var rows = 11, cols = 9, pos = [], uv = [], idx = [];
            for (var iy = 0; iy < rows; iy++) {
              var v = iy / (rows - 1);
              var width = kind === 'petal'
                ? Math.pow(Math.sin(Math.PI * (.1 + .84 * v)), .68)
                : Math.pow(Math.sin(Math.PI * (.06 + .9 * v)), .78) *
                  (1 + .055 * Math.sin(v * 54)); // 葉緣細鋸齒
              for (var ix = 0; ix < cols; ix++) {
                var u = ix / (cols - 1) * 2 - 1;
                var yy = v;
                if (kind === 'petal') {
                  var notch = Math.max(0, (v - .72) / .28);
                  yy -= .17 * notch * notch * Math.pow(1 - Math.abs(u), 1.45);
                }
                var zz = kind === 'petal'
                  ? .17 * u * u - .2 * Math.pow(v, 3) + .035 * Math.sin(v * 9 + u * 2)
                  : .16 * Math.abs(u) - .24 * v * v + .025 * Math.sin(v * 13);
                pos.push(u * .5 * width, yy, zz);
                uv.push((u + 1) / 2, v);
              }
            }
            for (var y = 0; y < rows - 1; y++) for (var x2 = 0; x2 < cols - 1; x2++) {
              var a = y * cols + x2, b = a + cols;
              idx.push(a, b, a + 1, b, b + 1, a + 1);
            }
            var geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            geo.setIndex(idx); geo.computeVertexNormals(); return geo;
          };
          var petalGeo = bladeGeometry('petal'), leafGeo = bladeGeometry('leaf');
          var leafTex = sakTex(96, 160, function (x, w, h) {
            var grad = x.createLinearGradient(0, h, 0, 0);
            grad.addColorStop(0, '#55784c'); grad.addColorStop(.55, '#7b9a5e'); grad.addColorStop(1, '#a3ad70');
            x.fillStyle = grad; x.fillRect(0, 0, w, h);
            x.strokeStyle = 'rgba(225,238,190,.72)'; x.lineWidth = 3;
            x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 0); x.stroke();
            x.lineWidth = 1; x.strokeStyle = 'rgba(222,238,190,.38)';
            for (var i = 1; i < 10; i++) {
              var yy = h - i * h / 10;
              x.beginPath(); x.moveTo(w / 2, yy); x.lineTo(4, yy - 18);
              x.moveTo(w / 2, yy); x.lineTo(w - 4, yy - 18); x.stroke();
            }
          });
          // 盆：釉面長方盆、內沿、四足；正面用同一花瓣幾何做浮雕
          [[-0.3, -0.17], [0.3, -0.17], [-0.3, 0.17], [0.3, 0.17]].forEach(function (fp) {
            var foot = box(0.14, 0.075, 0.11, M(0x405568, .72), fp[0], 0.038, fp[1], g);
            foot.rotation.y = fp[0] > 0 ? .04 : -.04; });
          var sakPot = cyl(0.59, 0.48, 0.3, ceramicMat, 0, 0.225, 0, g, 4);
          sakPot.rotation.y = Math.PI / 4; sakPot.scale.z = .72;
          var sakRim = cyl(0.64, 0.6, 0.09, ceramicMat, 0, 0.405, 0, g, 4);
          sakRim.rotation.y = Math.PI / 4; sakRim.scale.z = .72;
          box(0.78, 0.025, 0.035, M(0x33485c, .7), 0, 0.452, 0.285, g, false);
          box(0.78, 0.025, 0.035, M(0x33485c, .7), 0, 0.452, -0.285, g, false);
          box(0.035, 0.025, 0.54, M(0x33485c, .7), -0.405, 0.452, 0, g, false);
          box(0.035, 0.025, 0.54, M(0x33485c, .7), 0.405, 0.452, 0, g, false);
          var emblemMat = new THREE.MeshStandardMaterial({ map: petalTex, color: 0xf7c3d0,
            roughness: .72, side: THREE.DoubleSide });
          for (var epi = 0; epi < 5; epi++) {
            var epa = epi * Math.PI * 2 / 5 - Math.PI / 2;
            var ep = new THREE.Mesh(petalGeo, emblemMat);
            ep.position.set(0, .225, .302); ep.rotation.z = epa - Math.PI / 2;
            ep.scale.set(.052, .07, .018); g.add(ep);
          }
          // 土壤與不規則苔蘚片、風化石（不用球體）
          var soil = box(0.79, 0.045, 0.55,
            new THREE.MeshStandardMaterial({ map: soilTex, bumpMap: soilTex, bumpScale: .18, roughness: 1 }),
            0, 0.452, 0, g);
          soil.rotation.y = .012;
          var mossTex = sakTex(128, 128, function (x, w, h) {
            x.fillStyle = '#2f5233'; x.fillRect(0, 0, w, h);
            for (var i = 0; i < 2600; i++) {
              x.strokeStyle = ['#4d7d42', '#6b9a52', '#274a2d', '#86ad63'][Math.floor(sakRnd() * 4)];
              x.lineWidth = 1; var px = sakRnd() * w, py = sakRnd() * h;
              x.beginPath(); x.moveTo(px, py); x.lineTo(px + (sakRnd() - .5) * 4, py - 2 - sakRnd() * 4); x.stroke();
            }
          }, 2, 2);
          var mossMat = new THREE.MeshStandardMaterial({ map: mossTex, color: 0xa9b8a2, bumpMap: mossTex,
            bumpScale: .22, roughness: 1, side: THREE.DoubleSide });
          [[-0.27, .13, .17], [.26, -.11, .19], [.3, .16, .13], [-.13, -.18, .14]].forEach(function (mp) {
            var pos = [0, .018, 0], idx = [], ring = 14;
            for (var i = 0; i < ring; i++) {
              var a = i / ring * Math.PI * 2;
              var rr = mp[2] * (.72 + sakRnd() * .42);
              pos.push(Math.cos(a) * rr, sakRnd() * .012, Math.sin(a) * rr * .68);
            }
            for (var j = 0; j < ring; j++) idx.push(0, 1 + j, 1 + (j + 1) % ring);
            var geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            var uvs = [0.5, 0.5];
            for (var q = 0; q < ring; q++) uvs.push(.5 + pos[(q + 1) * 3] / mp[2] * .5,
              .5 + pos[(q + 1) * 3 + 2] / mp[2] * .5);
            geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
            geo.setIndex(idx); geo.computeVertexNormals();
            var moss = new THREE.Mesh(geo, mossMat);
            moss.position.set(mp[0], .478, mp[1]); moss.receiveShadow = true; g.add(moss);
          });
          [[-0.34, -0.08, 0.11], [0.36, 0.05, 0.09], [0.14, 0.2, 0.065]].forEach(function (rp, ri) {
            var rockGeo = new THREE.DodecahedronGeometry(rp[2], 1);
            var pa = rockGeo.attributes.position;
            for (var vi = 0; vi < pa.count; vi++) {
              var vx = pa.getX(vi), vy = pa.getY(vi), vz = pa.getZ(vi);
              var n = 1 + .16 * Math.sin(vx * 31 + vy * 17 + ri * 5) +
                .1 * Math.cos(vz * 37 - vx * 13);
              pa.setXYZ(vi, vx * n * 1.18, vy * n * .48, vz * n * .82);
            }
            rockGeo.computeVertexNormals();
            var rock = new THREE.Mesh(rockGeo, M(ri ? 0x8d97a1 : 0x707d88, .97));
            rock.position.set(rp[0], .505, rp[1]); rock.rotation.set(ri * .7, ri * 1.7, ri * .45);
            rock.castShadow = true; rock.receiveShadow = true; g.add(rock);
          });
          // 露根、扭曲主幹與主枝
          [[-0.31, 0.13], [0.29, 0.17], [0.23, -0.19], [-0.25, -0.17], [0.02, 0.24]].forEach(function (rp) {
            taperedTube([[-0.05, .55, 0], [(rp[0] - .05) / 2, .5, rp[1] / 2], [rp[0], .465, rp[1]]],
              .052, .016, barkMat, 9, 10, .12); });
          taperedTube([[-0.08, .43, 0], [-0.03, .66, .015], [0.085, .88, -.025],
            [0.035, 1.1, .015], [-0.075, 1.32, .025], [-0.015, 1.5, 0]],
            .112, .038, barkMat, 13, 24, .1);
          var flowerAnchors = [], budAnchors = [], leafAnchors = [];
          var addBranchlets = function (end, dir, spread, count, depth) {
            for (var i = 0; i < count; i++) {
              var side = new THREE.Vector3((sakRnd() - .5) * spread,
                .25 + sakRnd() * .55, (sakRnd() - .5) * spread);
              var d = dir.clone().add(side).normalize();
              var len = (depth ? .19 : .28) * (.75 + sakRnd() * .55);
              var mid = end.clone().add(d.clone().multiplyScalar(len * .48))
                .add(new THREE.Vector3((sakRnd() - .5) * .05, .025, (sakRnd() - .5) * .05));
              var tip = end.clone().add(d.clone().multiplyScalar(len));
              tip.y -= depth ? .018 : .035; // 枝梢微垂
              taperedTube([[end.x, end.y, end.z], [mid.x, mid.y, mid.z], [tip.x, tip.y, tip.z]],
                depth ? .011 : .018, .0045, twigMat, 7, 9, .05);
              [0.48, .72, .94].forEach(function (t) {
                var p = end.clone().lerp(tip, t);
                p.x += (sakRnd() - .5) * .045; p.y += (sakRnd() - .5) * .035;
                p.z += (sakRnd() - .5) * .045;
                if (sakRnd() > .34) flowerAnchors.push(p);
                else if (sakRnd() > .45) budAnchors.push(p);
                else leafAnchors.push(p);
              });
              if (!depth && i % 2 === 0) addBranchlets(tip, d, spread * .72, 2, 1);
            }
          };
          var mainBranches = [
            [[0.05, .96, 0], [-0.24, 1.05, .06], [-0.5, 1.17, .1]],
            [[0.07, 1.02, -.01], [0.29, 1.13, .02], [0.47, 1.27, .04]],
            [[0.025, 1.16, 0], [-0.17, 1.34, -.04], [-0.31, 1.5, -.05]],
            [[-0.025, 1.26, .01], [0.17, 1.42, .06], [0.33, 1.56, .09]],
            [[-0.075, 1.32, .025], [-0.045, 1.56, 0], [0.005, 1.73, -.015]],
            [[0.035, 1.1, .02], [0.045, 1.24, .18], [0.03, 1.36, .31]],
            [[0.02, 1.18, -.01], [-0.015, 1.32, -.18], [-0.04, 1.44, -.31]],
            [[-0.01, 1.4, .01], [-0.2, 1.56, .13], [-0.38, 1.64, .18]],
            [[0.0, 1.44, -.01], [0.2, 1.58, -.12], [0.38, 1.64, -.16]]
          ];
          mainBranches.forEach(function (path) {
            taperedTube(path, .047, .016, barkMat, 10, 16, .08);
            var end = new THREE.Vector3(path[2][0], path[2][1], path[2][2]);
            var prev = new THREE.Vector3(path[1][0], path[1][1], path[1][2]);
            addBranchlets(end, end.clone().sub(prev).normalize(), .72, 4, 0);
            [0.62, .84].forEach(function (t) {
              var p = prev.clone().lerp(end, t);
              p.x += (sakRnd() - .5) * .07; p.y += .025 + sakRnd() * .04;
              p.z += (sakRnd() - .5) * .07; flowerAnchors.push(p);
            });
          });
          // 花、雄蕊、花梗、花苞與嫩葉全部用專屬幾何 instancing
          var petalMats = [[], [], []], pedicelMats = [], receptacleMats = [],
            filamentMats = [], antherMats = [], budMats = [], leafMats = [];
          var basisMatrix = function (origin, xAxis, yAxis, zAxis, sx, sy, sz) {
            var m = new THREE.Matrix4().makeBasis(
              xAxis.clone().multiplyScalar(sx), yAxis.clone().multiplyScalar(sy),
              zAxis.clone().multiplyScalar(sz));
            m.setPosition(origin); return m;
          };
          var tubeMatrix = function (a, b, radius) {
            var dir = b.clone().sub(a), len = dir.length(); dir.normalize();
            var helper = Math.abs(dir.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
            var xAxis = new THREE.Vector3().crossVectors(helper, dir).normalize();
            var zAxis = new THREE.Vector3().crossVectors(xAxis, dir).normalize();
            return basisMatrix(a.clone().add(b).multiplyScalar(.5), xAxis, dir, zAxis,
              radius, len, radius);
          };
          var canopyCenter = new THREE.Vector3(0, 1.42, 0);
          flowerAnchors.forEach(function (anchor, fi) {
            var outward = anchor.clone().sub(canopyCenter);
            outward.y *= .45; outward.z += .34; // 朝向觀看面但保留前後層次
            outward.x += (sakRnd() - .5) * .35; outward.y += (sakRnd() - .62) * .3;
            outward.z += (sakRnd() - .5) * .3;
            var normal = outward.normalize();
            var center = anchor.clone().add(normal.clone().multiplyScalar(.045 + sakRnd() * .035));
            center.y -= .012;
            pedicelMats.push(tubeMatrix(anchor, center.clone().sub(normal.clone().multiplyScalar(.018)), .0042));
            var helper = Math.abs(normal.y) > .88 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
            var tangent = new THREE.Vector3().crossVectors(helper, normal).normalize();
            var bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();
            var size = .082 + sakRnd() * .034, spin = sakRnd() * Math.PI * 2;
            for (var pet = 0; pet < 5; pet++) {
              var a = spin + pet * Math.PI * 2 / 5;
              var radial = tangent.clone().multiplyScalar(Math.cos(a))
                .add(bitangent.clone().multiplyScalar(Math.sin(a))).normalize();
              var xAxis = new THREE.Vector3().crossVectors(radial, normal).normalize();
              var origin = center.clone().add(radial.clone().multiplyScalar(size * .08))
                .sub(normal.clone().multiplyScalar(size * .025));
              petalMats[(fi + pet) % 3].push(basisMatrix(origin, xAxis, radial, normal,
                size * (.78 + sakRnd() * .14), size, size));
            }
            receptacleMats.push(basisMatrix(
              center.clone().sub(normal.clone().multiplyScalar(size * .1)),
              tangent, normal, bitangent, size * .24, size * .34, size * .24));
            var stamenCount = 8 + Math.floor(sakRnd() * 4);
            for (var si = 0; si < stamenCount; si++) {
              var sa = sakRnd() * Math.PI * 2, sr = size * (.08 + sakRnd() * .2);
              var base = center.clone().add(tangent.clone().multiplyScalar(Math.cos(sa) * sr))
                .add(bitangent.clone().multiplyScalar(Math.sin(sa) * sr))
                .add(normal.clone().multiplyScalar(size * .035));
              var dir = normal.clone()
                .add(tangent.clone().multiplyScalar(Math.cos(sa) * .38))
                .add(bitangent.clone().multiplyScalar(Math.sin(sa) * .38)).normalize();
              var tip = base.clone().add(dir.clone().multiplyScalar(size * (.34 + sakRnd() * .18)));
              filamentMats.push(tubeMatrix(base, tip, .0019));
              var ah = Math.abs(dir.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
              var ax = new THREE.Vector3().crossVectors(ah, dir).normalize();
              var az = new THREE.Vector3().crossVectors(ax, dir).normalize();
              antherMats.push(basisMatrix(tip, ax, dir, az, .0048, .009, .0048));
            }
          });
          budAnchors.forEach(function (anchor) {
            var dir = anchor.clone().sub(canopyCenter); dir.z += .3; dir.y -= .18; dir.normalize();
            var center = anchor.clone().add(dir.clone().multiplyScalar(.055));
            pedicelMats.push(tubeMatrix(anchor, center.clone().sub(dir.clone().multiplyScalar(.025)), .004));
            var helper = Math.abs(dir.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
            var xAxis = new THREE.Vector3().crossVectors(helper, dir).normalize();
            var zAxis = new THREE.Vector3().crossVectors(xAxis, dir).normalize();
            budMats.push(basisMatrix(center, xAxis, dir, zAxis, .023, .088, .023));
          });
          leafAnchors.forEach(function (anchor) {
            var dir = anchor.clone().sub(canopyCenter); dir.y += .12; dir.z += .22; dir.normalize();
            var normal = new THREE.Vector3((sakRnd() - .5) * .7, .55, .85).normalize();
            var xAxis = new THREE.Vector3().crossVectors(dir, normal).normalize();
            var zAxis = new THREE.Vector3().crossVectors(xAxis, dir).normalize();
            leafMats.push(basisMatrix(anchor, xAxis, dir, zAxis,
              .058 + sakRnd() * .026, .11 + sakRnd() * .045, .09));
          });
          var addInstanced = function (geo, material, mats, shadow) {
            if (!mats.length) return;
            var inst = new THREE.InstancedMesh(geo, material, mats.length);
            mats.forEach(function (m, i) { inst.setMatrixAt(i, m); });
            inst.instanceMatrix.needsUpdate = true;
            inst.castShadow = shadow !== false; inst.receiveShadow = true; g.add(inst);
          };
          [0xffffff, 0xfff0f4, 0xfbdce5].forEach(function (tint, i) {
            addInstanced(petalGeo, new THREE.MeshStandardMaterial({
              map: petalTex, color: tint, emissive: 0x1d060d, roughness: .78, side: THREE.DoubleSide }), petalMats[i]);
          });
          addInstanced(new THREE.CylinderGeometry(1, .78, 1, 6),
            M(0x6d7a4a, .92), pedicelMats, false);
          var receptacleGeo = new THREE.LatheGeometry([
            new THREE.Vector2(.12, 0), new THREE.Vector2(.72, .16),
            new THREE.Vector2(.92, .48), new THREE.Vector2(.68, .82),
            new THREE.Vector2(.28, 1)], 10);
          addInstanced(receptacleGeo, M(0x9a5d68, .88), receptacleMats, false);
          addInstanced(new THREE.CylinderGeometry(1, .72, 1, 5),
            M(0xf7d7df, .82), filamentMats, false);
          var antherGeo = new THREE.LatheGeometry([
            new THREE.Vector2(.08, -.5), new THREE.Vector2(.72, -.28),
            new THREE.Vector2(.9, 0), new THREE.Vector2(.68, .3),
            new THREE.Vector2(.08, .5)], 7);
          addInstanced(antherGeo, M(0xd94f78, .78), antherMats, false);
          var budGeo = new THREE.LatheGeometry([
            new THREE.Vector2(.05, -.5), new THREE.Vector2(.62, -.34),
            new THREE.Vector2(.92, -.05), new THREE.Vector2(.72, .28),
            new THREE.Vector2(.24, .5)], 11);
          // 花苞頂端微收並帶縱向稜線，避免光滑圓球感
          var budPos = budGeo.attributes.position;
          for (var bvi = 0; bvi < budPos.count; bvi++) {
            var bx = budPos.getX(bvi), bz = budPos.getZ(bvi);
            var ba = Math.atan2(bz, bx), bn = 1 + .07 * Math.sin(ba * 5);
            budPos.setX(bvi, bx * bn); budPos.setZ(bvi, bz * bn);
          }
          budGeo.computeVertexNormals();
          addInstanced(budGeo, new THREE.MeshStandardMaterial({
            map: petalTex, color: 0xe77d9d, roughness: .82 }), budMats);
          addInstanced(leafGeo, new THREE.MeshStandardMaterial({
            map: leafTex, roughness: .88, side: THREE.DoubleSide }), leafMats);
          // 土面與飄落花瓣也用缺口花瓣曲面
          var fallenMats = [];
          for (var spi = 0; spi < 18; spi++) {
            var fp2 = new THREE.Vector3(-.36 + sakRnd() * .72, .482 + sakRnd() * .008,
              -.2 + sakRnd() * .4);
            var fa2 = sakRnd() * Math.PI * 2;
            var fy2 = new THREE.Vector3(Math.cos(fa2), 0, Math.sin(fa2));
            var fz2 = new THREE.Vector3(0, 1, 0);
            var fx2 = new THREE.Vector3().crossVectors(fy2, fz2).normalize();
            fallenMats.push(basisMatrix(fp2, fx2, fy2, fz2, .045, .062, .025));
          }
          [[-0.62, 0.92, 0.28], [0.58, 1.02, 0.24], [0.24, 0.78, 0.34], [-0.3, 0.72, 0.3],
           [0.66, 1.48, 0.12], [-0.68, 1.42, 0.16]].forEach(function (pp, ppi) {
            var yAxis = new THREE.Vector3(Math.cos(ppi * 1.7), -.28, Math.sin(ppi * 1.7)).normalize();
            var zAxis = new THREE.Vector3(-Math.sin(ppi), .72, Math.cos(ppi)).normalize();
            var xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
            zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis).normalize();
            fallenMats.push(basisMatrix(new THREE.Vector3(pp[0], pp[1], pp[2]),
              xAxis, yAxis, zAxis, .055, .078, .045));
          });
          addInstanced(petalGeo, new THREE.MeshStandardMaterial({
            map: petalTex, color: 0xfbd7e0, roughness: .84, side: THREE.DoubleSide }),
            fallenMats, false);
          break; }
        case 'pine': { // 松樹盆景：彎曲樹幹＋雲朵樹冠
          box(0.85, 0.3, 0.6, M(0x8a5a6b, 0.85), 0, 0.15, 0, g);
          box(0.92, 0.08, 0.66, M(0x6e4554, 0.85), 0, 0.33, 0, g);
          var tr = cyl(0.06, 0.1, 0.85, M(BROWN, 0.95), -0.05, 0.75, 0, g, 10); tr.rotation.z = 0.22;
          [[-0.3, 1.05], [0.28, 1.18]].forEach(function (br) {
            var bch = cyl(0.035, 0.05, 0.55, M(BROWN, 0.95), br[0] * 0.55, br[1] - 0.12, 0, g, 8);
            bch.rotation.z = br[0] > 0 ? -1.0 : 1.0; });
          [[-0.4, 1.12, 0.32, 0x2e6b43], [0.05, 1.42, 0.36, 0x3e8b57], [0.44, 1.22, 0.32, 0x2e6b43], [-0.05, 0.95, 0.24, 0x35965e]]
            .forEach(function (cp) { leafBall(cp[0], cp[1], 0, cp[2], cp[3]); });
          break; }
        case 'orchid': { var y11 = pot(0xf3e2c7, 0xd9b48f, 0.36, 0.42);
          leafBall(-0.24, y11 + 0.1, 0.05, 0.19, 0x2e8b57); leafBall(0.24, y11 + 0.1, 0.05, 0.19, 0x2e8b57);
          [[-0.26, 0.75], [0, 0.95], [0.26, 0.78]].forEach(function (op) {
            var st11 = stem(op[0] * 0.3, y11, y11 + op[1], 0, 0x5f8a5a, 0.022); st11.rotation.z = -op[0] * 0.45;
            flowerHead(op[0], y11 + op[1] + 0.1, 0.04, 0.13, 0xe8a2d9, 0xb83a8c);
            flowerHead(op[0] * 0.7, y11 + op[1] - 0.16, 0.08, 0.1, 0xf3c6e8, 0xb83a8c); });
          break; }
        default: { var y12 = pot(0xd98a5a, 0xb96f3f, 0.38, 0.46); // 經典綠植
          stem(0, y12, y12 + 0.5, 0, BROWN, 0.045);
          leafBall(0, y12 + 0.78, 0, 0.42, GREEN);
          leafBall(0.22, y12 + 1.08, 0.1, 0.3, GREEN2);
          leafBall(-0.24, y12 + 1.0, -0.08, 0.27, 0x256b43);
          break; }
      }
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
    // 聖誕樹：三層松樹＋彩球燈串＋金星＋樹下禮物盒（固定聖誕造型，不換風格）
    function makeXmasTree() {
      var g = new THREE.Group();
      cyl(0.42, 0.5, 0.12, mat(0xc73e2e, 0.8), 0, 0.06, 0, g, 24); // 紅色樹裙
      cyl(0.09, 0.12, 0.42, mat(0x8a5a2e, 0.9), 0, 0.3, 0, g, 12); // 樹幹
      cone(0.78, 0.95, mat(0x256b43, 0.95), 0, 0.92, 0, g, 24);
      cone(0.62, 0.88, mat(0x35965e, 0.95), 0, 1.42, 0, g, 24);
      cone(0.44, 0.8, mat(0x2e7d4f, 0.95), 0, 1.9, 0, g, 24);
      cone(0.26, 0.55, mat(0x35965e, 0.95), 0, 2.28, 0, g, 20);
      var cols = [0xef6f9c, 0xffd166, 0x6ec3df, 0xe85d75, 0x7fc97f];
      // 燈串：三圈小燈泡沿樹身螺旋
      for (var ring = 0; ring < 3; ring++) {
        var ry = 0.78 + ring * 0.52, rr = 0.72 - ring * 0.17;
        for (var i = 0; i < 10; i++) {
          var a = i * Math.PI * 2 / 10 + ring * 0.35;
          var bulb = sph(0.045, glowMat(cols[(i + ring) % cols.length]), Math.cos(a) * rr, ry + Math.sin(a * 2) * 0.05, Math.sin(a) * rr, g);
          bulb.castShadow = false;
        }
        var garland = torus(rr, 0.018, mat(0xffd166, 0.5, 0.4), 0, ry, 0, g);
        garland.rotation.x = Math.PI / 2; garland.castShadow = false;
      }
      // 彩球
      [[0.55,1.05,0.3],[-0.5,1.2,0.35],[0.15,1.35,0.55],[-0.35,1.65,0.3],[0.38,1.78,0.22],[0,2.02,0.34],[-0.2,2.18,0.18],[0.62,0.82,-0.2],[-0.62,0.9,-0.15]]
        .forEach(function (p, i) { sph(0.07, mat(cols[i % cols.length], 0.35, 0.3), p[0], p[1], p[2], g); });
      // 樹頂金星（兩片交叉星形以扁球＋尖角示意，發光）
      var star = sph(0.13, glowMat(0xffd166), 0, 2.68, 0, g); star.scale.set(1, 1.25, 0.35); star.castShadow = false;
      [[0,2.88],[0.16,2.72],[-0.16,2.72],[0.1,2.52],[-0.1,2.52]].forEach(function (p) {
        var tip = cone(0.055, 0.16, glowMat(0xffd166), p[0], p[1], 0, g, 8); tip.castShadow = false;
      });
      // 樹下禮物盒
      [[-0.48,0.42,0xe85d75],[0.5,0.36,0x6ec3df],[0.08,0.58,0x9b7ede]].forEach(function (p) {
        box(0.3, 0.24, 0.3, mat(p[2], 0.7), p[0], 0.12, p[1], g);
        box(0.32, 0.05, 0.08, mat(0xffd166, 0.6), p[0], 0.25, p[1], g, false);
        box(0.08, 0.05, 0.32, mat(0xffd166, 0.6), p[0], 0.25, p[1], g, false);
      });
      return g;
    }
    /* ═══════════ 精細裝飾（C魚缸/G扭蛋機/H夾娃娃機/J暖爐/L許願池，沿用成果圖精細版造型） ═══════════ */
    function decorGlass(op) { return new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: op == null ? 0.18 : op, roughness: 0.05, depthWrite: false }); }
    function decorTube(pts, r, material, parent) {
      var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return new THREE.Vector3(q[0], q[1], q[2]); }));
      var m = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, r, 8), material);
      m.receiveShadow = true; (parent || scene).add(m); return m;
    }
    function decorSign(txt, w, x, y, z, parent, bg, fg, fs) {
      var c = document.createElement('canvas'); c.width = 512; c.height = 256;
      var g2 = c.getContext('2d');
      g2.fillStyle = bg || '#fff7ec';
      if (g2.roundRect) { g2.beginPath(); g2.roundRect(6, 6, 500, 244, 42); g2.fill(); } else g2.fillRect(6, 6, 500, 244);
      g2.strokeStyle = fg || '#8a4a3a'; g2.lineWidth = 10; g2.strokeRect(10, 10, 492, 236);
      g2.fillStyle = fg || '#8a4a3a'; g2.font = 'bold ' + (fs || 92) + 'px "PingFang TC","Microsoft JhengHei",sans-serif';
      g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(txt, 256, 134);
      var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
      m.position.set(x, y, z); (parent || scene).add(m); return m;
    }
    function decorCatHead(parent, x, y, z, s, body, earIn) {
      s = s || 1; body = body || 0xfff6ea; earIn = earIn || 0xf9a8c0;
      var g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      var h = sph(0.42, mat(body, 0.9), 0, 0, 0, g); h.scale.set(1, 0.88, 0.82);
      [-0.27, 0.27].forEach(function (dx) {
        var e = cone(0.17, 0.34, mat(body, 0.9), dx, 0.38, -0.02, g, 4); e.rotation.y = Math.PI / 4; e.scale.z = 0.55;
        var ei = cone(0.09, 0.2, mat(earIn, 0.85), dx, 0.36, 0.1, g, 4); ei.rotation.y = Math.PI / 4; ei.scale.z = 0.35;
      });
      [-0.15, 0.15].forEach(function (dx) { var e = sph(0.045, mat(0x33302e, 0.5), dx, 0.03, 0.35, g); e.scale.z = 0.45; });
      var n = sph(0.045, mat(0xe85d75, 0.7), 0, -0.08, 0.37, g); n.scale.set(1.25, 0.7, 0.45);
      [-0.27, 0.27].forEach(function (dx) { var ch = sph(0.07, mat(0xf9c6d4, 0.95), dx, -0.1, 0.31, g); ch.scale.set(1.2, 0.65, 0.35); });
      [-1, 1].forEach(function (sd) { for (var i = 0; i < 3; i++) decorTube([[sd * 0.2, -0.06 + i * 0.045, 0.36], [sd * 0.42, -0.1 + i * 0.07, 0.4]], 0.006, mat(0xb9a99a, 0.8), g); });
      decorTube([[-0.07, -0.17, 0.37], [0, -0.21, 0.39], [0.07, -0.17, 0.37]], 0.008, mat(0x8a5a52, 0.8), g);
      [-0.13, 0, 0.13].forEach(function (dx) { var st = box(0.035, 0.11, 0.02, mat(0xf0dfca, 0.9), dx, 0.3, 0.34, g, false); st.rotation.x = -0.35; });
      return g;
    }
    function decorPaw(parent, x, y, z, s, c) {
      s = s || 1; c = c || 0xfff6ea;
      var g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      var m = sph(0.16, mat(c, 0.9), 0, 0, 0, g); m.scale.set(1.15, 0.9, 0.55);
      [-0.1, 0, 0.1].forEach(function (dx) { var t = sph(0.045, mat(0xf28bab, 0.85), dx, 0.1, 0.08, g); t.scale.z = 0.5; });
      var pad = sph(0.06, mat(0xf28bab, 0.85), 0, -0.05, 0.09, g); pad.scale.set(1.2, 0.9, 0.5);
      return g;
    }
    function decorWaterArc(parent, x, y, z, dir, scale) {
      dir = dir || 1; scale = scale || 1;
      var mt = new THREE.MeshPhysicalMaterial({ color: 0x8fd4f2, transparent: true, opacity: 0.75, roughness: 0.1 });
      decorTube([[x, y, z], [x + dir * 0.35 * scale, y + 0.12 * scale, z], [x + dir * 0.62 * scale, y - 0.35 * scale, z], [x + dir * 0.68 * scale, y - 0.85 * scale, z]], 0.035 * scale, mt, parent);
      for (var i = 0; i < 4; i++) sph(0.035, mt, x + dir * (0.6 + i * 0.04) * scale, y - (0.55 + i * 0.22) * scale, z, parent).castShadow = false;
    }
    function decorBeadRing(g, r, y, n, c, br) {
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; sph(br || 0.035, mat(c, 0.45, 0.25), Math.cos(a) * r, y, Math.sin(a) * r, g).castShadow = false; }
    }
    function decorFlower(g, x, y, z, s, c) {
      s = s || 1; c = c || 0xf78fb0;
      for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; var p = sph(0.055 * s, mat(c, 0.85), x + Math.cos(a) * 0.06 * s, y + Math.sin(a) * 0.06 * s, z, g); p.scale.z = 0.4; }
      sph(0.04 * s, glowMat(0xffd166), x, y, z + 0.02, g);
    }
    function decorLantern(g, x, y, z, c) {
      decorTube([[x, y + 0.34, z], [x, y + 0.14, z]], 0.012, mat(0x8a5a2e, 0.8), g);
      var b = sph(0.15, glowMat(c || 0xf6a8bf), x, y, z, g); b.scale.y = 0.88;
      [-0.08, 0, 0.08].forEach(function (dy) { var t = torus(0.145 - Math.abs(dy) * 0.35, 0.012, mat(0xc94f6d, 0.7), x, y + dy, z, g); t.rotation.x = Math.PI / 2; });
      cyl(0.06, 0.06, 0.05, mat(0xffd166, 0.5, 0.4), x, y + 0.15, z, g, 14);
      decorTube([[x, y - 0.14, z], [x, y - 0.34, z]], 0.012, mat(0xc73e2e, 0.8), g);
      cone(0.045, 0.14, mat(0xc73e2e, 0.8), x, y - 0.4, z, g, 10).rotation.x = Math.PI;
    }
    function decorStar(g, x, y, z, s, c) {
      var a = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 * s), glowMat(c || 0xffd166));
      a.position.set(x, y, z); a.scale.set(0.75, 1.35, 0.32); g.add(a);
      var b = new THREE.Mesh(new THREE.OctahedronGeometry(0.11 * s), glowMat(0xffffff));
      b.position.set(x, y, z + 0.03); b.scale.set(0.6, 1.1, 0.3); g.add(b);
    }
    function decorIngot(g, x, y, z, s) {
      s = s || 1;
      var b = sph(0.16 * s, mat(0xf6b73c, 0.3, 0.6), x, y, z, g); b.scale.set(1.35, 0.55, 0.9);
      var t = sph(0.1 * s, mat(0xffd166, 0.3, 0.6), x, y + 0.07 * s, z, g); t.scale.set(1, 0.6, 0.85);
    }
    // C 魚缸 $1,800：木櫃＋玻璃缸＋彩色魚條紋＋水草＋粉色城堡＋寶箱＋氣泡柱＋燈
    function makeAquarium() {
      var g = new THREE.Group(), PK = PK_COLS;
      box(2.5, 0.18, 1.15, mat(WOOD_D, 0.8), 0, 0.09, 0, g);
      [-1.08, 1.08].forEach(function (dx) { [-0.42, 0.42].forEach(function (dz) { box(0.16, 0.62, 0.16, mat(WOOD, 0.8), dx, 0.48, dz, g); }); });
      box(2.34, 0.12, 1.02, mat(WOOD, 0.8), 0, 0.82, 0, g);
      [-0.55, 0.55].forEach(function (dx) { box(0.86, 0.5, 0.04, mat(0x9a6a3a, 0.85), dx, 0.5, 0.52, g, false); sph(0.045, mat(0xffd166, 0.35, 0.6), dx + (dx < 0 ? 0.32 : -0.32), 0.5, 0.56, g); });
      box(2.34, 0.14, 1.04, mat(0x4a6b7a, 0.6), 0, 0.94, 0, g);
      var water = box(2.18, 1.28, 0.88, new THREE.MeshPhysicalMaterial({ color: 0x8fd4f2, transparent: true, opacity: 0.42, roughness: 0.08, depthWrite: false }), 0, 1.66, 0, g, false); water.renderOrder = 3;
      var glass = box(2.3, 1.4, 0.98, decorGlass(0.16), 0, 1.7, 0, g, false); glass.renderOrder = 6;
      [-1.16, 1.16].forEach(function (dx) { [-0.5, 0.5].forEach(function (dz) { box(0.07, 1.44, 0.07, mat(0x4a6b7a, 0.5, 0.3), dx, 1.7, dz, g, false); }); });
      box(2.36, 0.12, 1.04, mat(0x7fa8ba, 0.6), 0, 2.44, 0, g);
      box(1.1, 0.07, 0.22, mat(0x333a42, 0.5), -0.35, 2.54, 0, g);
      box(0.95, 0.035, 0.14, glowMat(0xfff2c8), -0.35, 2.5, 0, g, false);
      decorTube([[1.02, 2.42, -0.32], [1.02, 1.25, -0.32]], 0.035, mat(0xb9c8d4, 0.5), g);
      for (var i = 0; i < 26; i++) { var sx = -1 + ((i * 37) % 100) / 50, sz = -0.34 + ((i * 53) % 68) / 100; sph(0.055, mat(PK[i % PK.length], 0.9), sx, 1.05, sz, g).scale.y = 0.55; }
      [-0.9, -0.68, 0.82].forEach(function (x, ix) { for (var k = 0; k < 4; k++) { var lf = cone(0.07, 0.72 + k * 0.12, mat(k % 2 ? 0x35965e : 0x57b878, 0.9), x + (k - 1.5) * 0.09, 1.42, -0.25 + ix * 0.16, g, 8); lf.rotation.z = (k - 1.5) * 0.22; } });
      [-0.35, 0.15, 0.95].forEach(function (x, k2) { for (var j = 0; j < 5; j++) { var lf2 = cone(0.055, 0.6 + j * 0.1, mat(j % 2 ? 0x2e8b6e : 0x57b878, 0.9), x + (j - 2) * 0.07, 1.36, -0.32 + k2 * 0.1, g, 8); lf2.rotation.z = (j - 2) * 0.26; } });
      var castle = new THREE.Group(); castle.position.set(0.55, 1.02, -0.18); g.add(castle);
      box(0.42, 0.34, 0.34, mat(0xf3c6d9, 0.85), 0, 0.17, 0, castle);
      [-0.24, 0.24].forEach(function (dx) { cyl(0.12, 0.12, 0.48, mat(0xf9a8c0, 0.85), dx, 0.24, 0, castle); cone(0.17, 0.26, mat(PINK, 0.8), dx, 0.6, 0, castle); });
      var chest = new THREE.Group(); chest.position.set(-0.62, 1.02, -0.22); g.add(chest);
      box(0.46, 0.26, 0.34, mat(0x8a5a2e, 0.8), 0, 0.13, 0, chest);
      var lid = cyl(0.18, 0.18, 0.46, mat(0xa8763e, 0.8), 0, 0.27, 0, chest, 18); lid.rotation.z = Math.PI / 2; lid.scale.z = 0.95;
      box(0.08, 0.2, 0.05, mat(0xffd166, 0.35, 0.6), 0, 0.18, 0.19, chest, false);
      decorIngot(chest, 0.1, 0.34, 0.1, 0.55); decorIngot(chest, -0.14, 0.33, -0.05, 0.5);
      function fish(x, y, z, c, dir, s) {
        var f = new THREE.Group(); f.position.set(x, y, z); f.scale.set(dir * s, s, s); g.add(f);
        var b = sph(0.22, mat(c, 0.55), 0, 0, 0, f); b.scale.set(1.45, 0.78, 0.42);
        var t = cone(0.17, 0.3, mat(c, 0.6), -0.38, 0, 0, f, 4); t.rotation.z = Math.PI / 2; t.scale.z = 0.35;
        sph(0.035, mat(0x222222, 0.4), 0.2, 0.06, 0.1, f);
        var fin = cone(0.1, 0.2, mat(0xffffff, 0.7), -0.02, 0.2, 0, f, 4); fin.scale.z = 0.35;
        [-0.12, 0.02, 0.16].forEach(function (dx) { var st = box(0.045, 0.2, 0.02, mat(0xffffff, 0.6), dx, 0, 0.1, f, false); st.rotation.z = 0.25; });
      }
      fish(-0.55, 1.95, 0.22, 0xf28b3c, 1, 1.25); fish(0.28, 1.58, 0.3, 0xef6f9c, -1, 1.1);
      fish(0.74, 2.08, 0.05, 0xffd166, -1, 0.95); fish(-0.18, 1.32, -0.05, 0x4aa8d8, 1, 0.9);
      for (var bi = 0; bi < 12; bi++) sph(0.028, mat(0xffffff, 0.2), 0.95 + ((bi % 3) - 1) * 0.07, 1.25 + bi * 0.09, 0.3, g).castShadow = false;
      return g;
    }
    // G 扭蛋機 $2,000：透明圓頂彩色扭蛋＋燈泡圈＋投幣口＋展示扭蛋＋星星
    function makeGacha() {
      var g = new THREE.Group(), PK = PK_COLS;
      box(1.35, 0.16, 1.05, mat(0x8a2f3e, 0.7), 0, 0.08, 0, g);
      box(1.25, 1.18, 0.95, mat(0xd94f6d, 0.55), 0, 0.74, 0, g);
      [-0.64, 0.64].forEach(function (dx) { for (var k = 0; k < 4; k++) box(0.04, 0.16, 0.8, mat(k % 2 ? 0xffd166 : 0xffffff, 0.65), dx, 0.35 + k * 0.3, 0, g, false); });
      box(1.31, 0.14, 1.0, mat(0xffd166, 0.55), 0, 1.38, 0, g);
      decorSign('扭蛋', 0.82, 0, 1.02, 0.49, g, '#fff7ec', '#c94f6d', 120);
      box(0.2, 0.3, 0.05, mat(0x8a5a2e, 0.5, 0.4), 0.42, 1.02, 0.5, g, false);
      box(0.035, 0.16, 0.03, mat(0x2e2a30, 0.5), 0.42, 1.06, 0.54, g, false);
      sph(0.04, mat(0xffd166, 0.35, 0.6), 0.42, 0.92, 0.54, g);
      var knob = cyl(0.2, 0.2, 0.14, mat(0xffd166, 0.35, 0.45), -0.18, 0.58, 0.52, g, 28); knob.rotation.x = Math.PI / 2;
      box(0.3, 0.07, 0.05, mat(0x8a5a2e, 0.6), -0.18, 0.58, 0.6, g);
      box(0.62, 0.3, 0.06, mat(0x5a2432, 0.6), 0.12, 0.24, 0.49, g);
      box(0.5, 0.18, 0.04, mat(0x2e2a30, 0.5), 0.12, 0.24, 0.53, g, false);
      decorSign('★ 限定 ★', 0.95, 0, 0.34, 0.52, g, '#5a2432', '#ffd9e4', 72);
      cyl(0.62, 0.7, 0.18, mat(0xb83a54, 0.6), 0, 1.48, 0, g, 36);
      decorBeadRing(g, 0.8, 1.52, 22, 0xfff0bd, 0.04);
      for (var i = 0; i < 46; i++) {
        var a = i * 2.399, r = 0.14 + ((i * 31) % 46) / 100, y = 1.6 + ((i * 47) % 92) / 100;
        var cap = sph(0.165, mat(PK[i % PK.length], 0.35), Math.cos(a) * r, y, Math.sin(a) * r, g); cap.scale.y = 0.85;
        var top = sph(0.165, mat(0xffffff, 0.45), Math.cos(a) * r, y + 0.06, Math.sin(a) * r, g); top.scale.set(0.92, 0.42, 0.92);
      }
      var dome = sph(0.78, decorGlass(0.18), 0, 2.08, 0, g); dome.renderOrder = 6; dome.castShadow = false;
      sph(0.16, glowMat(0xffd166), 0, 2.92, 0, g); cone(0.09, 0.22, glowMat(0xffd166), 0, 3.1, 0, g, 8);
      decorStar(g, 0, 3.32, 0, 1.15); decorStar(g, -0.62, 2.62, 0.5, 0.8, 0xffffff); decorStar(g, 0.62, 2.62, 0.5, 0.8);
      decorCatHead(g, -0.48, 1.62, 0.48, 0.48, 0xfff6ea);
      [[-0.85, 0.22, 0.62, 0x6ec3df], [0.88, 0.22, 0.58, 0xef6f9c]].forEach(function (p) {
        var c = sph(0.21, mat(p[3], 0.35), p[0], p[1], p[2], g); c.scale.y = 0.88;
        var t = sph(0.21, mat(0xffffff, 0.45), p[0], p[1] + 0.08, p[2], g); t.scale.set(0.92, 0.45, 0.92);
      });
      g.scale.setScalar(0.88);
      return g;
    }
    // H 夾娃娃機 $3,000：粉色機身＋玻璃櫥窗貓娃娃堆＋抓爪＋跑馬燈＋操作台
    function makeClaw() {
      var g = new THREE.Group();
      box(1.65, 0.18, 1.1, mat(0xc94f6d, 0.65), 0, 0.09, 0, g);
      box(1.58, 2.35, 1.02, mat(0xf6a8bf, 0.6), 0, 1.35, 0, g);
      [-0.81, 0.81].forEach(function (dx) { for (var k = 0; k < 5; k++) box(0.04, 0.3, 0.9, mat(k % 2 ? 0xffffff : 0xffd166, 0.65), dx, 0.45 + k * 0.45, 0, g, false); });
      box(1.66, 0.22, 1.08, mat(PINK, 0.6), 0, 2.62, 0, g);
      decorSign('抓娃娃', 1.05, 0, 2.62, 0.56, g, '#fff7ec', '#c94f6d', 96);
      for (var li = 0; li < 9; li++) {
        var lx = -0.72 + li * 0.18;
        sph(0.045, glowMat(li % 2 ? 0xffd166 : 0xffffff), lx, 2.82, 0.56, g).castShadow = false;
        sph(0.04, glowMat(li % 2 ? 0xffffff : 0xffd166), lx, 0.18, 0.56, g).castShadow = false;
      }
      decorStar(g, -0.62, 2.62, 0.58, 0.85, 0xffffff); decorStar(g, 0.62, 2.62, 0.58, 0.85);
      box(1.34, 1.42, 0.06, mat(0xffeef4, 0.85), 0, 1.72, 0.52, g, false);
      var plush = [[-0.42, 1.26, 0.66, 0xfff6ea], [0.05, 1.22, 0.7, 0xf3e2c7], [0.48, 1.28, 0.64, 0xdfeef5], [-0.2, 1.54, 0.6, 0xf9c6d4], [0.36, 1.56, 0.58, 0xfff6ea]];
      plush.forEach(function (p) { decorCatHead(g, p[0], p[1], p[2], 0.52, p[3]); var b = sph(0.24, mat(p[3], 0.92), p[0], p[1] - 0.34, p[2] - 0.05, g); b.scale.y = 0.75; });
      [[-0.56, 1.78, 0.62, 0xf9c6d4], [0.58, 1.8, 0.6, 0xd8c7f2]].forEach(function (p) {
        sph(0.2, mat(p[3], 0.92), p[0], p[1], p[2], g).scale.set(1, 0.9, 0.8);
        [-0.1, 0.1].forEach(function (dx) { var e = sph(0.07, mat(p[3], 0.92), p[0] + dx, p[1] + 0.3, p[2], g); e.scale.set(0.65, 1.7, 0.5); });
        [-0.07, 0.07].forEach(function (dx) { sph(0.028, mat(0x33302e, 0.5), p[0] + dx, p[1] + 0.03, p[2] + 0.17, g); });
        sph(0.035, mat(0xe85d75, 0.7), p[0], p[1] - 0.05, p[2] + 0.18, g);
      });
      box(1.25, 0.07, 0.07, mat(0xb9c2cc, 0.35, 0.6), 0, 2.34, 0.68, g);
      box(0.22, 0.16, 0.18, mat(0xffd166, 0.5), 0.28, 2.26, 0.68, g);
      cyl(0.018, 0.018, 0.42, mat(0x666666, 0.5, 0.5), 0.28, 1.98, 0.68, g, 8);
      [-0.16, 0, 0.16].forEach(function (dx) { decorTube([[0.28, 1.78, 0.68], [0.28 + dx, 1.62, 0.72], [0.28 + dx * 1.25, 1.5, 0.68]], 0.028, mat(0x8a97a5, 0.3, 0.7), g); });
      var glass = box(1.34, 1.42, 0.04, decorGlass(0.13), 0, 1.72, 0.82, g, false); glass.renderOrder = 6;
      [[0, 2.45], [0, 0.99]].forEach(function (q) { box(1.44, 0.09, 0.08, mat(PINK, 0.6), q[0], q[1], 0.8, g, false); });
      [-0.7, 0.7].forEach(function (dx) { box(0.09, 1.5, 0.08, mat(PINK, 0.6), dx, 1.72, 0.8, g, false); });
      box(1.42, 0.42, 0.16, mat(0xfff7ec, 0.65), 0, 0.72, 0.55, g);
      cyl(0.035, 0.035, 0.24, mat(0x555555, 0.4, 0.5), -0.42, 0.98, 0.62, g, 10).rotation.x = 0.25;
      sph(0.09, mat(0xe85d75, 0.4), -0.42, 1.13, 0.65, g);
      var btn = cyl(0.1, 0.1, 0.06, glowMat(0xffd166), 0.05, 0.84, 0.65, g, 24); btn.rotation.x = Math.PI / 2;
      box(0.48, 0.26, 0.05, mat(0x5a2432, 0.6), 0.48, 0.68, 0.64, g);
      var prizeGlow = box(0.44, 0.22, 0.03, glowMat(0xfff0bd), 0.48, 0.68, 0.67, g, false); prizeGlow.material.emissiveIntensity = 0.35;
      decorSign('取物', 0.34, 0.48, 0.68, 0.7, g, '#5a2432', '#ffd9e4', 110);
      [-0.62, 0.62].forEach(function (dx) { sph(0.055, glowMat(0xfff0bd), dx, 2.38, 0.56, g).castShadow = false; });
      return g;
    }
    // J 暖爐 $1,600：磚造爐身＋拱門火口火焰＋花環燈串＋聖誕襪＋地毯＋柴堆
    function makeFireplace() {
      var g = new THREE.Group(), PK = PK_COLS;
      var rug = cyl(0.95, 0.95, 0.035, mat(0xc94f6d, 0.95), 0, 0.03, 0.95, g, 36); rug.scale.z = 0.62; rug.castShadow = false;
      var rug2 = cyl(0.72, 0.72, 0.04, mat(0xf9c6d4, 0.95), 0, 0.04, 0.95, g, 36); rug2.scale.z = 0.62; rug2.castShadow = false;
      box(2.05, 0.18, 1.15, mat(0x8a6a5a, 0.9), 0, 0.09, 0, g);
      box(1.9, 1.85, 0.92, mat(0xa85a44, 0.92), 0, 1.1, 0, g);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) {
        if (r > 0 && r < 4 && c > 0 && c < 3) continue;
        box(0.4, 0.2, 0.035, mat((r + c) % 2 ? 0xb9684e : 0x9c5040, 0.92), -0.72 + c * 0.48, 0.42 + r * 0.29, 0.48, g, false);
      }
      box(2.12, 0.18, 1.08, mat(WOOD_D, 0.8), 0, 2.12, 0, g);
      box(0.62, 0.72, 0.62, mat(0x9c5040, 0.92), 0.45, 2.55, -0.08, g);
      box(0.74, 0.12, 0.74, mat(0x7a4034, 0.9), 0.45, 2.95, -0.08, g);
      box(1.0, 0.98, 0.08, mat(0x2e211d, 0.95), 0, 0.78, 0.48, g, false);
      var arch = cyl(0.5, 0.5, 0.08, mat(0x2e211d, 0.95), 0, 1.27, 0.48, g, 32); arch.rotation.x = Math.PI / 2;
      torus(0.52, 0.055, mat(0xd9a05a, 0.75), 0, 1.27, 0.53, g, Math.PI);
      [-0.52, 0.52].forEach(function (dx) { box(0.1, 0.82, 0.06, mat(0xd9a05a, 0.75), dx, 0.86, 0.53, g, false); });
      [[-0.22, 0.42, 0.55, 0.5], [0.18, 0.42, 0.58, -0.45], [0, 0.55, 0.52, 0.15]].forEach(function (l) {
        var log = cyl(0.09, 0.09, 0.72, mat(0x6e4a32, 0.95), l[0], l[1], l[2], g, 14); log.rotation.z = Math.PI / 2; log.rotation.y = l[3];
      });
      [[0, 0.92, 0.56, 0.3, 0xff8a3c], [-0.24, 0.8, 0.58, 0.21, 0xffb03c], [0.25, 0.82, 0.58, 0.22, 0xff7a2e], [0, 0.78, 0.62, 0.18, 0xffd166]].forEach(function (f) {
        var fl = cone(f[3], f[3] * 2.6, glowMat(f[4]), f[0], f[1], f[2], g, 14); fl.scale.z = 0.55; fl.castShadow = false;
      });
      for (var si = 0; si < 14; si++) sph(0.028, glowMat(si % 2 ? 0xffd166 : 0xff8a3c), -0.35 + ((si * 37) % 70) / 100, 0.62 + ((si * 53) % 75) / 100, 0.66, g).castShadow = false;
      var halo = sph(0.72, new THREE.MeshBasicMaterial({ color: 0xffa54d, transparent: true, opacity: 0.14, depthWrite: false }), 0, 0.9, 0.62, g); halo.castShadow = false; halo.renderOrder = 5;
      decorTube([[-0.95, 2.02, 0.58], [-0.5, 1.84, 0.62], [0, 1.9, 0.64], [0.5, 1.84, 0.62], [0.95, 2.02, 0.58]], 0.055, mat(0x35965e, 0.92), g);
      for (var gi = 0; gi < 12; gi++) { var gx = -0.9 + gi * 0.164, gy = 1.93 - Math.sin(gi / 11 * Math.PI) * 0.09; sph(0.045, glowMat(PK[gi % PK.length]), gx, gy, 0.66, g).castShadow = false; }
      [[-0.62, 0xc73e2e], [0.62, 0x2a9d8f]].forEach(function (p) {
        box(0.2, 0.34, 0.06, mat(p[1], 0.9), p[0], 1.62, 0.56, g, false);
        box(0.2, 0.1, 0.065, mat(0xffffff, 0.9), p[0], 1.8, 0.56, g, false);
        var toe = sph(0.11, mat(p[1], 0.9), p[0] + 0.08, 1.44, 0.56, g); toe.scale.set(1.25, 0.7, 0.4);
      });
      decorCatHead(g, -0.62, 2.42, 0.28, 0.5, 0xfff6ea);
      cyl(0.07, 0.09, 0.28, mat(0xfff7ec, 0.8), 0.02, 2.35, 0.3, g);
      cone(0.05, 0.16, glowMat(0xffd166), 0.02, 2.58, 0.3, g, 10);
      box(0.34, 0.26, 0.06, mat(0xf9c6d4, 0.8), -0.05, 1.82, 0.5, g, false);
      decorSign('♥', 0.24, -0.05, 1.82, 0.54, g, '#f9c6d4', '#c94f6d', 150);
      box(0.4, 0.5, 0.05, mat(0xffd166, 0.55, 0.35), 0.78, 2.5, 0.32, g, false).rotation.y = -0.2;
      decorCatHead(g, 0.78, 2.52, 0.38, 0.42, 0xf3e2c7);
      [[1.15, 0.16, 0.55], [1.15, 0.16, 0.82], [1.15, 0.42, 0.68]].forEach(function (p) {
        var l = cyl(0.11, 0.11, 0.72, mat(0x6e4a32, 0.95), p[0], p[1], p[2], g, 14); l.rotation.z = Math.PI / 2;
        var e = cyl(0.1, 0.1, 0.03, mat(0xd9b48f, 0.95), p[0] + 0.37, p[1], p[2], g, 14); e.rotation.z = Math.PI / 2;
      });
      return g;
    }
    // L 許願池 $2,800：石造圓池＋貓咪雕像＋水弧＋燈籠＋睡蓮＋金幣
    function makeWishing() {
      var g = new THREE.Group();
      cyl(1.34, 1.48, 0.46, mat(0xa8b6c2, 0.88), 0, 0.23, 0, g, 40);
      cyl(1.4, 1.4, 0.14, mat(0xc7d3dd, 0.85), 0, 0.5, 0, g, 40);
      var w = cyl(1.16, 1.16, 0.06, new THREE.MeshPhysicalMaterial({ color: 0x6ec3df, transparent: true, opacity: 0.85, roughness: 0.08 }), 0, 0.56, 0, g, 40); w.castShadow = false;
      for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; box(0.34, 0.34, 0.08, mat(i % 2 ? 0xb9c8d4 : 0x9fb2c0, 0.9), Math.cos(a) * 1.38, 0.27, Math.sin(a) * 1.38, g, false).rotation.y = -a + Math.PI / 2; }
      for (var mi = 0; mi < 10; mi++) { var ma = mi * 2.5 + 0.4; sph(0.07, mat(0x6e9a6a, 0.95), Math.cos(ma) * 1.42, 0.48, Math.sin(ma) * 1.42, g).scale.y = 0.5; }
      cyl(0.26, 0.38, 1.2, mat(0xb9c8d4, 0.85), 0, 1.12, 0, g, 24);
      cyl(0.58, 0.44, 0.18, mat(0xc7d3dd, 0.85), 0, 1.78, 0, g, 30);
      var uw = cyl(0.46, 0.46, 0.05, new THREE.MeshPhysicalMaterial({ color: 0x8fd4f2, transparent: true, opacity: 0.85, roughness: 0.08 }), 0, 1.88, 0, g, 30); uw.castShadow = false;
      decorBeadRing(g, 0.6, 1.9, 20, 0xeaf7ff, 0.032);
      decorCatHead(g, 0, 2.36, 0, 0.92, 0xe8eef2);
      var cb = sph(0.34, mat(0xe8eef2, 0.9), 0, 1.98, 0.08, g); cb.scale.set(1, 0.75, 0.85);
      decorPaw(g, -0.42, 2.12, 0.36, 0.8, 0xe8eef2); decorPaw(g, 0.42, 2.12, 0.36, 0.8, 0xe8eef2);
      sph(0.11, glowMat(0xffd166), 0, 2.02, 0.48, g);
      decorWaterArc(g, -0.48, 1.86, 0.22, -1, 0.82); decorWaterArc(g, 0.48, 1.86, 0.22, 1, 0.82);
      for (var ci = 0; ci < 18; ci++) {
        var ca = ci * 2.4, cr = 0.55 + ((ci * 37) % 55) / 100;
        var coin = cyl(0.09, 0.09, 0.025, mat(0xf6b73c, 0.35, 0.55), Math.cos(ca) * cr, 0.6, Math.sin(ca) * cr, g, 18); coin.rotation.y = ci;
      }
      for (var ii = 0; ii < 8; ii++) { var ia = ii * 2.3; decorIngot(g, Math.cos(ia) * 1.05, 0.62, Math.sin(ia) * 1.05, 0.55); }
      [0.5, 0.82].forEach(function (r) { var t = torus(r, 0.016, mat(0xeaf7ff, 0.3), 0, 0.6, 0, g); t.rotation.x = Math.PI / 2; t.castShadow = false; });
      [[-0.95, 0.62, 0.65], [1.0, 0.62, 0.5], [-0.7, 0.62, -0.8]].forEach(function (p) { sph(0.1, mat(0xf9a8c0, 0.8), p[0], p[1], p[2], g); sph(0.055, glowMat(0xffd166), p[0], p[1] + 0.06, p[2], g); });
      [[-0.8, 0.6, -0.55], [0.85, 0.6, 0.72]].forEach(function (p, k) { cyl(0.16, 0.16, 0.025, mat(0x57b878, 0.85), p[0], p[1], p[2], g, 20); decorFlower(g, p[0], p[1] + 0.09, p[2], 0.9, k ? 0xffffff : 0xf9a8c0); });
      decorLantern(g, -1.25, 1.15, 0.55, 0xf9c6d4); decorLantern(g, 1.25, 1.15, 0.55, 0xfff0bd);
      decorStar(g, 0, 3.05, 0.25, 1.0); decorStar(g, -0.72, 2.6, 0.45, 0.75, 0xffffff); decorStar(g, 0.72, 2.6, 0.45, 0.75);
      g.scale.setScalar(0.92);
      return g;
    }
    var FURN_BUILDERS = {
      counter: makeCounter, shelf: makeShelf, fridge: makeFridge, bakery: makeBakery,
      ice: makeIce, coffee: makeCoffee, plant: makePlantFurn,
      table: makeTableFurn, rug: makeRug, xmastree: makeXmasTree,
      aquarium: makeAquarium, gacha: makeGacha, claw: makeClaw, fireplace: makeFireplace, wishing: makeWishing
    };
    var FURN_RADIUS = { counter: 1.7, shelf: 1.5, fridge: 1.2, bakery: 1.6, ice: 1.4, coffee: 1.3,
      plant: 0.7, table: 1.3, rug: 1.5, xmastree: 0.85, aquarium: 1.35, gacha: 0.85, claw: 0.95, fireplace: 1.25, wishing: 1.45 };


    /* ═══════════ 風格主題包：換造型不是只換色 ═══════════
       每款在家具本體上加專屬幾何裝飾（鳥居/拱門/霓虹/LED/X支撐），地板與牆壁換專屬紋理
       （榻榻米/淺木/棋盤格/發光格/水泥、障子/留白/粉紅/光牆/紅磚），同時把木色/粉色材質換成該風格材質色。
       單件購買或整套購買、每件家具與地板牆壁分開換（style 存 layout、floorStyle/wallStyle 存存檔）。 */
    var STYLE_PAL3D = { // [主體, 深色, 強調, 淺色]
      japanese: [0x9a5a34, 0x6e3b22, 0xc73e2e, 0xf3e2c7], nordic: [0xd9c3a5, 0xb59a78, 0x9db8a4, 0xf7f1e6],
      retro: [0xe85d75, 0xb83a4e, 0x2a9d8f, 0xfde8e0],    tech: [0x2b3442, 0x171d28, 0x22d3ee, 0x3d4a5f],
      industrial: [0x6b4a35, 0x3a3a3a, 0xb5533c, 0x8a7a6a], xmas: [0x8a4a32, 0x5c2e1e, 0xc73e2e, 0xf7ead2]
    };
    var FURN_DIM = { // [寬, 高, 深] 裝飾對位用
      shelf: [2.36, 2.2, 0.66], fridge: [1.74, 2.43, 0.79], bakery: [2.6, 1.85, 1.05], ice: [2.14, 1.25, 1.04],
      coffee: [2.0, 1.85, 0.95], counter: [2.8, 1.55, 1.05], plant: [0.85, 1.95, 0.85], table: [1.9, 0.85, 1.9], rug: [2.7, 0.06, 2.7], xmastree: [1.56, 2.95, 1.56], aquarium: [2.5, 2.6, 1.15], gacha: [1.8, 3.0, 1.2], claw: [1.7, 2.85, 1.2], fireplace: [2.5, 3.05, 1.5], wishing: [2.9, 3.0, 2.9]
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
      if (type === 'table') return g; // 桌椅風格只需要改顏色（上面已換材質色），不加多餘模型
      var dim = FURN_DIM[type] || [2, 1.8, 0.9], W = dim[0], H = dim[1], D = dim[2], hw = W / 2, hd = D / 2;
      var M = function (c, r, m) { return mat(c, r == null ? 0.75 : r, m || 0); };
      if (type === 'rug') { // 地毯：花紋圈＋主題圖案貼在毯面上，不加屋頂
        var ringCols = { japanese: 0xc73e2e, nordic: 0xb59a78, retro: 0x2a9d8f, tech: 0x22d3ee, industrial: 0x3a3a3a, xmas: 0x2e6b43 };
        var ring = torus(1.18, 0.045, style === 'tech' ? glowMat(0x22d3ee) : M(ringCols[style], 0.9), 0, 0.055, 0, g);
        ring.rotation.x = Math.PI / 2; ring.castShadow = false;
        if (style === 'japanese') sph(0.3, M(0xc73e2e, 0.9), 0, 0.05, 0, g).scale.y = 0.18;
        if (style === 'retro') [[-0.7, -0.5], [0.7, 0.5]].forEach(function (pp) {
          cone(0.13, 0.1, glowMat(0xffd166), pp[0], 0.07, pp[1], g, 5); });
        if (style === 'xmas') { cone(0.22, 0.1, glowMat(0xffd166), 0, 0.07, 0, g, 5);
          sph(0.09, M(0xc73e2e, 0.8), 0, 0.09, 0, g).scale.y = 0.5; }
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
        case 'xmas': // 雪屋頂＋花環燈串＋拐杖糖柱＋花環＋金星（A 經典聖誕：紅綠金）
          var snowM = M(0xffffff, 0.95), greenM = M(0x2e6b43, 0.9);
          box(W + 0.22, 0.14, D + 0.18, snowM, 0, H + 0.1, 0, g); // 雪屋頂
          for (var s2 = 0; s2 < 7; s2++) // 屋頂前緣雪球垂邊
            sph(0.09, snowM, -hw + s2 * W / 6, H + 0.03, hd + 0.06, g).scale.y = 0.75;
          cone(0.14, 0.2, glowMat(0xffd166), 0, H + 0.3, hd - 0.05, g, 5); // 金星
          for (var gi = 0; gi <= 10; gi++) { // 花環燈串垂弧
            var gx2 = -hw + gi * W / 10, gy2 = H - 0.12 - Math.sin(gi / 10 * Math.PI) * 0.16;
            sph(0.07, greenM, gx2, gy2, hd + 0.05, g);
            if (gi % 2) sph(0.038, glowMat(gi % 4 === 1 ? 0xe85d75 : 0xffd166), gx2, gy2 - 0.03, hd + 0.1, g);
          }
          [-hw - 0.02, hw + 0.02].forEach(function (x) { // 拐杖糖柱（紅白相間）
            for (var ci = 0; ci < 8; ci++)
              cyl(0.055, 0.055, H / 8, M(ci % 2 ? 0xffffff : 0xc73e2e, 0.6), x, H / 16 + ci * H / 8, hd + 0.02, g);
          });
          var wreath = torus(0.21, 0.075, greenM, 0, H * 0.42, hd + 0.06, g); // 正面花環
          for (var wi = 0; wi < 8; wi++) { var wa = wi * Math.PI / 4;
            sph(0.04, wi % 2 ? glowMat(0xffd166) : M(0xe85d75, 0.6),
              Math.cos(wa) * 0.21, H * 0.42 + Math.sin(wa) * 0.21, hd + 0.13, g); }
          box(0.2, 0.09, 0.05, M(0xc73e2e, 0.7), 0, H * 0.42 - 0.26, hd + 0.08, g, false); // 蝴蝶結
          sph(0.045, glowMat(0xffd166), 0, H * 0.42 - 0.26, hd + 0.12, g);
          box(W + 0.06, 0.09, 0.05, M(0xc73e2e, 0.75), 0, 0.07, hd + 0.03, g, false); // 紅金底座邊
          box(W + 0.06, 0.03, 0.055, glowMat(0xffd166), 0, 0.13, hd + 0.03, g, false);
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

    // 貨架面板點選標示：金色光圈＋上方跳動箭頭，讓玩家一眼認出是哪一座
    var locateRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.04, 48),
      new THREE.MeshBasicMaterial({ color: 0xf5a623, transparent: true, opacity: 0.95,
        side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
    locateRing.rotation.x = -Math.PI / 2;
    locateRing.position.y = 0.06;
    locateRing.renderOrder = 30;
    locateRing.visible = false;
    scene.add(locateRing);
    var locateArrow = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 20),
      new THREE.MeshBasicMaterial({ color: 0xf5a623, transparent: true, opacity: 0.96, depthTest: false }));
    locateArrow.rotation.x = Math.PI; // 尖端朝下指著貨架
    locateArrow.renderOrder = 31;
    locateArrow.visible = false;
    scene.add(locateArrow);
    var locateBaseY = 3;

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
      var carry = new THREE.Group(); // 小雪收貨時抱的紙箱
      box(0.62, 0.5, 0.5, mat(0xc98d5a, 0.9), 0, 0, 0, carry);
      box(0.64, 0.08, 0.52, mat(0xe8c39a, 0.9), 0, 0.27, 0, carry, false);
      box(0.14, 0.52, 0.52, mat(0xf7f3ea, 0.85), 0, 0.01, 0, carry, false); // 封箱膠帶
      box(0.3, 0.2, 0.02, mat(0xfff8ee, 0.85), 0, 0.02, 0.26, carry, false); // 貨運標籤
      carry.position.set(0.55, 0.68, 0.16); carry.visible = false; g.add(carry);
      g.userData = { plane: plane, bub: bub, name: name, carry: carry, target: new THREE.Vector3(), groundY: 0,
        svgKey: c.svg, bubble: null, nameText: null, phase: Math.random() * 6.28, speed: 2.3,
        // 駐店寵物隨意走動：idle 停留趴下 / walk 走去下一個點；flip 面向移動方向（左右翻面）
        wander: !!c.wander, svgIdle: c.svg, svgWalk: c.svgWalk || c.svg, pose: 'idle',
        wState: 'idle', wWait: 0.6 + Math.random() * 1.2, wSpeed: 1, flip: 1, wBubble: null };
      return g;
    }
    /* ═══════════ 台灣街景（B）：店外人行道／馬路／騎樓招牌／機車格／紅綠燈＋路過的貓 ═══════════
       南、東兩側開放面外是人行道＋馬路＋斑馬線；北、西牆後是鄰棟建築與直式招牌。
       路人用小窩原像素貓 billboard 在人行道走動、過斑馬線。擴店時依新店面尺寸重建。 */
    var streetGroup = new THREE.Group(); scene.add(streetGroup);
    var streetCats = [], trafficMats = [], streetLampMats = [];
    var streetMatCache = {};
    function sm(color, rough) {
      var key = color + '|' + (rough || 0.9);
      if (!streetMatCache[key]) streetMatCache[key] = mat(color, rough);
      return streetMatCache[key];
    }
    function sbox(w, h, d, material, x, y, z, parent) { // 街景大件不投陰影（鄰棟擋住陽光會整間店變暗）
      var m = box(w, h, d, material, x, y, z, parent || streetGroup, false);
      m.receiveShadow = true;
      return m;
    }
    function streetTex(draw, w, h) {
      var c = document.createElement('canvas'); c.width = w || 256; c.height = h || 256;
      draw(c.getContext('2d'), c.width, c.height);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      return t;
    }
    var sidewalkTex = streetTex(function (g) {
      g.fillStyle = '#d9d0bf'; g.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 500; i++) {
        g.fillStyle = 'rgba(' + (150 + Math.random() * 60) + ',' + (135 + Math.random() * 50) + ',110,0.25)';
        g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
      }
      g.strokeStyle = 'rgba(120,105,85,0.65)'; g.lineWidth = 4;
      g.strokeRect(0, 0, 256, 256);
      g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    });
    var asphaltTex = streetTex(function (g) {
      g.fillStyle = '#3c4149'; g.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 700; i++) {
        g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.09) + ')';
        g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
    });
    function slabTex(base, w, d, unit) {
      var t = base.clone(); t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / unit), Math.max(1, d / unit));
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 });
    }
    function facadeTex(base, litRatio) {
      return streetTex(function (g) {
        g.fillStyle = base; g.fillRect(0, 0, 256, 384);
        g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, 352, 256, 32); // 騎樓陰影帶
        for (var r = 0; r < 6; r++) for (var col = 0; col < 4; col++) {
          var lit = Math.random() < litRatio;
          g.fillStyle = lit ? '#ffd9a0' : '#7d94a8';
          g.fillRect(22 + col * 58, 26 + r * 54, 38, 36);
          g.strokeStyle = 'rgba(70,60,50,0.7)'; g.lineWidth = 3;
          g.strokeRect(22 + col * 58, 26 + r * 54, 38, 36);
          g.beginPath(); g.moveTo(41 + col * 58, 26 + r * 54); g.lineTo(41 + col * 58, 62 + r * 54); g.stroke();
          if (Math.random() < 0.35) { // 冷氣室外機
            g.fillStyle = '#c9ced4'; g.fillRect(26 + col * 58, 64 + r * 54, 26, 14);
            g.strokeStyle = 'rgba(90,95,100,0.8)'; g.lineWidth = 1.5;
            g.strokeRect(26 + col * 58, 64 + r * 54, 26, 14);
          }
        }
      }, 256, 384);
    }
    function vsignTex(text, bg) {
      return streetTex(function (g) {
        g.fillStyle = bg; g.fillRect(0, 0, 128, 512);
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 6; g.strokeRect(8, 8, 112, 496);
        g.fillStyle = '#ffffff'; g.textAlign = 'center';
        g.font = 'bold 76px "PingFang TC","Microsoft JhengHei",sans-serif';
        text.split('').forEach(function (ch, i) { g.fillText(ch, 64, 118 + i * 108); });
      }, 128, 512);
    }
    function streetTree(x, z, s) {
      var g = new THREE.Group(); g.position.set(x, -0.58, z); g.scale.setScalar(s || 1); streetGroup.add(g);
      cyl(0.55, 0.65, 0.35, sm(0x9a8a76, 0.95), 0, 0.17, 0, g, 14).castShadow = false; // 樹穴
      cyl(0.09, 0.13, 1.5, sm(0x6b4a2e, 0.95), 0, 0.95, 0, g, 10);
      [[0, 2.15, 0, 0.95], [-0.55, 1.8, 0.2, 0.65], [0.55, 1.85, -0.15, 0.7], [0.1, 2.6, 0.25, 0.6]].forEach(function (p, i) {
        var leaf = sphLow(p[3], sm([0x2e7d4f, 0x35965e, 0x256b43, 0x3fae6a][i % 4], 0.95), p[0], p[1], p[2], g);
        leaf.castShadow = true;
      });
      return g;
    }
    function streetLamp(x, z, rotY) {
      var g = new THREE.Group(); g.position.set(x, -0.58, z); g.rotation.y = rotY || 0; streetGroup.add(g);
      cyl(0.06, 0.08, 3.4, sm(0x3a4048, 0.6), 0, 1.7, 0, g, 10);
      var arm = box(0.07, 0.07, 1.1, sm(0x3a4048, 0.6), 0, 3.38, 0.5, g);
      arm.castShadow = false;
      var bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffd98a, emissiveIntensity: 0.3, roughness: 0.4 });
      streetLampMats.push(bulbMat);
      var bulb = sphLow(0.12, bulbMat, 0, 3.3, 1.0, g); bulb.castShadow = false;
      cyl(0.26, 0.34, 0.16, sm(0x3a4048, 0.6), 0, 3.48, 1.0, g, 14).castShadow = false;
      return g;
    }
    function scooter(x, z, rotY, color) {
      var g = new THREE.Group(); g.position.set(x, -0.58, z); g.rotation.y = rotY; streetGroup.add(g);
      var body = sm(color, 0.45), dark = sm(0x23272e, 0.7);
      [[0, 0.62], [0, -0.62]].forEach(function (p) { // 輪胎＋輪框
        var wheel = cyl(0.27, 0.27, 0.13, dark, p[0], 0.27, p[1], g, 18);
        wheel.rotation.z = Math.PI / 2;
        var hub = cyl(0.11, 0.11, 0.15, sm(0xc9ced4, 0.4), p[0], 0.27, p[1], g, 12);
        hub.rotation.z = Math.PI / 2; hub.castShadow = false;
      });
      box(0.42, 0.1, 0.85, dark, 0, 0.42, 0.05, g); // 踏板
      var shield = box(0.5, 0.95, 0.16, body, 0, 0.85, 0.58, g); shield.rotation.x = -0.22; // 前擋板
      box(0.34, 0.22, 0.1, sm(0xfff2c8, 0.35), 0, 1.22, 0.66, g, false); // 大燈
      box(0.55, 0.5, 0.85, body, 0, 0.68, -0.42, g); // 車身
      box(0.5, 0.16, 0.95, dark, 0, 1.0, -0.4, g); // 坐墊
      box(0.52, 0.42, 0.45, dark, 0, 1.28, -0.85, g); // 後置物箱
      var bar = cyl(0.035, 0.035, 0.72, sm(0x555c66, 0.4), 0, 1.42, 0.5, g, 8);
      bar.rotation.z = Math.PI / 2; bar.castShadow = false;
      [-0.34, 0.34].forEach(function (dx) { // 後照鏡
        var stem = cyl(0.02, 0.02, 0.3, dark, dx, 1.58, 0.5, g, 6);
        stem.rotation.z = dx > 0 ? -0.3 : 0.3; stem.castShadow = false;
        box(0.2, 0.13, 0.04, dark, dx * 1.25, 1.74, 0.5, g, false);
      });
      var stand = cyl(0.025, 0.025, 0.55, dark, -0.3, 0.22, -0.15, g, 6); // 側柱
      stand.rotation.z = 0.55; stand.castShadow = false;
      g.rotation.z = 0.045; // 停車微傾
      return g;
    }
    function buildStreet() {
      clearGroup(streetGroup);
      streetCats = []; trafficMats = []; streetLampMats = [];
      var W = roomW, D = roomD, SW = 5.2, RD = 5.4, topY = -0.58;
      // 人行道（南＋東 L 形）與馬路
      sbox(W + SW + 7, 0.24, SW, slabTex(sidewalkTex, W + SW + 7, SW, 2.6), (SW - 7) / 2 + 0, topY - 0.12, D / 2 + SW / 2);
      sbox(SW, 0.24, D + 3.5, slabTex(sidewalkTex, SW, D + 3.5, 2.6), W / 2 + SW / 2, topY - 0.12, -1.75 + 0);
      sbox(SW, 0.24, D + SW + 3.5, slabTex(sidewalkTex, SW, D + SW + 3.5, 2.6), -W / 2 - SW / 2 + 1.2, topY - 0.12, (SW - 3.5) / 2); // 西側窄人行道（窗外）
      sbox(W + SW + RD + 9, 0.18, RD, slabTex(asphaltTex, W + SW + RD + 9, RD, 3.4), (SW + RD - 9) / 2, topY - 0.17, D / 2 + SW + RD / 2);
      sbox(RD, 0.18, D + SW + RD + 4, slabTex(asphaltTex, RD, D + SW + RD + 4, 3.4), W / 2 + SW + RD / 2, topY - 0.17, (SW + RD - 4) / 2);
      // 路緣＋紅線（台灣紅線禁停）
      sbox(W + SW + 7, 0.3, 0.28, sm(0xb9ac97, 0.95), (SW - 7) / 2, topY - 0.1, D / 2 + SW + 0.05);
      sbox(0.28, 0.3, D + SW + 3.5, sm(0xb9ac97, 0.95), W / 2 + SW + 0.05, topY - 0.1, (SW - 3.5) / 2);
      sbox(W * 0.55, 0.05, 0.22, sm(0xc73e2e, 0.8), -W * 0.18, topY + 0.03, D / 2 + SW - 0.12);
      sbox(0.22, 0.05, D * 0.5, sm(0xc73e2e, 0.8), W / 2 + SW - 0.12, topY + 0.03, -D * 0.2);
      // 車道線：南路黃虛線、東路白虛線
      for (var lx = -W / 2 - 6; lx < W / 2 + SW + RD; lx += 2.4)
        sbox(1.3, 0.04, 0.18, sm(0xf2c94c, 0.7), lx, topY - 0.05, D / 2 + SW + RD / 2);
      for (var lz = -D / 2 - 2; lz < D / 2 + SW + RD; lz += 2.4)
        sbox(0.18, 0.04, 1.3, sm(0xf2ecdf, 0.7), W / 2 + SW + RD / 2, topY - 0.05, lz);
      // 斑馬線（東南角兩向）
      for (var cz = 0; cz < 6; cz++)
        sbox(2.6, 0.045, 0.55, sm(0xf7f3ea, 0.75), W / 2 + 2.7, topY - 0.045, D / 2 + SW + 0.75 + cz * 0.82);
      for (var cx = 0; cx < 6; cx++)
        sbox(0.55, 0.045, 2.6, sm(0xf7f3ea, 0.75), W / 2 + SW + 0.75 + cx * 0.82, topY - 0.045, D / 2 + 2.7);
      // 入口台階（店門口棚子已移除）
      sbox(2.6, 0.22, 1.1, sm(0xcbbda6, 0.95), -2.2, -0.47, D / 2 + 0.55);
      sbox(2.6, 0.22, 0.7, sm(0xb9ac97, 0.95), -2.2, -0.25, D / 2 + 0.35);
      // 鄰棟建築（北＋西牆後）＋騎樓柱列（後方招牌已全數移除）
      var bCols = ['#cbb59a', '#b8a6c9', '#a9c6b8', '#d9b48f', '#b5c4d6', '#d6a6a6'];
      var si = 0;
      function building(x, z, w, d, h, rotY) {
        var g = new THREE.Group(); g.position.set(x, topY, z); g.rotation.y = rotY || 0; streetGroup.add(g);
        var facade = new THREE.MeshStandardMaterial({ map: facadeTex(bCols[si % bCols.length], 0.32), roughness: 0.95 });
        sbox(w, h, d, facade, 0, h / 2, 0, g);
        sbox(w + 0.3, 0.35, d + 0.3, sm(0x8a7a68, 0.95), 0, h + 0.17, 0, g); // 屋頂女兒牆
        sbox(w * 0.34, 0.9, d * 0.4, sm(0xa99a88, 0.95), -w * 0.2, h + 0.75, 0, g); // 頂樓加蓋
        cyl(0.55, 0.55, 1.0, sm(0xc9ced4, 0.6), w * 0.28, h + 0.85, 0, g, 14).castShadow = false; // 水塔
        // 騎樓：柱列＋雨遮（朝 +z 面）
        for (var px = -w / 2 + 0.5; px <= w / 2 - 0.4; px += 1.9)
          cyl(0.14, 0.14, 2.9, sm(0xd9cfbc, 0.9), px, 1.45, d / 2 + 0.85, g, 10).castShadow = false;
        sbox(w, 0.22, 1.15, sm(0xb9ac97, 0.9), 0, 3.0, d / 2 + 0.55, g);
        si++;
        return g;
      }
      building(-W / 2 + 2.2, -D / 2 - 3.4, 7.5, 4.2, 10.5, 0);
      building(0.6, -D / 2 - 3.8, 8.5, 4.6, 13, 0);
      building(W / 2 - 1.6, -D / 2 - 3.4, 7, 4.2, 9, 0);
      building(-W / 2 - 4.6, -D / 2 + 2.4, 7.5, 4.2, 11.5, Math.PI / 2);
      building(-W / 2 - 4.9, 1.2, 8, 4.4, 8.5, Math.PI / 2);
      // 機車停車格＋機車（南側人行道邊；東側留給卸貨區）
      for (var mi = 0; mi < 4; mi++) {
        var mx = W / 2 - 5.4 + mi * 1.85;
        sbox(0.12, 0.04, 1.7, sm(0xf7f3ea, 0.75), mx - 0.85, topY + 0.02, D / 2 + SW - 0.95);
        sbox(1.7, 0.04, 0.12, sm(0xf7f3ea, 0.75), mx, topY + 0.02, D / 2 + SW - 1.78);
      }
      scooter(W / 2 - 5.4, D / 2 + SW - 0.95, 0, 0xd64541);
      scooter(W / 2 - 3.55, D / 2 + SW - 0.95, 0, 0x2471a3);
      scooter(W / 2 - 1.7, D / 2 + SW - 0.95, 0, 0xf2c94c);
      // 紅綠燈（東南角）
      var tl = new THREE.Group(); tl.position.set(W / 2 + SW - 0.55, topY, D / 2 + SW - 0.55); streetGroup.add(tl);
      cyl(0.07, 0.09, 4.3, sm(0x3a4048, 0.55), 0, 2.15, 0, tl, 10);
      var tlArm = box(0.08, 0.08, 2.2, sm(0x3a4048, 0.55), 0, 4.25, 1.0, tl); tlArm.castShadow = false;
      sbox(0.42, 1.25, 0.34, sm(0x23272e, 0.6), 0, 3.55, 2.0, tl);
      [0xe74c3c, 0xf2c94c, 0x2ecc71].forEach(function (col, i) {
        var m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.15, roughness: 0.4 });
        trafficMats.push(m);
        var lamp = sphLow(0.14, m, 0, 3.95 - i * 0.4, 2.19, tl); lamp.castShadow = false;
        var lamp2 = sphLow(0.14, m, 0.22, 3.95 - i * 0.4, 2.0, tl); lamp2.castShadow = false;
      });
      // 路燈＋行道樹＋電線桿
      streetLamp(-W / 2 + 1.2, D / 2 + 0.9, 0);
      streetLamp(W / 2 - 2.2, D / 2 + 0.9, 0);
      streetLamp(W / 2 + 0.9, -D / 2 + 1.4, Math.PI / 2);
      streetTree(-W / 2 - 2.4, D / 2 + 4.3, 0.85);
      streetTree(W / 2 - 5.2, D / 2 + SW - 1.0, 0.95);
      streetTree(W / 2 + SW - 1.0, -D / 2 - 0.6, 1.0);
      streetTree(W / 2 + 1.6, D / 2 + SW - 1.0, 0.85);
      var pole = new THREE.Group(); pole.position.set(-W / 2 - 2.6, topY, D / 2 + SW - 0.7); streetGroup.add(pole);
      cyl(0.11, 0.14, 6.4, sm(0x7a7f87, 0.8), 0, 3.2, 0, pole, 10);
      box(1.9, 0.12, 0.12, sm(0x6b4a2e, 0.9), 0, 5.9, 0, pole, false);
      box(1.5, 0.12, 0.12, sm(0x6b4a2e, 0.9), 0, 5.35, 0, pole, false);
      cyl(0.34, 0.34, 0.95, sm(0x9aa4b2, 0.55), 0.55, 4.75, 0, pole, 14).castShadow = false; // 變壓器
      var wireMat = new THREE.LineBasicMaterial({ color: 0x2b2f36, transparent: true, opacity: 0.75 });
      [[-0.85, 5.95], [0, 6.05], [0.85, 5.95]].forEach(function (wp) {
        var pts = [];
        for (var wi = 0; wi <= 16; wi++) {
          var f = wi / 16;
          pts.push(new THREE.Vector3(
            -W / 2 - 2.6 + wp[0] + f * (W + 6),
            topY + wp[1] - Math.sin(f * Math.PI) * 0.55,
            D / 2 + SW - 0.7 - f * 1.2));
        }
        streetGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
      });
      // 公車站牌＋三角錐（街道花箱已移除）
      var bus = new THREE.Group(); bus.position.set(-W / 2 + 4.6, topY, D / 2 + SW - 0.75); streetGroup.add(bus);
      cyl(0.05, 0.05, 2.9, sm(0x555c66, 0.5), 0, 1.45, 0, bus, 8).castShadow = false;
      var busSign = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.07),
        new THREE.MeshBasicMaterial({ map: vsignTex('公車', '#2471a3') }));
      busSign.position.set(0, 2.55, 0); bus.add(busSign);
      [[W / 2 + SW + 0.9, D / 2 + 4.6], [W / 2 + 4.4, D / 2 + SW + 0.9], [-W / 2 - 1.2, D / 2 + SW + 0.9]].forEach(function (p) {
        var coneG = new THREE.Group(); coneG.position.set(p[0], topY - 0.08, p[1]); streetGroup.add(coneG);
        cone(0.26, 0.72, sm(0xe67e22, 0.75), 0, 0.36, 0, coneG, 14);
        cyl(0.17, 0.2, 0.16, sm(0xf7f3ea, 0.7), 0, 0.4, 0, coneG, 14).castShadow = false;
        sbox(0.55, 0.07, 0.55, sm(0xd35400, 0.8), 0, 0.035, 0, coneG);
      });
      // 東側卸貨區（A）：東側人行道黃框＋斜紋＋卸貨區立牌，貨車停東側馬路靠路緣卸貨
      var zoneX0 = W / 2 + 0.55, zoneX1 = W / 2 + SW - 0.45, zoneZ0 = -2.0, zoneZ1 = 4.55;
      var zoneFill = new THREE.Mesh(new THREE.PlaneGeometry(zoneX1 - zoneX0, zoneZ1 - zoneZ0),
        new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.13, depthWrite: false }));
      zoneFill.rotation.x = -Math.PI / 2;
      zoneFill.position.set((zoneX0 + zoneX1) / 2, topY + 0.035, (zoneZ0 + zoneZ1) / 2);
      zoneFill.renderOrder = 2; streetGroup.add(zoneFill);
      var zoneMat = sm(0xf2c94c, 0.65);
      sbox(zoneX1 - zoneX0, 0.05, 0.22, zoneMat, (zoneX0 + zoneX1) / 2, topY + 0.045, zoneZ0);
      sbox(zoneX1 - zoneX0, 0.05, 0.22, zoneMat, (zoneX0 + zoneX1) / 2, topY + 0.045, zoneZ1);
      sbox(0.22, 0.05, zoneZ1 - zoneZ0, zoneMat, zoneX0, topY + 0.045, (zoneZ0 + zoneZ1) / 2);
      sbox(0.22, 0.05, zoneZ1 - zoneZ0, zoneMat, zoneX1, topY + 0.045, (zoneZ0 + zoneZ1) / 2);
      for (var hz = zoneZ0 + 0.8; hz < zoneZ1 - 0.4; hz += 1.35) { // 斜紋警示
        var hatch = sbox(1.15, 0.04, 0.2, zoneMat, zoneX1 - 0.55, topY + 0.04, hz);
        hatch.rotation.y = 0.7;
      }
      var zoneSign = new THREE.Group(); zoneSign.position.set(zoneX1 - 0.15, topY, zoneZ1 - 0.25); streetGroup.add(zoneSign);
      cyl(0.045, 0.045, 2.5, sm(0x555c66, 0.5), 0, 1.25, 0, zoneSign, 8).castShadow = false;
      var zoneTex = streetTex(function (g) {
        g.fillStyle = '#fff8ee'; g.fillRect(0, 0, 256, 256);
        g.strokeStyle = '#e8a13a'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 236);
        g.fillStyle = '#8a5a00'; g.textAlign = 'center';
        g.font = '900 62px "PingFang TC","Microsoft JhengHei",sans-serif';
        g.fillText('卸貨區', 128, 118);
        g.font = '900 44px sans-serif'; g.fillText('🚚', 128, 196);
      });
      zoneTex.wrapS = zoneTex.wrapT = THREE.ClampToEdgeWrapping;
      var zoneBoard = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 0.07),
        new THREE.MeshBasicMaterial({ map: zoneTex }));
      zoneBoard.position.set(0, 2.35, 0); zoneBoard.rotation.y = Math.PI / 4; zoneSign.add(zoneBoard);
      // 路過的貓：原像素貓走人行道／過斑馬線，提著購物袋
      var PixRef = window.Pix;
      if (PixRef && PixRef.sprite) {
        var paths = [
          { ax: 'x', fixed: D / 2 + 2.5, from: -W / 2 - 7, to: W / 2 + SW + 5, cat: 'orange', speed: 1.25, off: 0.15, bag: 0xf2c94c },
          { ax: 'x', fixed: D / 2 + 4.1, from: W / 2 + SW + 4, to: -W / 2 - 6, cat: 'gray', speed: 1.05, off: 0.55, bag: 0x6ec3df },
          { ax: 'z', fixed: W / 2 + 2.6, from: -D / 2 - 5, to: D / 2 + SW + 3, cat: 'calico', speed: 1.15, off: 0.35, bag: 0xef6f9c },
          { ax: 'z', fixed: W / 2 + 2.7, from: D / 2 + SW - 1.1, to: D / 2 + SW + RD + 0.6, cat: 'black', speed: 0.95, off: 0.7, bag: 0x57a773 },
          { ax: 'x', fixed: D / 2 + 3.3, from: -W / 2 - 5, to: W / 2 + 3, cat: 'siamese', speed: 1.4, off: 0.85, bag: 0xb388eb }
        ];
        paths.forEach(function (p) {
          var g = new THREE.Group(); streetGroup.add(g);
          var size = 1.38;
          var plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
            new THREE.MeshBasicMaterial({ map: catTexture(PixRef.sprite(p.cat, 'happy')), transparent: true, alphaTest: 0.08, depthWrite: false }));
          plane.position.y = size / 2; plane.renderOrder = 6;
          g.add(plane);
          var bag = box(0.34, 0.42, 0.16, sm(p.bag, 0.7), 0.58, 0.42, 0, g, false);
          box(0.34, 0.09, 0.17, sm(0xf7f3ea, 0.8), 0.58, 0.66, 0, g, false);
          streetCats.push({ g: g, plane: plane, bag: bag, path: p, phase: Math.random() * 6.28, flip: 1 });
        });
      }
    }
    function streetStep(dt, t) {
      // 紅綠燈 9 秒一輪：綠 4s → 黃 1s → 紅 4s
      if (trafficMats.length === 3) {
        var cyc = t % 9;
        trafficMats[0].emissiveIntensity = cyc >= 5 ? 1.6 : 0.12;
        trafficMats[1].emissiveIntensity = (cyc >= 4 && cyc < 5) ? 1.6 : 0.12;
        trafficMats[2].emissiveIntensity = cyc < 4 ? 1.6 : 0.12;
      }
      streetLampMats.forEach(function (m) { m.emissiveIntensity = 0.25 + lampFactor * 1.5; });
      var right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      streetCats.forEach(function (c) {
        var p = c.path, len = Math.abs(p.to - p.from);
        var prog = reduceMotion ? p.off : ((t * p.speed / len + p.off) % 2);
        var f = prog < 1 ? prog : 2 - prog; // 來回走
        var dir = (prog < 1 ? 1 : -1) * Math.sign(p.to - p.from);
        var pos = p.from + (p.to - p.from) * f;
        var bob = reduceMotion ? 0 : Math.abs(Math.sin(t * 8 + c.phase)) * 0.07;
        if (p.ax === 'x') c.g.position.set(pos, -0.58 + bob, p.fixed);
        else c.g.position.set(p.fixed, -0.58 + bob, pos);
        var vx = p.ax === 'x' ? dir : 0, vz = p.ax === 'z' ? dir : 0;
        var side = vx * right.x + vz * right.z;
        if (Math.abs(side) > 0.18) c.flip = side > 0 ? 1 : -1;
        c.plane.quaternion.copy(camera.quaternion);
        c.plane.scale.x = c.flip;
        if (!reduceMotion) c.plane.rotateZ(Math.sin(t * 8 + c.phase) * 0.045);
        c.bag.position.x = 0.58 * c.flip;
        c.bag.position.y = 0.42 + (reduceMotion ? 0 : Math.sin(t * 8 + c.phase) * 0.05);
      });
    }
    buildStreet();

    /* ═══════════ 東側卸貨：貨車進場／卸貨／離場（A 東側卸貨區） ═══════════
       訂貨後貨車沿東側馬路開到卸貨區旁停好、開後門放斜坡與紙箱；
       小雪（store.js 路線）走來收貨抱回店裡；最後一張訂單入庫後貨車開走。 */
    var deliveryGroup = new THREE.Group(); scene.add(deliveryGroup);
    var truck = null, truckParts = null, deliveryBoxes = [];
    function truckSideTex() {
      var t = streetTex(function (g) {
        g.fillStyle = '#fff8ee'; g.fillRect(0, 0, 512, 256);
        g.fillStyle = '#f0708d'; g.fillRect(0, 196, 512, 60);
        g.fillStyle = '#d94f73'; g.textAlign = 'center';
        g.font = '900 74px "PingFang TC","Microsoft JhengHei",sans-serif';
        g.fillText('喵喵物流', 256, 118);
        g.font = '52px sans-serif'; g.fillText('🐾', 256, 182);
      }, 512, 256);
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    }
    function buildTruck() {
      var g = new THREE.Group();
      var white = new THREE.MeshStandardMaterial({ color: 0xfff8ee, emissive: 0x8a7a68, emissiveIntensity: 0.28, roughness: 0.55 }), pink = sm(0xf0708d, 0.5), teal = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, emissive: 0x0d4f46, emissiveIntensity: 0.35, roughness: 0.45 }),
        dark = sm(0x23272e, 0.7), glass = sm(0x9fd4e8, 0.25), chrome = sm(0xc9ced4, 0.35);
      // 貨廂（車頭朝 -z、後門朝 +z）
      box(2.55, 2.55, 4.35, white, 0, 1.95, 0.62, g);
      box(2.6, 0.28, 4.4, pink, 0, 0.82, 0.62, g, false); // 粉紅腰線
      box(2.62, 0.16, 4.42, white, 0, 3.3, 0.62, g, false); // 廂頂
      var sideMat = new THREE.MeshBasicMaterial({ map: truckSideTex() });
      [-1, 1].forEach(function (sd) {
        var side = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.95), sideMat);
        side.position.set(sd * 1.285, 2.05, 0.62); side.rotation.y = sd * Math.PI / 2; side.scale.x = sd > 0 ? -1 : 1; g.add(side); // 東側面文字不鏡像
      });
      box(2.3, 2.3, 0.1, sm(0x4a3a30, 0.95), 0, 1.95, 2.78, g, false); // 廂內暗面
      // 後門（左右對開，卸貨時打開）
      var doors = [-1, 1].map(function (sd) {
        var pivot = new THREE.Group(); pivot.position.set(sd * 1.24, 1.95, 2.82); g.add(pivot);
        box(1.22, 2.45, 0.09, white, -sd * 0.61, 0, 0.02, pivot);
        box(1.0, 0.5, 0.04, glass, -sd * 0.61, 0.72, 0.08, pivot, false); // 後門窗
        box(0.08, 0.5, 0.06, chrome, -sd * 0.14, -0.25, 0.09, pivot, false); // 把手
        return pivot;
      });
      // 斜坡（卸貨時放下）
      var rampPivot = new THREE.Group(); rampPivot.position.set(0, 0.78, 2.82); g.add(rampPivot);
      var ramp = box(1.9, 0.09, 2.1, new THREE.MeshStandardMaterial({ color: 0xb8c2cc, emissive: 0x3a424c, emissiveIntensity: 0.35, roughness: 0.5 }), 0, 0, 1.05, rampPivot);
      ramp.castShadow = false;
      for (var ri = 0; ri < 5; ri++) box(1.9, 0.04, 0.12, sm(0x6b7280, 0.6), 0, 0.06, 0.3 + ri * 0.42, rampPivot, false);
      // 駕駛艙
      box(2.35, 1.55, 1.75, teal, 0, 1.28, -2.42, g);
      box(2.4, 0.5, 1.8, teal, 0, 0.55, -2.42, g);
      var shield = box(2.05, 0.95, 0.08, glass, 0, 1.72, -3.28, g, false); shield.rotation.x = 0.1;
      [-1, 1].forEach(function (sd) {
        box(0.06, 0.72, 1.15, glass, sd * 1.19, 1.68, -2.5, g, false); // 側窗
        var mirror = box(0.08, 0.42, 0.24, dark, sd * 1.38, 1.78, -3.12, g, false);
        box(0.34, 0.06, 0.06, dark, sd * 1.28, 1.98, -3.12, g, false);
      });
      box(2.0, 0.42, 0.1, dark, 0, 0.78, -3.32, g, false); // 水箱罩
      var headMat = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffd98a, emissiveIntensity: 0.7, roughness: 0.35 });
      [-0.82, 0.82].forEach(function (dx) { box(0.42, 0.26, 0.08, headMat, dx, 0.82, -3.34, g, false); });
      box(2.45, 0.32, 0.22, chrome, 0, 0.34, -3.34, g, false); // 前保桿
      box(0.72, 0.3, 0.04, sm(0xf7f3ea, 0.6), 0, 0.36, -3.47, g, false); // 車牌
      var hazardMat = new THREE.MeshStandardMaterial({ color: 0xff9f1a, emissive: 0xff9f1a, emissiveIntensity: 0.2, roughness: 0.4 });
      [-1.05, 1.05].forEach(function (dx) { box(0.24, 0.18, 0.07, hazardMat, dx, 0.95, 2.86, g, false); }); // 後警示燈
      box(2.4, 0.3, 6.9, dark, 0, 0.42, -0.25, g, false); // 底盤
      var wheels = [];
      [[-1.18, -2.55], [1.18, -2.55], [-1.18, 1.75], [1.18, 1.75]].forEach(function (wp) {
        var wheel = cyl(0.52, 0.52, 0.34, dark, wp[0], 0.52, wp[1], g, 22);
        wheel.rotation.z = Math.PI / 2;
        var hub = cyl(0.24, 0.24, 0.37, chrome, wp[0], 0.52, wp[1], g, 16);
        hub.rotation.z = Math.PI / 2; hub.castShadow = false;
        wheels.push(wheel, hub);
      });
      g.visible = false;
      deliveryGroup.add(g);
      truck = g;
      truckParts = { doors: doors, rampPivot: rampPivot, wheels: wheels, hazardMat: hazardMat, headMat: headMat };
      // 卸貨紙箱（堆在東側人行道卸貨區內，數量依訂貨量）
      deliveryBoxes = [];
      var boxSpots = [[3.7, 2.95, 0], [4.45, 3.25, 0.4], [3.55, 3.7, -0.3], [4.3, 2.45, 0.2], [3.85, 3.05, 0.15], [4.5, 3.35, -0.2]];
      boxSpots.forEach(function (sp, i) {
        var bg = new THREE.Group();
        var sz = 0.78 - (i % 3) * 0.09;
        box(sz, sz * 0.78, sz, sm(i % 2 ? 0xbd8552 : 0xc98d5a, 0.92), 0, sz * 0.39, 0, bg);
        box(sz + 0.02, 0.07, sz + 0.02, sm(0xe8c39a, 0.9), 0, sz * 0.78, 0, bg, false);
        box(0.13, sz * 0.8, sz + 0.02, sm(0xf7f3ea, 0.85), 0, sz * 0.4, 0, bg, false);
        bg.userData.spot = sp;
        bg.visible = false;
        deliveryGroup.add(bg);
        deliveryBoxes.push(bg);
      });
    }
    buildTruck();
    function deliveryStep(dt, t) {
      var d = state.delivery;
      if (!truck) return;
      if (!d) { truck.visible = false; deliveryBoxes.forEach(function (b) { b.visible = false; }); return; }
      var parkX = roomW / 2 + 5.65, parkZ = 1.2, now = Date.now();
      truck.visible = true;
      var doorOpen = 0, boxesOn = 0;
      if (d.leaving) {
        var lf = Math.min(1, (now - d.leaveAt) / 3000);
        var le = lf * lf * (3 - 2 * lf);
        truck.position.set(parkX, -0.58, parkZ - le * 26); // 向北開走
        truckParts.wheels.forEach(function (w) { w.rotation.x -= dt * 9; });
      } else {
        var elapsed = now - (d.startAt || now);
        var driveF = reduceMotion ? 1 : Math.min(1, Math.max(0, elapsed / 3400));
        var de = 1 - Math.pow(1 - driveF, 3); // 減速停靠
        truck.position.set(parkX, -0.58 + (driveF < 1 && !reduceMotion ? Math.abs(Math.sin(t * 14)) * 0.025 : 0),
          parkZ + (1 - de) * 25);
        if (driveF < 1) truckParts.wheels.forEach(function (w) { w.rotation.x -= dt * 10 * (1 - driveF + 0.25); });
        doorOpen = reduceMotion ? 1 : Math.min(1, Math.max(0, (elapsed - 3400) / 700));
        boxesOn = doorOpen > 0.55 ? (d.boxes || 0) : 0;
      }
      truckParts.doors[0].rotation.y = -doorOpen * 2.25;
      truckParts.doors[1].rotation.y = doorOpen * 2.25;
      truckParts.rampPivot.rotation.x = doorOpen * 0.42; // 斜坡放下到路面
      truckParts.hazardMat.emissiveIntensity = (!d.leaving && doorOpen > 0 && (t % 1) < 0.55) ? 1.9 : 0.18;
      truckParts.headMat.emissiveIntensity = 0.35 + lampFactor * 1.5;
      deliveryBoxes.forEach(function (b, i) {
        b.visible = i < boxesOn;
        if (b.visible) {
          var sp = b.userData.spot;
          var stackY = i >= 4 ? 0.62 : 0; // 後兩箱疊在上面
          b.position.set(roomW / 2 + sp[0], -0.58 + stackY, sp[1]);
          b.rotation.y = sp[2];
        }
      });
    }

    /* ═══════════ 駐店寵物隨意走動 ═══════════
       自己挑店內空地走過去、停留趴下休息一會、再去下一個點；
       避開家具（地毯可踩過），面向移動方向左右翻面。 */
    var WANDER_CLEAR = { rug: 0, plant: 0.85, xmastree: 0.85, aquarium: 1.35, gacha: 0.9, claw: 1.0, fireplace: 1.3, wishing: 1.5 };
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
        u0.groundY = c.groundY || 0;
        if (c.flip) u0.flip = c.flip;
        if (u0.carry) { u0.carry.visible = !!c.carry; u0.carry.position.x = 0.55 * (u0.flip || 1); }
        if (!u0.wander) u0.target.set(w.x, u0.groundY, w.z); // 走動中的寵物自己決定目的地，不被 home 拉回去
        else if (!u0.wInit) { u0.wInit = true; u0.target.set(w.x, 0, w.z); }
        u0.speed = c.speed || (c.leave ? 3.6 : 2.3);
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
        var furnStyle = (['plant','xmastree','aquarium','gacha','claw','fireplace','wishing'].indexOf(i.type) >= 0) ? 'classic' : (i.style || 'classic'); // 盆栽換款式、固定造型裝飾不換風格
        var furnVariant = i.type === 'plant' ? (i.variant || 'classic') : '';
        if (!g || g.userData.furnType !== i.type || g.userData.furnStyle !== furnStyle || g.userData.furnVariant !== furnVariant) {
          if (g) furnGroup.remove(g);
          var builder = FURN_BUILDERS[i.type];
          if (!builder) return;
          g = applyFurnStyle(builder(furnVariant), i.type, furnStyle); // 每件家具自己的風格造型（盆栽傳款式）
          g.userData.furnId = i.id;
          g.userData.furnType = i.type;
          g.userData.furnStyle = furnStyle;
          g.userData.furnVariant = furnVariant;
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
      var loc = state.locateId ? furnById[state.locateId] : null;
      locateRing.visible = !!loc;
      locateArrow.visible = !!loc;
      if (loc) {
        locateRing.position.x = loc.position.x;
        locateRing.position.z = loc.position.z;
        var lr = (FURN_RADIUS[loc.userData.furnType] || 1.2) * loc.scale.x;
        locateRing.scale.setScalar(lr);
        locateBaseY = ((FURN_DIM[loc.userData.furnType] || [0, 2])[1] || 2) * loc.scale.y + 0.55;
        locateArrow.position.set(loc.position.x, locateBaseY, loc.position.z);
      }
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
      // 店內檯燈已移除；只留隱形角落點光源，夜間照明不變
      var cornerLight = new THREE.PointLight(0xffbe78, 0, 7, 1.6);
      cornerLight.position.set(roomW / 2 - 0.8, 1.55, roomD / 2 - 1.15);
      scene.add(cornerLight);
      lampLights.push(cornerLight);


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
        // 背景固定深色，不隨天空色變成藍牆；日夜只影響光影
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
      streetStep(dt, t);
      deliveryStep(dt, t);
      if (selRing.visible) selRing.material.opacity = 0.65 + Math.sin(t * 5) * 0.3;
      if (locateRing.visible) {
        var pulse = reduceMotion ? 0 : Math.sin(t * 6);
        locateRing.material.opacity = 0.78 + pulse * 0.22;
        locateArrow.position.y = locateBaseY + (reduceMotion ? 0 : Math.abs(Math.sin(t * 4)) * 0.38);
        locateArrow.material.opacity = 0.82 + pulse * 0.18;
      }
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
          g.position.y = (u.groundY || 0) + Math.abs(Math.sin(t * 9 + u.phase)) * 0.09;
        } else {
          if (dist > 0.04) { g.position.x = u.target.x; g.position.z = u.target.z; }
          g.position.y = (u.groundY || 0) + (reduceMotion ? 0 : Math.sin(t * 2 + u.phase) * 0.02);
        }
        // billboard 只轉貓圖本身（繞自己的中心），不要轉整個 group：
        // 轉 group 會把貓中心往後倒進收銀台後面被擋住（店員看不見的主因）
        u.plane.quaternion.copy(camera.quaternion);
        u.plane.scale.x = u.flip || 1;
        u.bub.quaternion.copy(camera.quaternion);
        u.name.quaternion.copy(camera.quaternion);
        if (moving && !reduceMotion) u.plane.rotateZ(Math.sin(t * 9 + u.phase) * 0.05);
      });
      if (opts.onCameraMove) {
        // 相機位置/目標/視角/畫面比例任一改變都要重定位貨架標籤（縮放、平移、旋轉、視窗尺寸變化）
        var cp = camera.position, ct = camTarget;
        var sig = [cp.x, cp.y, cp.z, ct.x, ct.y, ct.z, camera.fov, camera.aspect,
          container.clientWidth, container.clientHeight].map(function (v) { return (+v).toFixed(3); }).join(',');
        if (frame._cp !== sig) {
          frame._cp = sig;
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
    // 地板／牆壁換風格：換紋理（不重建房間），窗框與地板底座配色跟著換
    function applyRoomStyle(floorStyle, wallStyle) {
      var fs = ROOM_STYLES.indexOf(floorStyle) >= 0 ? floorStyle : 'classic';
      var ws = ROOM_STYLES.indexOf(wallStyle) >= 0 ? wallStyle : 'classic';
      if (fs !== curFloorStyle) {
        curFloorStyle = fs;
        floorTex = floorTexture(fs);
        var fr = floorRepeat(fs); floorTex.repeat.set(fr[0], fr[1]);
        floorMat.map = floorTex; floorMat.needsUpdate = true;
        floorBaseMat.color.setHex({ classic: 0x9a6274, japanese: 0x49603a, nordic: 0xb59a78, retro: 0x2a9d8f, tech: 0x171d28, industrial: 0x4a463f, xmas: 0x5c2e1e }[fs]);
      }
      if (ws !== curWallStyle) {
        curWallStyle = ws;
        if (northWall.material.userData.own) { northWall.material.map.dispose(); northWall.material.dispose(); }
        northWall.material = wallMaterial(roomW, 0, WALL_H, -roomW / 2);
        frameMat.color.setHex({ classic: 0x6b4f35, japanese: 0x6e3b22, nordic: 0xc8ab84, retro: 0x2a9d8f, tech: 0x22d3ee, industrial: 0x2f2f2f, xmas: 0x2e6b43 }[ws]);
        brandBand.material.color.setHex(ws === 'xmas' ? 0xa93226 : PINK); // 經典聖誕品牌帶改聖誕紅
        buildWestWall();
        buildXmasWallDecor();
      }
    }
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
      var fr2 = floorRepeat(curFloorStyle); floorTex.repeat.set(fr2[0], fr2[1]); // 紋理格子尺寸不變，面積越大重複越多
      floorBase.geometry.dispose();
      floorBase.geometry = new THREE.BoxGeometry(roomW + 0.4, 0.5, roomD + 0.4);
      northWall.geometry.dispose();
      northWall.geometry = new THREE.BoxGeometry(roomW, WALL_H, WALL_T);
      northWall.position.z = -roomD / 2;
      if (northWall.material.userData.own) { northWall.material.map.dispose(); northWall.material.dispose(); }
      northWall.material = wallMaterial(roomW, 0, WALL_H, -roomW / 2); // 牆變長，紋理 repeat 跟著換算不拉伸
      brandBand.geometry.dispose();
      brandBand.geometry = new THREE.BoxGeometry(roomW, 0.78, 0.06);
      northGroup.position.z = -roomD / 2;
      entranceGroup.position.z = roomD / 2;
      buildWestWall();
      buildXmasWallDecor(); // 擴店後花環燈串依新牆長重排
      buildStreet(); // 擴店後街景依新店面尺寸重建
      sunPatch.geometry.dispose();
      sunPatch.geometry = new THREE.PlaneGeometry(10.5 * roomW / 15, 7.6 * roomD / 11);
      ceilLights.forEach(function (pl) {
        pl.position.x = pl.userData.base[0] * roomW / 15;
        pl.position.z = pl.userData.base[1] * roomD / 11;
      });
      cornerLight.position.set(roomW / 2 - 0.8, 1.55, roomD / 2 - 1.15);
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
        applyRoomStyle(s.floorStyle, s.wallStyle);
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
