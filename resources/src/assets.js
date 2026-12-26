"use strict";

const preloadTasks = [];
let preloadCompleted = 0;

function trackPreload(promise) {
  const safePromise = Promise.resolve(promise)
    .catch(() => {})
    .finally(() => {
      preloadCompleted++;
    });
  preloadTasks.push(safePromise);
  return promise;
}

function getPreloadProgress() {
  if (preloadTasks.length === 0) return 1;
  return Math.min(1, preloadCompleted / preloadTasks.length);
}

function waitForAllAssets() {
  return Promise.allSettled(preloadTasks);
}

function loadImage(src) {
  const image = new Image();
  const ready = new Promise((resolve) => {
    image.addEventListener("load", resolve, { once: true });
    image.addEventListener("error", () => {
      console.error(`No se pudo cargar ${src}`);
      resolve();
    }, { once: true });
  });
  trackPreload(ready);
  image.src = src;
  return image;
}

function loadPixiAnimation(framePaths, animationSpeed) {
  const animationPromise = Promise.all(framePaths.map((src) => new Promise((resolve, reject) => {
    const frame = new Image();
    frame.addEventListener("load", () => resolve(PIXI.Texture.from(frame)), { once: true });
    frame.addEventListener("error", () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });
    frame.src = src;
  }))).then((textures) => createPixiAnimation(textures, animationSpeed));
  return trackPreload(animationPromise);
}

function createPixiAnimation(textures, animationSpeed) {
  const animation = new PIXI.AnimatedSprite({
    textures,
    animationSpeed,
    loop: true,
    autoUpdate: true,
  });
  animation.gotoAndStop(0);
  return animation;
}

function loadPixiSpriteSheet(src, frameCount, frameWidth, frameHeight) {
  const sheetPromise = new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => {
      try {
        const sheet = PIXI.Texture.from(image);
        const frames = Array.from({ length: frameCount }, (_, index) =>
          new PIXI.Texture({
            source: sheet.source,
            frame: new PIXI.Rectangle(index * frameWidth, 0, frameWidth, frameHeight),
          }));
        resolve(frames);
      } catch (error) {
        reject(error);
      }
    }, { once: true });
    image.addEventListener("error", () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });
    image.src = src;
  });
  return trackPreload(sheetPromise);
}

function syncPixiAnimation(animation, active) {
  if (!animation) return;
  if (active && !animation.playing) {
    animation.play();
  } else if (!active && (animation.playing || animation.currentFrame !== 0)) {
    animation.gotoAndStop(0);
  }
}

function drawPixiTexture(texture, x, y, width, height) {
  const frame = texture.frame;
  ctx.drawImage(
    texture.source.resource,
    frame.x, frame.y, frame.width, frame.height,
    x, y, width, height,
  );
}

const platformTexture = loadImage("assets/textures/platform-texture.png");
const newYorkPlatformTexture = loadImage("assets/textures/platform-texture-ny.png");
const schoolPlatformTexture = loadImage("assets/textures/platform-texture-school.png");
const newYorkBackground = loadImage("assets/backgrounds/nyc-background.png");
const menuBackgroundImage = loadImage("assets/backgrounds/menu-background.png");
const coinTexture = loadImage("assets/textures/Moneda.png");

const playerSprite = loadImage("assets/sprites/players/Martincito.png");
const vagoSprite = loadImage("assets/sprites/players/Oticnitram.png");
const secretPlayerSprite = loadImage("assets/sprites/players/Martincito ssj1.png");
const secretPlayerOverlay = loadImage("assets/sprites/players/shalom-overlay.png");
const enemySprite = loadImage("assets/sprites/enemies/JUDIO.png");

let floraAnimations = null;
loadPixiSpriteSheet("assets/textures/plantas_animadas.png", 9, 16, 16).then((frames) => {
  floraAnimations = {
    flowers: [
      createPixiAnimation(frames.slice(0, 2), 0.045),
      createPixiAnimation(frames.slice(2, 4), 0.045),
      createPixiAnimation(frames.slice(4, 6), 0.045),
    ],
    bushes: frames.slice(6, 9),
  };
}).catch((error) => {
  console.error("No se pudieron cargar los sprites de flores y arbustos.", error);
});

let playerWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Martincito_caminar1.png",
  "assets/sprites/players/Martincito_caminar2.png",
], 0.12).then((animation) => {
  playerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del jugador.", error);
});

let vagoWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Oticnitram_caminar1.png",
  "assets/sprites/players/Oticnitram_caminar2.png",
], 0.12).then((animation) => {
  vagoWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar de Oticnitram.", error);
});

let secretPlayerWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/players/Martincito ssj1_caminar1.png",
  "assets/sprites/players/Martincito ssj1_caminar2.png",
], 0.12).then((animation) => {
  secretPlayerWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar de SSJ1.", error);
});

let enemyWalkAnimation = null;
loadPixiAnimation([
  "assets/sprites/enemies/JUDIO_caminar1.png",
  "assets/sprites/enemies/JUDIO_caminar2.png",
], 0.12).then((animation) => {
  enemyWalkAnimation = animation;
}).catch((error) => {
  console.error("No se pudo preparar la animación al caminar del enemigo.", error);
});

// ==========================================
// ENEMIGOS NIVEL 2 - NUEVOS SPRITES
// ==========================================

// Sprites estáticos
const poliSprite = loadImage(
  "assets/sprites/enemies/Poli.png"
);

const villeroSprite = loadImage(
  "assets/sprites/enemies/Villero.png"
);

// Animación del policía
let poliWalkAnimation = null;

loadPixiAnimation([
  "assets/sprites/enemies/Poli_caminar1.png",
  "assets/sprites/enemies/Poli_caminar2.png",
], 0.12)
  .then((animation) => {
    poliWalkAnimation = animation;
  })
  .catch((error) => {
    console.error(
      "No se pudo cargar la animación de poli.",
      error
    );
  });

// Animación del villero
let villeroWalkAnimation = null;

loadPixiAnimation([
  "assets/sprites/enemies/Villero_caminar1.png",
  "assets/sprites/enemies/Villero_caminar2.png",
], 0.12)
  .then((animation) => {
    villeroWalkAnimation = animation;
  })
  .catch((error) => {
    console.error(
      "No se pudo cargar la animación de villero.",
      error
    );
  });