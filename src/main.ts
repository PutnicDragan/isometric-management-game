import Phaser from 'phaser';
import './style.css';

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.add.text(32, 32, 'Isometric Management Game', {
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif',
      fontSize: '32px',
    });
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: 960,
  height: 640,
  backgroundColor: '#17152b',
  scene: [BootScene],
});
