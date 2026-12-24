const PlayerHit = {
  hitStopFrames: 0,
  shakeFrames: 0,
  shakeIntensity: 4,
  hitFlashFrames: 0,

  trigger() {
    this.hitStopFrames = 4;
    this.shakeFrames = 10;
    this.shakeIntensity = 4;
    this.hitFlashFrames = 7;
  },

  update(delta) {
    if (this.shakeFrames > 0) {
      this.shakeFrames = Math.max(0, this.shakeFrames - delta);
      let intensity = this.shakeIntensity * (this.shakeFrames / 10);
      gameScene.x = (Math.random() * 2 - 1) * intensity;
      gameScene.y = (Math.random() * 2 - 1) * intensity;
    } else {
      gameScene.x = 0;
      gameScene.y = 0;
    }

    if (this.hitFlashFrames > 0) {
      this.hitFlashFrames = Math.max(0, this.hitFlashFrames - delta);
      hero.tint = 0xff4444;
    } else {
      hero.tint = 0xffffff;
    }
  },

  shouldPause() {
    if (this.hitStopFrames > 0) {
      this.hitStopFrames--;
      return true;
    }
    return false;
  },

  reset() {
    this.hitStopFrames = 0;
    this.shakeFrames = 0;
    this.hitFlashFrames = 0;

    gameScene.x = 0;
    gameScene.y = 0;
    hero.tint = 0xffffff;
  },
};