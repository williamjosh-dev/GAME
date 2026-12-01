import Phaser from 'phaser'
import './style.css'
import { PlatformerScene } from './game/PlatformerScene.ts'

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-canvas',
  width: 960,
  height: 540,
  backgroundColor: '#101a2d',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 1400 },
      debug: false,
    },
  },
  scene: [PlatformerScene],
})

window.addEventListener('beforeunload', () => game.destroy(true))
