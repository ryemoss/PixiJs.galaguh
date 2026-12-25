
var PlayerMovement = {
  hero: null,
  leftPressed: false,
  rightPressed: false,
  speed: 3.6,
  friction: 0.9,

  init(hero) {
    this.hero = hero;

    window.addEventListener("keydown", (event) => {
      if (event.code === "KeyA") {
        this.leftPressed = true;
        event.preventDefault();
      }

      if (event.code === "KeyD") {
        this.rightPressed = true;
        event.preventDefault();
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "KeyA") {
        this.leftPressed = false;
        event.preventDefault();
      }

      if (event.code === "KeyD") {
        this.rightPressed = false;
        event.preventDefault();
      }
    });
  },

  update(delta) {
    if (!this.hero) return;

    if (this.leftPressed && !this.rightPressed) {
      this.hero.vx = -this.speed;
    } else if (this.rightPressed && !this.leftPressed) {
      this.hero.vx = this.speed;
    } else {
      this.hero.vx *= Math.pow(this.friction, delta);
    }

    this.hero.x += this.hero.vx * delta;

    const leftBoundary = 28;
    const rightBoundary = 488 - this.hero.width;

    this.hero.x = Math.round(this.hero.x);

    this.hero.x = Math.max(
      leftBoundary,
      Math.min(rightBoundary, this.hero.x)
    );

    if (this.hero.x <= leftBoundary && this.hero.vx < 0) {
      this.hero.vx = 0;
    }

    if (this.hero.x >= rightBoundary && this.hero.vx > 0) {
      this.hero.vx = 0;
    }
  },

  reset() {
    this.leftPressed = false;
    this.rightPressed = false;

    if (this.hero) {
      this.hero.vx = 0;
    }
  }
};
