
var ShootEffects = {
  scene: null,
  effects: [],
  flash: null,
  flashTimer: 0,
  recoilTimer: 0,

  init(scene) {
    this.scene = scene;
    this.flash = new PIXI.Graphics();
    this.flash.visible = false;
    scene.addChild(this.flash);
  },

  trigger() {
    if (!hero || !this.scene) return;

    const x = hero.x + hero.width / 2;
    const y = hero.y;

    this.flashTimer = 5;
    this.recoilTimer = 5;

    this.flash.clear();
    this.flash.beginFill(0xffffff);
    this.flash.drawCircle(0, 0, 5);
    this.flash.endFill();
    this.flash.beginFill(0x66ccff);
    this.flash.drawCircle(0, 0, 9);
    this.flash.endFill();

    this.flash.x = x;
    this.flash.y = y;
    this.flash.visible = true;

    const ring = new PIXI.Graphics();
    ring.lineStyle(2, 0x66ccff, 1);
    ring.drawCircle(0, 0, 4);
    ring.x = x;
    ring.y = y;
    this.scene.addChild(ring);

    this.effects.push({
      sprite: ring,
      type: "ring",
      life: 10,
      maxLife: 10
    });

    for (let i = 0; i < 12; i++) {
      const spark = new PIXI.Graphics();
      const length = 3 + Math.random() * 5;

      spark.lineStyle(
        2,
        Math.random() > 0.35 ? 0x66ccff : 0xffffff,
        1
      );
      spark.moveTo(0, 0);
      spark.lineTo(0, -length);

      spark.x = x + (Math.random() - 0.5) * 5;
      spark.y = y;

      this.scene.addChild(spark);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const speed = 2 + Math.random() * 4;

      this.effects.push({
        sprite: spark,
        type: "spark",
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 7 + Math.random() * 8,
        maxLife: 15,
        rotation: (Math.random() - 0.5) * 0.3
      });
    }
  },

  update(delta) {
    if (this.flashTimer > 0) {
      this.flashTimer -= delta;
      this.flash.alpha = Math.max(0, this.flashTimer / 5);
    } else if (this.flash) {
      this.flash.visible = false;
    }

    if (this.recoilTimer > 0) {
      this.recoilTimer = Math.max(0, this.recoilTimer - delta);
    }

    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const sprite = effect.sprite;

      effect.life -= delta;

      if (effect.type === "ring") {
        const progress = 1 - effect.life / effect.maxLife;
        sprite.scale.set(1 + progress * 2.5);
        sprite.alpha = effect.life / effect.maxLife;
      }

      if (effect.type === "spark") {
        sprite.x += effect.vx * delta;
        sprite.y += effect.vy * delta;
        effect.vy += 0.25 * delta;
        sprite.rotation += effect.rotation * delta;
        sprite.alpha = Math.max(0, effect.life / effect.maxLife);
      }

      if (effect.life <= 0) {
        this.scene.removeChild(sprite);
        sprite.destroy();
        this.effects.splice(i, 1);
      }
    }
  },

  reset() {
    this.flashTimer = 0;
    this.recoilTimer = 0;

    if (this.flash) {
      this.flash.visible = false;
      this.flash.alpha = 1;
    }

    if (hero) {
      hero.y = hero.originalY;
    }

    this.effects.forEach(effect => {
      this.scene.removeChild(effect.sprite);
      effect.sprite.destroy();
    });

    this.effects = [];
  }
};
