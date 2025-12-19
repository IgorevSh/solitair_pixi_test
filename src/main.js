import * as Phaser from 'phaser';
import { GameScene } from './scenes/game-scene.js';

const gameConfig= {
    type: Phaser.WEBGL,
    pixelArt: false,
    scale: {
        parent: 'game-container',
        width: 800,
        height: 600,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        mode: Phaser.Scale.FIT,
    },
    backgroundColor: '#117711',
    scene: [GameScene],
};

window.onload = () => {
    new Phaser.Game(gameConfig);
};