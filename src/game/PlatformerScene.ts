import Phaser from 'phaser'

const LEVEL_WIDTH = 1500
const LEVEL_HEIGHT = 650
const MOVE_SPEED = 280
const JUMP_SPEED = 560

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
  private won = false

  constructor() {
    super('platformer')
  }

  create(): void {
    this.won = false
    this.physics.world.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT)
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

    this.player = this.physics.add.sprite(70, 450, 'player')
    this.player.setCollideWorldBounds(true)
    this.player.setDepth(2)
    this.physics.add.collider(this.player, this.platforms)

    this.goal = this.physics.add.staticImage(1405, 455, 'goal')
    this.goal.setDepth(1)
    this.physics.add.overlap(this.player, this.goal, () => this.completeLevel())

    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      space: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      restart: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    }

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)
    this.add
      .text(480, 28, 'REACH THE GREEN EXIT', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '18px',
        color: '#e2e8f0',
        fontStyle: 'bold',
        backgroundColor: '#101a2dcc',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(3)
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
      this.scene.restart()
      return
    }

    if (this.won) return

    if (this.player.y > LEVEL_HEIGHT) {
      this.scene.restart()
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

    if (jumpPressed && this.player.body.blocked.down) {
      this.player.setVelocityY(-JUMP_SPEED)
    }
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

  private completeLevel(): void {
    if (this.won) return

    this.won = true
    this.player.setVelocity(0, 0)
    this.player.body.setAllowGravity(false)
    this.add
      .text(480, 270, 'LEVEL COMPLETE!\nPress R to play again', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '30px',
        color: '#f8fafc',
        align: 'center',
        fontStyle: 'bold',
        backgroundColor: '#101a2deF',
        padding: { x: 28, y: 22 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(4)
  }
}
