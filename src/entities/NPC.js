const toHex = (value) => `#${value.toString(16).padStart(6, '0')}`

// Placeholder staff sprites are drawn once into a canvas texture: 16x24,
// same footprint as the player, so depth sorting behaves the same.
function createNpcTexture(scene, key, colors) {
  if (scene.textures.exists(key)) return

  const texture = scene.textures.createCanvas(key, 16, 24)
  const ctx = texture.getContext()
  const pixel = (x, y, w, h, color) => {
    ctx.fillStyle = toHex(color)
    ctx.fillRect(x, y, w, h)
  }

  const pants = '#2f3542'
  const shoes = '#191d26'

  // shoes and legs
  pixel(4, 22, 3, 2, shoes)
  pixel(9, 22, 3, 2, shoes)
  pixel(4, 18, 3, 4, pants)
  pixel(9, 18, 3, 4, pants)
  // torso and arms
  pixel(3, 11, 10, 8, colors.shirt)
  pixel(2, 12, 1, 4, colors.shirt)
  pixel(13, 12, 1, 4, colors.shirt)
  pixel(6, 11, 4, 1, colors.accent)
  // head
  pixel(4, 4, 8, 7, colors.skin)
  pixel(4, 3, 8, 2, colors.hair)
  pixel(3, 4, 2, 4, colors.hair)
  pixel(11, 4, 2, 4, colors.hair)
  // face
  pixel(6, 8, 1, 2, '#1b1f28')
  pixel(9, 8, 1, 2, '#1b1f28')
  pixel(7, 10, 2, 1, '#a86b5a')

  texture.refresh()
}

export class NPC {
  constructor(scene, { key, name, x, y, colors }) {
    this.name = name
    this.x = x
    this.y = y

    createNpcTexture(scene, key, colors)

    this.sprite = scene.add.sprite(x, y, key).setOrigin(0.5, 1)
    this.sprite.setDepth(y)

    // Breathing bob, 1px, so the office does not feel like a still image.
    scene.tweens.add({
      targets: this.sprite,
      y: y - 1,
      duration: 900 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    })

    // Player cannot walk through staff.
    this.solid = scene.add.zone(x, y - 4, 12, 8)
    scene.physics.add.existing(this.solid, true)
  }
}
