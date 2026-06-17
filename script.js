(function () {
  "use strict";

  var flowersLayer = document.getElementById("flowersLayer");
  var garden = document.getElementById("garden");
  var fireflies = document.querySelector(".fireflies");
  var grassLayer = document.querySelector(".grass-layer");
  var subtitle = document.getElementById("subtitle");
  var bloomBtn = document.getElementById("bloomBtn");
  var clearBtn = document.getElementById("clearBtn");

  /* ---------------------------------------------------
     Color palettes for blooms (weighted random pick)
  --------------------------------------------------- */
  var PALETTES = [
    { a: "#eafffb", b: "#22d3ee", glow: "rgba(103,232,249,.55)", w: 5 }, // teal — most common
    { a: "#f5f3ff", b: "#a78bfa", glow: "rgba(196,181,253,.55)", w: 3 }, // violet
    { a: "#fff1f2", b: "#fb7185", glow: "rgba(253,164,175,.55)", w: 2 }, // rose
    { a: "#fffbeb", b: "#fbbf24", glow: "rgba(253,230,138,.55)", w: 2 }  // gold
  ];

  function pickPalette() {
    var total = 0, i;
    for (i = 0; i < PALETTES.length; i++) total += PALETTES[i].w;
    var r = Math.random() * total;
    for (i = 0; i < PALETTES.length; i++) {
      if (r < PALETTES[i].w) return PALETTES[i];
      r -= PALETTES[i].w;
    }
    return PALETTES[0];
  }

  /* ---------------------------------------------------
     Flower bookkeeping
  --------------------------------------------------- */
  var flowers = [];
  var MAX_FLOWERS = 55;

  function buildFlowerHTML(palette, scale, tilt) {
    var leafA = -34 + (Math.random() * 10 - 5);
    var leafB = 36 + (Math.random() * 10 - 5);
    var leafBottomA = (48 + Math.random() * 10).toFixed(1);
    var leafBottomB = (74 + Math.random() * 10).toFixed(1);
    var angles = [0, 72, 144, 216, 288];

    var petalsHTML = "";
    for (var i = 0; i < angles.length; i++) {
      petalsHTML +=
        '<div class="petal-pivot" style="transform:rotate(' + angles[i] + 'deg)">' +
          '<div class="petal" style="animation-delay:' + (260 + i * 55) + 'ms"></div>' +
        "</div>";
    }

    return (
      '<div class="flower-tilt" style="transform:scale(' + scale + ') rotate(' + tilt + 'deg)">' +
        '<div class="flower-inner" style="--petal-a:' + palette.a + '; --petal-b:' + palette.b + '; --glow:' + palette.glow + '">' +
          '<div class="stem"></div>' +
          '<div class="leaf-pivot" style="bottom:' + leafBottomA + 'px; transform:rotate(' + leafA + 'deg)">' +
            '<div class="leaf" style="animation-delay:110ms"></div>' +
          "</div>" +
          '<div class="leaf-pivot" style="bottom:' + leafBottomB + 'px; transform:rotate(' + leafB + 'deg)">' +
            '<div class="leaf" style="animation-delay:190ms"></div>' +
          "</div>" +
          '<div class="bloom-head">' +
            '<div class="head-glow"></div>' +
            petalsHTML +
            '<div class="pistil" style="animation-delay:560ms, 1060ms"></div>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function createFlower(x, y, opts) {
    opts = opts || {};
    var palette = opts.palette || pickPalette();
    var scale = opts.scale != null ? opts.scale : (0.75 + Math.random() * 0.55);
    var tilt = opts.tilt != null ? opts.tilt : (Math.random() * 16 - 8);

    var wrap = document.createElement("div");
    wrap.className = "flower";
    wrap.style.left = x + "px";
    wrap.style.top = y + "px";
    wrap.innerHTML = buildFlowerHTML(palette, scale.toFixed(2), tilt.toFixed(1));
    flowersLayer.appendChild(wrap);

    flowers.push(wrap);
    if (flowers.length > MAX_FLOWERS) {
      var old = flowers.shift();
      wiltAndRemove(old);
    }
    return wrap;
  }

  function wiltAndRemove(el) {
    var inner = el.querySelector(".flower-inner");
    if (inner) inner.classList.add("wilt");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 560);
  }

  /* ---------------------------------------------------
     Click feedback: sparkle burst + ripple ring
  --------------------------------------------------- */
  function spawnSpark(x, y, color) {
    for (var i = 0; i < 6; i++) {
      var s = document.createElement("div");
      s.className = "spark";
      var angle = Math.random() * Math.PI * 2;
      var dist = 28 + Math.random() * 38;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      s.style.background = color;
      s.style.boxShadow = "0 0 8px " + color;
      document.body.appendChild(s);
      s.addEventListener("animationend", function () {
        this.remove();
      });
    }
  }

  function spawnRipple(x, y, color) {
    var r = document.createElement("div");
    r.className = "ripple";
    r.style.left = x + "px";
    r.style.top = y + "px";
    r.style.borderColor = color;
    document.body.appendChild(r);
    r.addEventListener("animationend", function () {
      this.remove();
    });
  }

  function revealSubtitleHidden() {
    if (subtitle && !subtitle.classList.contains("faded")) {
      subtitle.classList.add("faded");
    }
  }

  /* ---------------------------------------------------
     Interactions
  --------------------------------------------------- */
  garden.addEventListener("click", function (e) {
    var x = e.clientX;
    var y = Math.max(165, e.clientY);
    var palette = pickPalette();
    spawnRipple(x, y, palette.b);
    spawnSpark(x, y, palette.b);
    createFlower(x, y, { palette: palette });
    revealSubtitleHidden();
  });

  bloomBtn.addEventListener("click", function () {
    var count = 18;
    var w = window.innerWidth;
    var h = window.innerHeight;
    for (var i = 0; i < count; i++) {
      (function (idx) {
        var x = (w / (count + 1)) * (idx + 1) + (Math.random() * 40 - 20);
        var y = h - (40 + Math.random() * 130);
        setTimeout(function () {
          createFlower(x, y, {});
        }, idx * 95 + Math.random() * 70);
      })(i);
    }
    revealSubtitleHidden();
  });

  clearBtn.addEventListener("click", function () {
    flowers.forEach(function (el) {
      wiltAndRemove(el);
    });
    flowers = [];
    if (subtitle) subtitle.classList.remove("faded");
  });

  /* ---------------------------------------------------
     Ambient fireflies
  --------------------------------------------------- */
  (function initFireflies() {
    var n = 26;
    var colors = ["#fbbf24", "#67e8f9", "#f9fafb", "#a78bfa"];
    for (var i = 0; i < n; i++) {
      var f = document.createElement("div");
      f.className = "firefly";
      var size = 2 + Math.random() * 3;
      var c = colors[Math.floor(Math.random() * colors.length)];
      f.style.width = size + "px";
      f.style.height = size + "px";
      f.style.left = Math.random() * 100 + "vw";
      f.style.top = Math.random() * 90 + "vh";
      f.style.background = c;
      f.style.boxShadow = "0 0 " + (4 + size) + "px " + c;
      f.style.setProperty("--dx", (Math.random() * 30 - 15) + "px");
      f.style.setProperty("--dy", (Math.random() * 30 - 15) + "px");
      f.style.animationDuration = (6 + Math.random() * 8) + "s, " + (2 + Math.random() * 3) + "s";
      f.style.animationDelay = (Math.random() * 5) + "s, " + (Math.random() * 5) + "s";
      fireflies.appendChild(f);
    }
  })();

  /* ---------------------------------------------------
     Decorative grass blades
  --------------------------------------------------- */
  (function initGrass() {
    var n = 16;
    for (var i = 0; i < n; i++) {
      var blade = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      var height = 60 + Math.random() * 70;
      blade.setAttribute("viewBox", "0 0 18 90");
      blade.setAttribute("width", "18");
      blade.setAttribute("height", String(height));
      blade.classList.add("grass-blade");
      blade.style.left = Math.random() * 100 + "%";
      blade.style.setProperty("--r1", (-4 - Math.random() * 4) + "deg");
      blade.style.setProperty("--r2", (4 + Math.random() * 4) + "deg");
      blade.style.animationDuration = (3 + Math.random() * 3) + "s";
      blade.style.opacity = (0.5 + Math.random() * 0.4).toFixed(2);
      var dark = Math.random() > 0.5 ? "#0f3d2e" : "#0c2e22";
      blade.innerHTML = '<path d="M9 90 C 4 60, 2 30, 9 0 C 16 30, 14 60, 9 90 Z" fill="' + dark + '"/>';
      grassLayer.appendChild(blade);
    }
  })();
})();