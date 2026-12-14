import { HukumGame } from './game';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #game-canvas element');
  }

  // Wait for bundled OFL fonts and raster textures without blocking indefinitely
  const fontsReady = document.fonts
    ? Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ])
    : Promise.resolve();

  const [feltImg, cardBackImg] = await Promise.all([
    loadImage('assets/table_felt.png'),
    loadImage('assets/card_back.jpg'),
    fontsReady,
  ]);

  const game = new HukumGame(canvas, feltImg, cardBackImg);
  game.startLoop();

  window.game = {
    get state() {
      return game.getState();
    },
    sim(seconds: number) {
      game.sim(seconds);
    },
    pause() {
      game.pause();
    },
    resume() {
      game.resume();
    },
    playLegalCard() {
      return game.playFirstLegalCard();
    },
    startRound() {
      game.startNewRound(false);
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    void bootstrap();
  });
} else {
  void bootstrap();
}
