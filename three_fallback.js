/**
 * ScamQuest Lightweight Offline Three.js Fallback
 * Provides complete WebGL wireframe 3D rendering for the Hero stage
 * when external CDN (cdnjs.cloudflare.com) is unavailable offline.
 */
(function() {
  if (window.THREE) return; // If loaded from CDN, use official Three.js

  var THREE = {};
  window.THREE = THREE;

  THREE.Color = function(color) {
    this.r = 1; this.g = 0.23; this.b = 0.36;
    if (typeof color === "string") {
      var c = color.trim().replace("#", "");
      if (c.length === 6) {
        this.r = parseInt(c.substr(0, 2), 16) / 255;
        this.g = parseInt(c.substr(2, 2), 16) / 255;
        this.b = parseInt(c.substr(4, 2), 16) / 255;
      }
    } else if (typeof color === "number") {
      this.r = ((color >> 16) & 255) / 255;
      this.g = ((color >> 8) & 255) / 255;
      this.b = (color & 255) / 255;
    }
  };

  function Transform() {
    this.position = { x: 0, y: 0, z: 0, set: function(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    this.rotation = { x: 0, y: 0, z: 0 };
    this.scale = {
      x: 1, y: 1, z: 1,
      setScalar: function(s) { this.x = s; this.y = s; this.z = s; }
    };
    this.children = [];
  }
  Transform.prototype.add = function(child) {
    this.children.push(child);
  };

  THREE.Group = function() {
    Transform.call(this);
  };
  THREE.Group.prototype = Object.create(Transform.prototype);

  THREE.Scene = function() {
    Transform.call(this);
  };
  THREE.Scene.prototype = Object.create(Transform.prototype);

  THREE.PerspectiveCamera = function(fov, aspect, near, far) {
    this.fov = fov || 50;
    this.aspect = aspect || 1;
    this.near = near || 0.1;
    this.far = far || 100;
    this.position = { x: 0, y: 0, z: 5.6 };
    this.updateProjectionMatrix = function() {};
  };

  THREE.MeshBasicMaterial = function(opts) {
    opts = opts || {};
    this.color = opts.color || new THREE.Color(0xff3b5c);
    this.wireframe = opts.wireframe !== undefined ? opts.wireframe : true;
    this.transparent = !!opts.transparent;
    this.opacity = opts.opacity !== undefined ? opts.opacity : 1;
  };

  THREE.PointsMaterial = function(opts) {
    opts = opts || {};
    this.color = opts.color || new THREE.Color(0x38bdf8);
    this.size = opts.size || 0.035;
    this.transparent = !!opts.transparent;
    this.opacity = opts.opacity !== undefined ? opts.opacity : 1;
  };

  THREE.Mesh = function(geometry, material) {
    Transform.call(this);
    this.geometry = geometry;
    this.material = material;
  };
  THREE.Mesh.prototype = Object.create(Transform.prototype);

  THREE.Points = function(geometry, material) {
    Transform.call(this);
    this.geometry = geometry;
    this.material = material;
  };
  THREE.Points.prototype = Object.create(Transform.prototype);

  THREE.BufferAttribute = function(array, itemSize) {
    this.array = array;
    this.itemSize = itemSize;
  };

  THREE.BufferGeometry = function() {
    this.attributes = {};
    this.setAttribute = function(name, attr) {
      this.attributes[name] = attr;
    };
  };

  THREE.BoxGeometry = function(w, h, d) {
    w = (w || 1) * 0.5; h = (h || 1) * 0.5; d = (d || 1) * 0.5;
    this.lines = [
      -w,-h,-d,  w,-h,-d,   w,-h,-d,  w, h,-d,   w, h,-d, -w, h,-d,  -w, h,-d, -w,-h,-d,
      -w,-h, d,  w,-h, d,   w,-h, d,  w, h, d,   w, h, d, -w, h, d,  -w, h, d, -w,-h, d,
      -w,-h,-d, -w,-h, d,   w,-h,-d,  w,-h, d,   w, h,-d,  w, h, d,  -w, h,-d, -w, h, d
    ];
  };

  THREE.OctahedronGeometry = function(radius) {
    radius = radius || 1;
    var v = [
      [radius,0,0], [-radius,0,0], [0,radius,0], [0,-radius,0], [0,0,radius], [0,0,-radius]
    ];
    var edges = [
      [2,0],[2,1],[2,4],[2,5],
      [3,0],[3,1],[3,4],[3,5],
      [4,0],[0,5],[5,1],[1,4]
    ];
    var lines = [];
    for(var i=0; i<edges.length; i++){
      var p1 = v[edges[i][0]], p2 = v[edges[i][1]];
      lines.push(p1[0],p1[1],p1[2], p2[0],p2[1],p2[2]);
    }
    this.lines = lines;
  };

  THREE.IcosahedronGeometry = function(radius) {
    radius = radius || 1;
    var t = (1.0 + Math.sqrt(5.0)) / 2.0;
    var norm = radius / Math.sqrt(1 + t*t);
    var a = norm, b = t * norm;
    var v = [
      [-a, b, 0], [ a, b, 0], [-a,-b, 0], [ a,-b, 0],
      [ 0,-a, b], [ 0, a, b], [ 0,-a,-b], [ 0, a,-b],
      [ b, 0,-a], [ b, 0, a], [-b, 0,-a], [-b, 0, a]
    ];
    var edges = [
      [0,11],[0,5],[0,1],[0,7],[0,10],
      [1,5],[5,11],[11,10],[10,7],[7,1],
      [3,9],[3,4],[3,2],[3,6],[3,8],
      [9,4],[4,2],[2,6],[6,8],[8,9],
      [4,11],[4,5],[4,9],[9,5],[9,1],[9,8],[8,1],[8,7],[8,6],[6,7],[6,10],[6,2],[2,10],[2,11]
    ];
    var lines = [];
    for(var i=0; i<edges.length; i++){
      var p1 = v[edges[i][0]], p2 = v[edges[i][1]];
      lines.push(p1[0],p1[1],p1[2], p2[0],p2[1],p2[2]);
    }
    this.lines = lines;
  };

  THREE.SphereGeometry = function(radius, wSeg, hSeg) {
    radius = radius || 1;
    wSeg = wSeg || 12;
    var lines = [];
    for(var i=0; i<wSeg; i++){
      var th1 = (i / wSeg) * Math.PI * 2;
      var th2 = ((i+1) / wSeg) * Math.PI * 2;
      lines.push(radius * Math.cos(th1), radius * Math.sin(th1), 0);
      lines.push(radius * Math.cos(th2), radius * Math.sin(th2), 0);
      lines.push(radius * Math.cos(th1), 0, radius * Math.sin(th1));
      lines.push(radius * Math.cos(th2), 0, radius * Math.sin(th2));
      lines.push(0, radius * Math.cos(th1), radius * Math.sin(th1));
      lines.push(0, radius * Math.cos(th2), radius * Math.sin(th2));
    }
    this.lines = lines;
  };

  THREE.TorusGeometry = function(radius, tube, radSeg, tubSeg) {
    radius = radius || 2;
    tubSeg = tubSeg || 48;
    var lines = [];
    for(var i=0; i<tubSeg; i++){
      var a1 = (i / tubSeg) * Math.PI * 2;
      var a2 = ((i+1) / tubSeg) * Math.PI * 2;
      lines.push(radius * Math.cos(a1), radius * Math.sin(a1), 0);
      lines.push(radius * Math.cos(a2), radius * Math.sin(a2), 0);
    }
    this.lines = lines;
  };

  THREE.WebGLRenderer = function(opts) {
    opts = opts || {};
    var cv = opts.canvas;
    var gl = null;
    try {
      gl = cv.getContext('webgl') || cv.getContext('experimental-webgl');
    } catch(e){}

    this.domElement = cv;
    this.setPixelRatio = function(){};
    this.setSize = function(w, h, updateStyle) {
      cv.width = w;
      cv.height = h;
      if (gl) gl.viewport(0, 0, w, h);
    };

    var vsSrc = [
      "attribute vec3 position;",
      "uniform mat4 uMatrix;",
      "void main(){",
      "  gl_Position = uMatrix * vec4(position, 1.0);",
      "  gl_PointSize = 2.0;",
      "}"
    ].join("\n");

    var fsSrc = [
      "precision mediump float;",
      "uniform vec3 uColor;",
      "void main(){",
      "  gl_FragColor = vec4(uColor, 1.0);",
      "}"
    ].join("\n");

    var prog = null, posLoc = -1, uMatLoc = null, uColLoc = null, buf = null;

    if (gl) {
      var vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, vsSrc);
      gl.compileShader(vs);

      var fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, fsSrc);
      gl.compileShader(fs);

      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);

      posLoc = gl.getAttribLocation(prog, "position");
      uMatLoc = gl.getUniformLocation(prog, "uMatrix");
      uColLoc = gl.getUniformLocation(prog, "uColor");
      buf = gl.createBuffer();
    }

    function createMatrix4(rx, ry, rz, sx, sy, sz, px, py, pz, aspect) {
      var cx = Math.cos(rx), sx_ = Math.sin(rx);
      var cy = Math.cos(ry), sy_ = Math.sin(ry);
      var cz = Math.cos(rz), cz_ = cz, sz_ = Math.sin(rz);

      // Rot Y * Rot X * Rot Z
      var r00 = cy*cz + sy_*sx_*sz_,  r01 = -cy*sz_ + sy_*sx_*cz_, r02 = sy_*cx;
      var r10 = cx*sz_,               r11 = cx*cz,                 r12 = -sx_;
      var r20 = -sy_*cz + cy*sx_*sz_, r21 = sy_*sz_ + cy*sx_*cz_,  r22 = cy*cx;

      var fov = 1.8;
      var m = new Float32Array(16);
      m[0] = (r00 * sx) / (aspect || 1) * fov;
      m[1] = (r10 * sx) * fov;
      m[2] = 0.0;
      m[3] = (r20 * sx) * 0.15;

      m[4] = (r01 * sy) / (aspect || 1) * fov;
      m[5] = (r11 * sy) * fov;
      m[6] = 0.0;
      m[7] = (r21 * sy) * 0.15;

      m[8] = (r02 * sz) / (aspect || 1) * fov;
      m[9] = (r12 * sz) * fov;
      m[10] = 0.0;
      m[11] = (r22 * sz) * 0.15;

      m[12] = px / (aspect || 1);
      m[13] = py;
      m[14] = 0.0;
      m[15] = 1.0;
      return m;
    }

    this.render = function(scene, camera) {
      if (!gl || !prog) return;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(prog);
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);

      var aspect = cv.width / (cv.height || 1);

      function drawNode(node, rx, ry, rz) {
        var nrx = rx + (node.rotation ? node.rotation.x : 0);
        var nry = ry + (node.rotation ? node.rotation.y : 0);
        var nrz = rz + (node.rotation ? node.rotation.z : 0);

        var nsx = node.scale ? node.scale.x : 1;
        var nsy = node.scale ? node.scale.y : 1;
        var nsz = node.scale ? node.scale.z : 1;

        var npx = node.position ? node.position.x : 0;
        var npy = node.position ? node.position.y : 0;
        var npz = node.position ? node.position.z : 0;

        if (node.geometry) {
          var col = (node.material && node.material.color) ? node.material.color : { r: 1, g: 0.23, b: 0.36 };
          gl.uniform3f(uColLoc, col.r, col.g, col.b);

          var mat = createMatrix4(nrx, nry, nrz, nsx, nsy, nsz, npx, npy, npz, aspect);
          gl.uniformMatrix4fv(uMatLoc, false, mat);

          if (node.geometry.lines) {
            var data = new Float32Array(node.geometry.lines);
            gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
            gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.LINES, 0, data.length / 3);
          } else if (node.geometry.attributes && node.geometry.attributes.position) {
            var ptsData = node.geometry.attributes.position.array;
            gl.bufferData(gl.ARRAY_BUFFER, ptsData, gl.DYNAMIC_DRAW);
            gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.POINTS, 0, ptsData.length / 3);
          }
        }

        if (node.children) {
          for (var i = 0; i < node.children.length; i++) {
            drawNode(node.children[i], nrx, nry, nrz);
          }
        }
      }

      drawNode(scene, 0, 0, 0);
    };
  };
})();
