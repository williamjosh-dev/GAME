import Phaser from 'phaser'

const VIEW_WIDTH = 960
const VIEW_HEIGHT = 540
const LEVEL_WIDTH = 1500
const LEVEL_HEIGHT = 650
const FALL_LIMIT = LEVEL_HEIGHT + 80
const MOVE_SPEED = 280
const JUMP_SPEED = 560
const START_POSITION = { x: 70, y: 450 }
const GEM_POSITIONS = [
  { x: 240, y: 468 },
  { x: 410, y: 400 },
  { x: 650, y: 320 },
  { x: 890, y: 260 },
  { x: 1110, y: 360 },
]

type GamePhase = 'ready' | 'playing' | 'won' | 'gameover'

export class PlatformerScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private platforms!: Phaser.Physics.Arcade.StaticGroup
  private goal!: Phaser.Physics.Arcade.Image
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: {
    a: Phaser.Input.Keyboard.Key
    d: Phaser.Input.Keyboard.Key
    w: Phaser.Input.Keyboard.Key
    space: Phaser.Input.Keyboard.Key
    restart: Phaser.Input.Keyboard.Key
  }
  private gems: Phaser.Physics.Arcade.Image[] = []
  private hud!: Phaser.GameObjects.Text
  private overlay?: Phaser.GameObjects.Container
  private phase: GamePhase = 'ready'
  private lives = 3
  private collectedGems = 0

  constructor() {
    super('platformer')
  }

  create(): void {
    this.phase = 'ready'
    this.lives = 3
    this.collectedGems = 0
    this.gems = []
    this.physics.world.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT + 180)
    this.cameras.main.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT)
    this.cameras.main.setBackgroundColor('#101a2d')

    this.createTextures()
    this.addScenery()

    this.platforms = this.physics.add.staticGroup()
    this.createPlatform(150, 520, 340)
    this.createPlatform(410, 450, 170)
    this.createPlatform(650, 370, 170)
    this.createPlatform(890, 310, 170)
    this.createPlatform(1110, 410, 220)
    this.createPlatform(1360, 510, 280)

    this.player = this.physics.add.sprite(START_POSITION.x, START_POSITION.y, 'player')
    this.player.setCollideWorldBounds(true)
    this.player.setDepth(2)
    this.physics.add.collider(this.player, this.platforms)

    this.gems = GEM_POSITIONS.map(({ x, y }) => {
      const gem = this.physics.add.staticImage(x, y, 'gem')
      gem.setDepth(2)
      this.physics.add.overlap(this.player, gem, () => this.collectGem(gem))
      return gem
    })

    this.goal = this.physics.add.staticImage(1405, 455, 'goal')
    this.goal.setDepth(1)
    this.physics.add.overlap(this.player, this.goal, () => this.tryCompleteLevel())

    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      space: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      restart: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    }

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    this.hud = this.add
      .text(VIEW_WIDTH / 2, 20, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#f8fafc',
        fontStyle: 'bold',
        backgroundColor: '#101a2ddd',
        padding: { x: 14, y: 9 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(3)

    this.updateHud()
    this.showOverlay(
      'SKYBOUND',
      'Collect every crystal and make it to the green exit.\n\nArrow keys or A / D to move\nW, Up, or Space to jump\n\nPress a move or jump key to start',
    )
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
      this.scene.restart()
      return
    }

    if (this.phase === 'ready') {
      const startPressed =
        Phaser.Input.Keyboard.JustDown(this.cursors.left) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.right) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.keys.a) ||
        Phaser.Input.Keyboard.JustDown(this.keys.d) ||
        Phaser.Input.Keyboard.JustDown(this.keys.w) ||
        Phaser.Input.Keyboard.JustDown(this.keys.space)

      if (startPressed) this.startGame()
      return
    }

    if (this.phase !== 'playing') return

    if (this.player.y > FALL_LIMIT) {
      this.loseLife()
      return
    }

    const movingLeft = this.cursors.left.isDown || this.keys.a.isDown
    const movingRight = this.cursors.right.isDown || this.keys.d.isDown
    const direction = Number(movingRight) - Number(movingLeft)
    this.player.setVelocityX(direction * MOVE_SPEED)

    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space)

    if (jumpPressed && this.player.body?.blocked.down) {
      this.player.setVelocityY(-JUMP_SPEED)
    }
  }

  private startGame(): void {
    this.phase = 'playing'
    this.overlay?.destroy()
    this.overlay = undefined
  }

  private collectGem(gem: Phaser.Physics.Arcade.Image): void {
    if (!gem.active || this.phase !== 'playing') return

    const sparkle = this.add.circle(gem.x, gem.y, 6, 0x67e8f9).setDepth(3)
    this.tweens.add({
      targets: sparkle,
      scale: 3,
      alpha: 0,
      duration: 240,
      onComplete: () => sparkle.destroy(),
    })
    gem.destroy()
    this.collectedGems += 1
    this.updateHud()
  }

  private tryCompleteLevel(): void {
    if (this.phase !== 'playing' || this.collectedGems < this.gems.length) return

    this.phase = 'won'
    this.freezePlayer()
    this.showOverlay('LEVEL CLEAR!', 'All crystals collected. Great run!\n\nPress R to play again')
  }

  private loseLife(): void {
    this.lives -= 1
    this.updateHud()

    if (this.lives <= 0) {
      this.phase = 'gameover'
      this.freezePlayer()
      this.showOverlay('OUT OF LIVES', 'The crystals are still out there.\n\nPress R to try again')
      return
    }

    this.player.setPosition(START_POSITION.x, START_POSITION.y)
    this.player.setVelocity(0, 0)
  }

  private freezePlayer(): void {
    this.player.setVelocity(0, 0)
    if (this.player.body instanceof Phaser.Physics.Arcade.Body) {
      this.player.body.setAllowGravity(false)
    }
  }

  private updateHud(): void {
    const objective =
      this.collectedGems === GEM_POSITIONS.length
        ? 'EXIT OPEN'
        : 'FIND EVERY CRYSTAL'
    this.hud.setText(
      `CRYSTALS ${this.collectedGems}/${GEM_POSITIONS.length}   |   LIVES ${this.lives}   |   ${objective}`,
    )
  }

  private showOverlay(title: string, message: string): void {
    this.overlay = this.add.container(VIEW_WIDTH / 2, VIEW_HEIGHT / 2).setDepth(5)
    this.overlay.add([
      this.add.rectangle(0, 0, VIEW_WIDTH, VIEW_HEIGHT, 0x07111f, 0.72),
      this.add
        .rectangle(0, 0, 560, 310, 0x142238, 0.98)
        .setStrokeStyle(2, 0x45617f, 1),
      this.add
        .text(0, -94, title, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '38px',
          color: '#86efac',
          fontStyle: 'bold',
        })
        .setOrigin(0.5),
      this.add
        .text(0, 10, message, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '17px',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 7,
        })
        .setOrigin(0.5),
    ])
    this.overlay.setScrollFactor(0)
  }

  private createPlatform(x: number, y: number, width: number): void {
    this.platforms
      .create(x, y, 'platform')
      .setScale(width / 64, 1)
      .refreshBody()
      .setDepth(1)
  }

  private createTextures(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 })

    graphics.fillStyle(0x35d07f)
    graphics.fillRoundedRect(2, 5, 30, 38, 9)
    graphics.fillStyle(0xf8fafc)
    graphics.fillCircle(23, 17, 4)
    graphics.generateTexture('player', 34, 48)

    graphics.clear()
    graphics.fillStyle(0x516a8c)
    graphics.fillRoundedRect(0, 0, 64, 24, 7)
    graphics.fillStyle(0x83a4cb)
    graphics.fillRoundedRect(0, 0, 64, 7, 5)
    graphics.generateTexture('platform', 64, 24)

    graphics.clear()
    graphics.fillStyle(0x22c55e)
    graphics.fillRoundedRect(0, 0, 48, 76, 10)
    graphics.fillStyle(0x14532d)
    graphics.fillCircle(36, 40, 4)
    graphics.generateTexture('goal', 48, 76)

    graphics.clear()
    graphics.fillStyle(0x67e8f9)
    graphics.fillTriangle(16, 0, 30, 18, 16, 36)
    graphics.fillTriangle(16, 0, 2, 18, 16, 36)
    graphics.fillStyle(0xcffafe, 0.8)
    graphics.fillTriangle(16, 4, 25, 17, 16, 16)
    graphics.generateTexture('gem', 32, 36)

    graphics.destroy()
  }

  private addScenery(): void {
    const sky = this.add.graphics()
    sky.fillStyle(0x17243a)
    sky.fillCircle(180, 125, 42)
    sky.fillCircle(180, 125, 28)
    sky.fillStyle(0x223653)
    sky.fillTriangle(0, 500, 300, 170, 600, 500)
    sky.fillTriangle(350, 500, 760, 145, 1120, 500)
    sky.fillTriangle(850, 500, 1210, 205, 1500, 500)
    sky.setDepth(-1)
  }
}
