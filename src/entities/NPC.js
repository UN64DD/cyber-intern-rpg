// Staff are static 64x64 images from the office pack: a worker seated at a desk.
// The visible art ends 60px below the image's top edge, so the sprite is placed
// by that edge and sorted there, exactly like the player's feet.
const ART_HEIGHT = 60

export class NPC {
  constructor(scene, { key, name, x, y }) {
    this.name = name
    this.x = x
    this.y = y

    this.sprite = scene.add
      .image(x, y - ART_HEIGHT, key)
      .setOrigin(0.5, 0)
      .setDepth(y)

    // Breathing bob, 1px, so the office does not feel like a still image.
    scene.tweens.add({
      targets: this.sprite,
      y: y - ART_HEIGHT - 1,
      duration: 900 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    })

    // Player cannot walk through the desk the worker sits at.
    this.solid = scene.add.zone(x, y - 8, 38, 16)
    scene.physics.add.existing(this.solid, true)
  }
}
