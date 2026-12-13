// Keeps the list of things the player can press E on and reports the closest
// one in range. Proximity only - no facing cone, so it stays forgiving.
export class InteractionSystem {
  constructor() {
    this.targets = []
  }

  add(target) {
    this.targets.push(target)
    return target
  }

  nearest(x, y) {
    let best = null
    let bestDistance = Infinity
    for (const target of this.targets) {
      const distance = Math.hypot(target.x - x, target.y - y)
      if (distance <= target.radius && distance < bestDistance) {
        best = target
        bestDistance = distance
      }
    }
    return best
  }
}
