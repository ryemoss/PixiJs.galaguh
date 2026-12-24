var Explosions = (function () {
  var layer, shakeTarget, baseX, baseY;
  var parts = [], shake = 0, last = null;
  var SPARKS = [0xffffff, 0xfff3a0, 0xffb02e, 0xff5a1f, 0x49c6ff];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function circle(color, radius) {
    var g = new PIXI.Graphics();
    g.beginFill(color); g.drawCircle(0, 0, radius); g.endFill();
    return g;
  }

  function box(color, w, h) {
    var g = new PIXI.Graphics();
    g.beginFill(color); g.drawRect(-w / 2, -h / 2, w, h); g.endFill();
    return g;
  }

  function add(g, x, y, o) {
    g.x = x; g.y = y;
    g.blendMode = PIXI.BLEND_MODES.ADD;
    g.scale.set(o.from);
    layer.addChild(g);
    parts.push({ g: g, age: 0, life: o.life, from: o.from, to: o.to,
                 vx: o.vx || 0, vy: o.vy || 0, drag: o.drag || 1,
                 alpha: o.alpha || 1, streak: o.streak });
  }

  function burst(x, y, count, minSpeed, maxSpeed, make, o) {
    for (var i = 0; i < count; i++) {
      var a = rand(0, Math.PI * 2), s = rand(minSpeed, maxSpeed);
      add(make(SPARKS[Math.floor(Math.random() * SPARKS.length)]), x, y, {
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rand(o.minLife, o.maxLife), from: 1, to: 0.3,
        drag: o.drag, streak: o.streak
      });
    }
  }

  return {
    busy: function () { return parts.length > 0 || shake > 0; },
    
    init: function (parent, target) {
      layer = new PIXI.Container();
      parent.addChild(layer);
      shakeTarget = target || parent;
      baseX = shakeTarget.x; baseY = shakeTarget.y;
    },

    spawn: function (x, y) {
      add(circle(0xffffff, 24), x, y, { life: 8, from: 0.4, to: 1.5 });

      for (var i = 0; i < 5; i++) {
        add(circle(i % 2 ? 0xff5a1f : 0xffb02e, rand(9, 15)),
            x + rand(-10, 10), y + rand(-10, 10),
            { life: rand(16, 24), from: 0.5, to: 1.6, alpha: 0.7 });
      }

      var ring = new PIXI.Graphics();
      ring.lineStyle(3, 0xfff4bd); ring.drawCircle(0, 0, 40);
      add(ring, x, y, { life: 20, from: 0.15, to: 1.4 });

      burst(x, y, 28, 2, 9, function (c) { return box(c, 6, 3); },
            { minLife: 20, maxLife: 40, drag: 0.92, streak: true });
      burst(x, y, 10, 0.5, 3, function (c) { return box(c, 3, 3); },
            { minLife: 35, maxLife: 60, drag: 0.97 });

      shake = 6;
    },

    hit: function (sprite) {
      var b = sprite.getBounds();
      var p = layer.toLocal(new PIXI.Point(b.x + b.width / 2, b.y + b.height / 2));
      this.spawn(p.x, p.y);
    },

    update: function () {
      var now = performance.now();
      var dt = last === null ? 1 : Math.min((now - last) / (1000 / 60), 3);
      last = now;

      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.age += dt;
        var t = p.age / p.life;
        if (t >= 1) {
          layer.removeChild(p.g);
          p.g.destroy();
          parts.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, dt);
        p.vy *= Math.pow(p.drag, dt);
        p.g.x += p.vx * dt;
        p.g.y += p.vy * dt;

        var size = p.from + (p.to - p.from) * (1 - Math.pow(1 - t, 3));
        if (p.streak) {
          p.g.rotation = Math.atan2(p.vy, p.vx);
          p.g.scale.set(size * (1 + Math.sqrt(p.vx * p.vx + p.vy * p.vy) * 0.3), size);
        } else {
          p.g.scale.set(size);
        }
        p.g.alpha = p.alpha * (1 - t * t);
      }

      if (shake > 0) {
        shake *= Math.pow(0.85, dt);
        if (shake < 0.3) shake = 0;
        shakeTarget.x = baseX + rand(-shake, shake);
        shakeTarget.y = baseY + rand(-shake, shake);
      }
    }
  };
})();