var ShootEffects = {
  scene: null,
  layer: null,
  particles: [],
  pool: [],
  ships: [],

  PIXEL_SIZE: 2,

  PLAYER_MUZZLE: { x: 0.5, y: 0.05 },
  ENEMY_MUZZLES:  [{ x: 0.5, y: 0.97 }],
  ENEMY_CHARGE_TIME: 20,

  init(scene) {
    this.scene = scene;
    this.layer = new PIXI.Container();
    scene.addChild(this.layer);
  },

  trigger() {
    this.scene.addChild(this.layer);

    const s = this._state(hero);
    s.kick = 5;
    s.kickTime = 0;

    this._playerBlast(this._muzzle(hero, this.PLAYER_MUZZLE));
  },

  triggerEnemy(enemy, onFire) {
    const s = this._state(enemy);
    if (s.charge > 0) return false; 

    this.scene.addChild(this.layer);
    s.charge = this.ENEMY_CHARGE_TIME;
    s.spawn = 0;
    s.onFire = onFire;
    s.orbs = this.ENEMY_MUZZLES.map(m => {
      const p = this._muzzle(enemy, m);
      return {
        muzzle: m,
        glow: this._sprite(p.x, p.y, 0xd8261c, true),
        core: this._sprite(p.x, p.y, 0xffd9b0, true)
      };
    });
    return true;
  },

  update(delta) {
    delta = delta || 1;
    this._updateShips(delta);
    this._updateParticles(delta);
  },

  cancel(ship) {
    for (let i = this.ships.length - 1; i >= 0; i--) {
      if (this.ships[i].ship === ship) this._drop(i);
    }
  },

  reset() {
    while (this.ships.length) this._drop(this.ships.length - 1);
    this.particles.forEach(p => this._free(p.sprite));
    this.particles = [];
  },

  _playerBlast(o) {
    const P = this.PIXEL_SIZE;

    this._add(o.x, o.y, 0x1f7dff, { w: P * 8, h: P * 6, life: 8, endW: P * 2, endH: P });
    this._add(o.x, o.y, 0x7ae8ff, { w: P * 5, h: P * 5, life: 6, endW: P, endH: P });
    this._add(o.x, o.y, 0xffffff, { w: P * 3, h: P * 4, life: 4, endW: P, endH: P });
    this._add(o.x, o.y - P * 4, 0xbff6ff, { w: P * 2, h: P * 10, life: 7, vy: -3, endW: 1 });

    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 5; i++) {
        this._add(o.x + side * P, o.y, i % 2 ? 0x7ae8ff : 0x1f7dff, {
          w: P * 2, h: P, life: this._rand(10, 17),
          vx: side * this._rand(2, 6), vy: this._rand(-1, 1.5), drag: 0.85
        });
      }
    }

    // forward sparks
    for (let i = 0; i < 7; i++) {
      this._add(o.x + this._rand(-P, P), o.y, 0xffffff, {
        w: P, h: P * 3, life: this._rand(8, 14),
        vx: this._rand(-1.2, 1.2), vy: this._rand(-10, -5), drag: 0.9, endH: P
      });
    }
  },

  _enemyBlast(o) {
    const P = this.PIXEL_SIZE;

    // flash, cross flare
    this._add(o.x, o.y, 0xd8261c, { w: P * 9, h: P * 9, life: 10, endW: P * 2, endH: P * 2 });
    this._add(o.x, o.y, 0xff7a3d, { w: P * 6, h: P * 6, life: 7, endW: P, endH: P });
    this._add(o.x, o.y, 0xffe8c8, { w: P * 4, h: P * 4, life: 4, endW: P, endH: P });
    this._add(o.x, o.y, 0xff5038, { w: P * 20, h: P, life: 8, endW: P * 2 });
    this._add(o.x, o.y, 0xff5038, { w: P, h: P * 12, life: 6, endH: P * 2 });


    // sparks
    for (let i = 0; i < 12; i++) {
      const a = Math.PI / 2 + this._rand(-0.7, 0.7);
      const speed = this._rand(1, 7);
      const size = Math.random() > 0.6 ? P * 2 : P;
      this._add(o.x, o.y, Math.random() > 0.6 ? 0xffb060 : 0xe0342c, {
        w: size, h: size, life: this._rand(14, 28), drag: 0.9, endW: 1, endH: 1,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed
      });
    }

  },

  _updateShips(delta) {
    const P = this.PIXEL_SIZE;

    for (let i = this.ships.length - 1; i >= 0; i--) {
      const s = this.ships[i];
      const ship = s.ship;
      if (!ship.parent) { this._drop(i); continue; }

      let shakeX = 0;
      let offsetY = 0;

      if (s.charge > 0) {
        s.charge -= delta;
        const t = Math.min(1, 1 - s.charge / this.ENEMY_CHARGE_TIME);
        shakeX = this._rand(-1, 1) * t * 3;
        offsetY = -t * 3;

        s.spawn += delta;
        const emit = s.spawn >= 2;
        if (emit) s.spawn = 0;

        s.orbs.forEach(orb => {
          const o = this._muzzle(ship, orb.muzzle);
          const flicker = Math.floor(s.charge / 2) % 2 ? 1 : 0.75;
          const size = P * (1 + t * 4) * flicker;
          this._place(orb.glow, o.x, o.y, size * 1.8, size * 1.8);
          this._place(orb.core, o.x, o.y, size * 0.8, size * 0.8);
          orb.glow.alpha = 0.7;

          if (emit) {
            const a = this._rand(0, Math.PI * 2);
            const r = this._rand(28, 46);
            const life = 9;
            this._add(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, 0xff5038, {
              w: P, h: P, life: life,
              vx: -Math.cos(a) * r / life, vy: -Math.sin(a) * r / life
            });
          }
        });

        if (s.charge <= 0) {
          s.orbs.forEach(orb => {
            const o = this._muzzle(ship, orb.muzzle);
            this._free(orb.glow);
            this._free(orb.core);
            this._enemyBlast(o);
            if (s.onFire) s.onFire(o.x, o.y);
          });
          if (this.ships[i] !== s) continue;
          s.orbs = [];
          s.kick = -10;
          s.kickTime = 0;
        }
      } else if (s.kick) {
        s.kickTime += delta;
        offsetY = s.kick * Math.exp(-s.kickTime / 5) * Math.cos(s.kickTime / 3);
        if (s.kickTime > 22) s.kick = 0;
      }

      ship.pivot.x = s.pivotX - shakeX / (ship.scale.x || 1);
      ship.pivot.y = s.pivotY - offsetY / (ship.scale.y || 1);

      if (s.charge <= 0 && !s.kick) this._drop(i);
    }
  },

  _updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this._free(p.sprite);
        this.particles.splice(i, 1);
        continue;
      }

      const drag = Math.pow(p.drag, delta);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * delta;
      p.y += p.vy * delta;

      const k = p.life / p.maxLife;
      this._place(p.sprite, p.x, p.y,
        p.endW + (p.w - p.endW) * k,
        p.endH + (p.h - p.endH) * k);
      p.sprite.alpha = Math.min(1, k * 1.8); 
    }
  },

  _add(x, y, color, o) {
    const sprite = this._sprite(x, y, color, !o.normal);
    this._place(sprite, x, y, o.w, o.h);
    this.particles.push({
      sprite: sprite, x: x, y: y,
      vx: o.vx || 0, vy: o.vy || 0, drag: o.drag || 1,
      w: o.w, h: o.h,
      endW: o.endW === undefined ? o.w : o.endW,
      endH: o.endH === undefined ? o.h : o.endH,
      life: o.life, maxLife: o.life
    });
  },

  _sprite(x, y, color, glow) {
    const s = this.pool.pop() || new PIXI.Sprite(PIXI.Texture.WHITE);
    s.anchor.set(0.5);
    s.tint = color;
    s.alpha = 1;
    s.blendMode = glow ? PIXI.BLEND_MODES.ADD : PIXI.BLEND_MODES.NORMAL;
    s.position.set(x, y);
    this.layer.addChild(s);
    return s;
  },

  _place(sprite, x, y, w, h) {
    const g = this.PIXEL_SIZE / 2;
    sprite.position.set(Math.round(x / g) * g, Math.round(y / g) * g);
    sprite.width = Math.max(1, Math.round(w / g) * g);
    sprite.height = Math.max(1, Math.round(h / g) * g);
  },

  _free(sprite) {
    this.layer.removeChild(sprite);
    this.pool.push(sprite);
  },

  _state(ship) {
    let s = this.ships.find(e => e.ship === ship);
    if (!s) {
      s = {
        ship: ship, pivotX: ship.pivot.x, pivotY: ship.pivot.y,
        charge: 0, kick: 0, kickTime: 0, orbs: []
      };
      this.ships.push(s);
    }
    return s;
  },

  _drop(i) {
    const s = this.ships[i];
    s.orbs.forEach(orb => { this._free(orb.glow); this._free(orb.core); });
    if (s.ship.pivot && s.ship.transform) s.ship.pivot.set(s.pivotX, s.pivotY);
    this.ships.splice(i, 1);
  },

  _muzzle(ship, m) {
    const b = ship.getBounds();
    return this.layer.toLocal(new PIXI.Point(b.x + b.width * m.x, b.y + b.height * m.y));
  },

  _rand(a, b) {
    return a + Math.random() * (b - a);
  }
};