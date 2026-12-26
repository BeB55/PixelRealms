"use strict";

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000 || 0, 0.033);
  lastTime = time;
  if (state !== "paused" && !devConsoleOpen) backgroundTime += dt;
  if (!devConsoleOpen) update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  if (splashActive) {
    event.preventDefault();
    return;
  }
  const key = event.key.toLowerCase();
  const code = event.code;
  if (devConsoleEnabled && code === "F2") {
    event.preventDefault();
    if (!event.repeat) setDevConsoleOpen(!devConsoleOpen);
    return;
  }
  if (devConsoleOpen) {
    if (code === "Escape") {
      event.preventDefault();
      setDevConsoleOpen(false);
    } else if (event.target !== devConsoleInput) {
      event.preventDefault();
    }
    return;
  }
  const handled = [
    "ArrowLeft", "ArrowRight", "ArrowUp", "Space", "KeyA", "KeyD", "KeyW",
    "Enter", "Escape", ...Object.values(settings.controls),
  ];
  if (bindingCaptureAction) {
    event.preventDefault();
    if (!event.repeat) captureBinding(code);
    return;
  }
  if (event.repeat) return;
  if (code === "Escape" && state === "playing") {
    event.preventDefault();
    pauseGame();
    return;
  }
  if (code === "Escape" && state === "paused") {
    event.preventDefault();
    if (menuPage === "pause") resumeGame();
    else setMenuPage("pause");
    return;
  }
  if (code === "Escape" && state === "title") {
    event.preventDefault();
    setMenuPage("main");
    return;
  }
  if (state === "title" || state === "paused") {
    if (code === "ArrowUp" || code === "ArrowDown") {
      const controls = getVisibleMenuControls();
      if (controls.length > 0) {
        event.preventDefault();
        const currentIndex = controls.indexOf(document.activeElement);
        const step = code === "ArrowDown" ? 1 : -1;
        const nextIndex = currentIndex === -1
          ? 0
          : (currentIndex + step + controls.length) % controls.length;
        controls[nextIndex].focus();
        enableAudio();
        playTone(520, 620, 0.04, 0.018);
      }
      return;
    }
    if (mainMenu.contains(event.target)) {
      return;
    }
  }
  const startsGame = (
    state === "gameover" ||
    (state === "won" && winTimer <= 0)
  ) && (code === "Enter" || matchesControl("jump", code));
  if (startsGame) {
    event.preventDefault();
    enableAudio();
    if (state === "won") continueAfterVictory();
    else startGame(playersInMatch);
    return;
  }
  if (state === "title" && menuMusic.paused) playMenuMusic();
  if (handled.includes(code)) event.preventDefault();
  const secretCodeInput = handleSecretCode(key);
  if (!secretCodeInput) {
    const jumpWasPressed = keys.jump;
    pressedCodes.add(code);
    updatePressedActions();
    if (!jumpWasPressed && keys.jump) keys.jumpPressed = true;
  }
  if (code === "Enter") keys.enter = true;
});

window.addEventListener("keyup", (event) => {
  pressedCodes.delete(event.code);
  updatePressedActions();
  if (event.code === "Enter") keys.enter = false;
});

mainMenu.addEventListener("click", (event) => {
  if (splashActive) return;
  const button = event.target.closest("[data-menu-action]");
  if (!button) return;

  const action = button.dataset.menuAction;
  if (
    state === "title" &&
    action !== "start-one-player" &&
    action !== "start-two-player" &&
    menuMusic.paused
  ) {
    playMenuMusic();
  }
  if (action === "start") {
    menuReturnPage = menuPage;
    setMenuPage("players");
  } else if (action === "start-one-player") {
    enableAudio();
    startGame(1);
  } else if (action === "start-two-player") {
    enableAudio();
    startGame(2);
  } else if (action === "resume") {
    resumeGame();
  } else if (action === "restart") {
    enableAudio();
    beginLevel(activeLevelIndex);
  } else if (action === "settings") {
    menuReturnPage = menuPage;
    setMenuPage("settings");
  } else if (action === "about") {
    menuReturnPage = menuPage;
    setMenuPage("about");
  } else if (action === "back") {
    setMenuPage(menuReturnPage);
  } else if (action === "main-menu") {
    returnToMainMenu();
  } else if (action === "exit") {
    exitGame();
  }
});

pauseButton.addEventListener("click", pauseGame);

fullscreenButton.addEventListener("click", async () => {
  fullscreenHint.textContent = "";
  try {
    if (isNeutralinoApp) {
      if (nativeFullscreen) {
        await window.Neutralino.window.exitFullScreen();
      } else {
        await window.Neutralino.window.setFullScreen();
      }
      nativeFullscreen = !nativeFullscreen;
      updateFullscreenButton();
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (typeof document.documentElement.requestFullscreen === "function") {
      await document.documentElement.requestFullscreen();
    } else {
      fullscreenHint.textContent = "La pantalla completa no está disponible en este ejecutable.";
    }
  } catch (error) {
    console.error("No se pudo cambiar el modo de pantalla.", error);
    fullscreenHint.textContent = "No se pudo cambiar el modo de pantalla.";
  }
});

document.addEventListener("fullscreenchange", updateFullscreenButton);

for (const name of Object.keys(volumeControls)) {
  volumeControls[name].addEventListener("input", () => {
    settings.volumes[name] = Number(volumeControls[name].value);
    volumeOutputs[name].value = `${settings.volumes[name]}%`;
    saveSettings();
    applyAudioVolumes();
  });
}

for (const button of bindingButtons) {
  button.addEventListener("click", () => {
    beginBindingCapture(button.dataset.bindAction);
  });
}

for (const button of document.querySelectorAll("[data-key]")) {
  const key = button.dataset.key;
  const press = (event) => {
    enableAudio();
    event.preventDefault();
    button.classList.add("active");
    const jumpWasPressed = keys.jump;
    if (key === "jump") {
      keys.touchJump = true;
    } else {
      keys[`touch${key[0].toUpperCase()}${key.slice(1)}`] = true;
    }
    updatePressedActions();
    if (key === "jump" && !jumpWasPressed) keys.jumpPressed = true;
  };
  const release = (event) => {
    event.preventDefault();
    button.classList.remove("active");
    if (key === "jump") keys.touchJump = false;
    else keys[`touch${key[0].toUpperCase()}${key.slice(1)}`] = false;
    updatePressedActions();
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
}

const splashScreen = document.getElementById("splash-screen");
const splashLogoStage = document.getElementById("splash-logo-stage");
const splashLoaderStage = document.getElementById("splash-loader-stage");
const splashLogo = document.getElementById("splash-logo");
const splashBarFill = document.getElementById("splash-bar-fill");
const splashStatus = document.getElementById("splash-status");

function startBootSplash() {
  const INITIAL_DELAY_MS = 180;
  const LOGO_FADE_IN_MS = 750;
  const LOGO_HOLD_MS = 2000;
  const LOGO_FADE_OUT_MS = 550;
  const LOADER_MIN_MS = 1200;
  const LOADER_MAX_MS = 4500;

  let assetsReady = false;
  let logoReady = Boolean(!splashLogo || splashLogo.complete);
  let splashClosed = false;
  let stage = "wait-logo";
  let stageStart = Date.now();
  const bootStart = stageStart;

  if (splashLogo && !logoReady) {
    const markLogoReady = () => {
      logoReady = true;
    };
    splashLogo.addEventListener("load", markLogoReady, { once: true });
    splashLogo.addEventListener("error", markLogoReady, { once: true });
  }

  waitForAllAssets().then(() => {
    assetsReady = true;
  });

  function enterMenu() {
    if (splashClosed) return;
    splashClosed = true;
    splashActive = false;
    syncMenuVisibility();
    focusActiveMenuControl();
    playMenuMusic();

    if (!splashScreen) return;
    splashScreen.classList.add("is-fading");
    setTimeout(() => {
      splashScreen.hidden = true;
    }, 560);
  }

  function tickSplash() {
    if (splashClosed) return;
    const now = Date.now();
    const elapsedInStage = now - stageStart;

    if (stage === "wait-logo") {
      if ((logoReady && now - bootStart >= INITIAL_DELAY_MS) || now - bootStart >= 1500) {
        stage = "logo-in";
        stageStart = now;
        if (splashLogoStage) splashLogoStage.classList.add("is-visible");
      }
    } else if (stage === "logo-in") {
      if (elapsedInStage >= LOGO_FADE_IN_MS) {
        stage = "logo-hold";
        stageStart = now;
      }
    } else if (stage === "logo-hold") {
      if (elapsedInStage >= LOGO_HOLD_MS) {
        stage = "logo-out";
        stageStart = now;
        if (splashLogoStage) {
          splashLogoStage.classList.remove("is-visible");
          splashLogoStage.classList.add("is-out");
        }
      }
    } else if (stage === "logo-out") {
      if (elapsedInStage >= LOGO_FADE_OUT_MS) {
        stage = "loader";
        stageStart = now;
        if (splashLogoStage) splashLogoStage.hidden = true;
        if (splashLoaderStage) {
          splashLoaderStage.hidden = false;
          requestAnimationFrame(() => {
            splashLoaderStage.classList.add("is-visible");
          });
        }
      }
    } else if (stage === "loader") {
      const timeRatio = Math.min(1, elapsedInStage / LOADER_MIN_MS);
      const assetRatio = getPreloadProgress();
      const displayRatio = assetsReady
        ? timeRatio
        : Math.min(0.95, Math.min(assetRatio, timeRatio * 0.95 + 0.1));
      const percent = Math.round(displayRatio * 100);

      if (splashBarFill) splashBarFill.style.width = `${percent}%`;
      if (splashStatus) splashStatus.textContent = `CARGANDO ${percent}%`;

      if ((assetsReady && elapsedInStage >= LOADER_MIN_MS) || elapsedInStage >= LOADER_MAX_MS) {
        stage = "done";
        stageStart = now;
        if (splashBarFill) splashBarFill.style.width = "100%";
        if (splashStatus) splashStatus.textContent = "LISTO 100%";
      }
    } else if (stage === "done") {
      if (elapsedInStage >= 250) {
        enterMenu();
        return;
      }
    }

    requestAnimationFrame(tickSplash);
  }

  requestAnimationFrame(tickSplash);
}

startBootSplash();
requestAnimationFrame(loop);
