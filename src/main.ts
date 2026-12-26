import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import './style.css';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: 1152,
  height: 720,
  backgroundColor: '#17152b',
  scene: [GameScene],
});
