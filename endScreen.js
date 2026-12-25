var EndScreen = {
  scene: null,
  title: null,
  stats: null,

  init(stage, width, height, onRestart) {
    this.scene = new PIXI.Container();
    this.scene.visible = false;
    stage.addChild(this.scene);

    this.title = this._text("The End!", 64, "white", width / 2, height / 2 - 32);
    this.stats = this._text("", 16, "skyblue", width / 2, height / 2 + 70);
    this._text("Press Enter to play again", 13, "lightgray", width / 2, height - 40);

    window.addEventListener("keydown", (event) => {
      if (event.code === "Enter" && !event.repeat && this.scene.visible) onRestart();
    });
  },

  show(data) {
    const accuracy = data.shotsFired ? Math.round((data.shotsHit / data.shotsFired) * 100) : 0;
    const total = Math.floor(data.time);
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, "0");

    this.title.text = data.title;
    this.stats.text = [
      "Projectiles: " + data.shotsFired,
      "Accuracy: " + accuracy + "%",
      "Time: " + minutes + ":" + seconds,
    ].join("\n");
    this.scene.visible = true;
  },

  hide() {
    this.scene.visible = false;
  },

  _text(content, size, color, x, y) {
    const text = new PIXI.Text(content, {
      fontFamily: "Josefin Sans",
      fontSize: size,
      fill: color,
      align: "center",
    });
    text.anchor.set(0.5);
    text.position.set(x, y);
    this.scene.addChild(text);
    return text;
  },
};