"use strict";

function drawSky() {
  if (activeLevelIndex === 1) {
    if (secretRoomActive) drawSchoolBackground();
    else drawNewYorkBackground();
    return;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, colors.skyTop);
  gradient.addColorStop(1, colors.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#f5dd9a";
  ctx.fillRect(246 - cameraX * 0.05, 24, 18, 18);
  ctx.fillRect(252 - cameraX * 0.05, 21, 6, 24);
  ctx.fillRect(243 - cameraX * 0.05, 30, 24, 6);

  ctx.fillStyle = "#f2dfc0";
  drawCloud(cloudScreenX(44, 2.5), 34);
  drawCloud(cloudScreenX(145, 3.2), 22);
  drawCloud(cloudScreenX(286, 1.8), 46);

  drawCityBackground();
}

function drawNewYorkBackground() {
  if (newYorkBackground.complete && newYorkBackground.naturalWidth > 0) {
    const bgWidth = newYorkBackground.naturalWidth;
    const offset = ((cameraX % bgWidth) + bgWidth) % bgWidth;
    for (let x = -offset; x < W; x += bgWidth) {
      ctx.drawImage(newYorkBackground, Math.round(x), 0);
    }
    drawNewYorkAirplane();
    drawNewYorkClouds();
    return;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, "#081426");
  gradient.addColorStop(0.68, "#17263c");
  gradient.addColorStop(1, "#29384a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  for (let index = 0; index < 28; index++) {
    const starX = ((index * 53 - cameraX * 0.025) % (W + 12) + W + 12) % (W + 12);
    const starY = 7 + (index * 29) % 66;
    ctx.fillStyle = index % 4 === 0 ? "#fff0bd" : "#c7d7e8";
    ctx.fillRect(Math.floor(starX), starY, index % 7 === 0 ? 2 : 1, 1);
  }

  const moonX = Math.round(252 - cameraX * 0.02);
  ctx.fillStyle = "#eadfac";
  ctx.fillRect(moonX + 2, 17, 8, 8);
  ctx.fillRect(moonX, 19, 12, 4);
  ctx.fillStyle = "#101d32";
  ctx.fillRect(moonX + 5, 15, 8, 10);
  ctx.fillRect(moonX + 8, 18, 5, 5);

  drawNewYorkAirplane();
  drawNewYorkClouds();

  drawNYBuildingLayer(0.09, 147, [39, 57, 48, 69, 43, 62, 51], "#35465a", "#e2c879");
  drawNYBuildingLayer(0.2, 160, [61, 82, 55, 95, 73, 67, 88, 59], "#1d2d42", "#f0d47a");
  drawEmpireStateBuilding(208 - cameraX * 0.28, 152);
  drawStatueOfLiberty(132 - cameraX * 0.1, 154);
}

function drawNewYorkClouds() {
  ctx.fillStyle = "#435874";
  drawCloud(cloudScreenX(52, 2.2), 24);
  drawCloud(cloudScreenX(184, 2.9), 38);
  drawCloud(cloudScreenX(292, 1.7), 19);
}

function drawNewYorkAirplane() {
  const planeWidth = 27;
  const x = Math.floor(nyAirplaneElapsed * 22 - planeWidth - 10);
  const y = 29;
  if (x + planeWidth < 0 || x > W) return;

  // Tail fin and far wing
  ctx.fillStyle = "#8fa2b8";
  ctx.fillRect(x, y, 3, 2);
  ctx.fillRect(x + 1, y + 2, 4, 2);
  ctx.fillRect(x + 12, y + 2, 4, 2);
  ctx.fillRect(x + 11, y + 3, 3, 1);

  // Main fuselage
  ctx.fillStyle = "#c8d6e5";
  ctx.fillRect(x, y + 5, 2, 2);
  ctx.fillRect(x + 2, y + 4, 21, 4);
  ctx.fillRect(x + 23, y + 5, 3, 2);
  ctx.fillRect(x + 26, y + 6, 1, 1);

  // Underbelly shadow and near wing
  ctx.fillStyle = "#7a8da3";
  ctx.fillRect(x + 3, y + 7, 19, 1);
  ctx.fillStyle = "#a3b4c8";
  ctx.fillRect(x + 10, y + 7, 7, 2);
  ctx.fillRect(x + 8, y + 9, 5, 2);

  // Cockpit and lit cabin windows
  ctx.fillStyle = "#9ee8ff";
  ctx.fillRect(x + 21, y + 5, 2, 1);
  ctx.fillStyle = "#f4d35e";
  for (let windowX = x + 7; windowX <= x + 19; windowX += 3) {
    ctx.fillRect(windowX, y + 5, 1, 1);
  }

  // Blinking navigation lights
  if (Math.floor(backgroundTime * 3) % 2 === 0) {
    ctx.fillStyle = "#ff5c5c";
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
}

function drawNYBuildingLayer(parallax, baseY, heights, color, windowColor) {
  const spacing = 37;
  const offset = cameraX * parallax;
  const firstBuilding = Math.floor(offset / spacing) - 1;
  const visibleBuildings = Math.ceil(W / spacing) + 2;
  for (let i = firstBuilding; i <= firstBuilding + visibleBuildings; i++) {
    const variant = (i % heights.length + heights.length) % heights.length;
    const x = Math.floor(i * spacing - offset);
    const width = 25 + variant % 9;
    const top = baseY - heights[variant];
    ctx.fillStyle = color;
    ctx.fillRect(x, top, width, H - top);
    ctx.fillRect(x + 2, top - 2, width - 4, 2);
    if (variant % 3 === 1) {
      ctx.fillRect(x + Math.floor(width / 2) - 2, top - 6, 4, 4);
    }

    ctx.fillStyle = windowColor;
    for (let windowY = top + 7; windowY < baseY - 5; windowY += 9) {
      for (let windowX = x + 5; windowX < x + width - 3; windowX += 8) {
        ctx.fillRect(windowX, windowY, 2, 3);
      }
    }
  }
}

function drawEmpireStateBuilding(worldX, baseY) {
  const x = Math.round(worldX);
  ctx.fillStyle = "#24364c";
  ctx.fillRect(x + 13, baseY - 100, 2, 16);
  ctx.fillRect(x + 11, baseY - 84, 6, 8);
  ctx.fillRect(x + 8, baseY - 76, 12, 8);
  ctx.fillRect(x + 6, baseY - 68, 16, 8);
  ctx.fillRect(x + 3, baseY - 60, 22, 60);
  ctx.fillRect(x, baseY - 8, 28, 8);
  ctx.fillStyle = "#f0d47a";
  for (let row = 0; row < 7; row++) {
    const rowY = baseY - 54 + row * 7;
    ctx.fillRect(x + 7, rowY, 2, 3);
    ctx.fillRect(x + 14, rowY, 2, 3);
    ctx.fillRect(x + 21, rowY, 2, 3);
  }
}

function drawStatueOfLiberty(screenX, baseY) {
  const x = Math.round(screenX);
  const pixelSize = 3;
  const minX = -8;
  const minY = -88;
  const columns = 28;
  const rows = 44;
  const silhouette = [
    [-4, -16, 48, 16], [-8, -8, 56, 8], [-4, -20, 48, 4], [0, -24, 40, 4],
    [10, -28, 24, 4], [8, -32, 28, 4], [10, -36, 24, 4],
    [12, -40, 20, 4], [14, -44, 16, 4], [16, -48, 12, 8],
    [16, -64, 12, 12], [14, -68, 16, 4],
    [12, -72, 2, 4], [16, -76, 2, 8], [20, -80, 2, 12],
    [24, -80, 2, 12], [28, -76, 2, 8], [32, -72, 2, 4],
    [14, -54, 4, 6], [10, -58, 6, 6], [8, -64, 4, 8],
    [6, -72, 4, 8], [4, -78, 4, 6], [2, -82, 4, 6],
    [2, -84, 2, 6], [0, -86, 2, 2], [2, -88, 2, 4],
    [4, -86, 2, 2], [0, -84, 6, 2],
    [26, -54, 6, 6], [30, -50, 8, 4], [34, -48, 6, 4],
    [38, -48, 6, 14],
  ];

  const pixels = Array.from({ length: rows }, () => new Uint8Array(columns));
  for (const [offsetX, offsetY, width, height] of silhouette) {
    const firstColumn = (offsetX - minX) / 2;
    const firstRow = (offsetY - minY) / 2;
    for (let row = firstRow; row < firstRow + height / 2; row++) {
      for (let column = firstColumn; column < firstColumn + width / 2; column++) {
        pixels[row][column] = 1;
      }
    }
  }

  const isOutlinePixel = (row, column) =>
    row === 0 || row === rows - 1 || column === 0 || column === columns - 1 ||
    !pixels[row - 1][column] || !pixels[row + 1][column] ||
    !pixels[row][column - 1] || !pixels[row][column + 1];

  for (let row = 0; row < rows; row++) {
    let column = 0;
    while (column < columns) {
      if (!pixels[row][column]) {
        column++;
        continue;
      }
      const start = column;
      const isOutline = isOutlinePixel(row, column);
      column++;
      while (column < columns && pixels[row][column]) {
        const nextIsOutline = isOutlinePixel(row, column);
        if (nextIsOutline !== isOutline) break;
        column++;
      }
      ctx.fillStyle = isOutline ? "#35465a" : "#1d2d42";
      ctx.fillRect(
        x + (minX / 2 + start) * pixelSize,
        baseY + (minY / 2 + row) * pixelSize,
        (column - start) * pixelSize,
        pixelSize,
      );
    }
  }
}

function drawSchoolBackground() {
  // Upper wall plaster
  ctx.fillStyle = "#d9cea9";
  ctx.fillRect(0, 0, W, 120);

  // Subtle vertical wall panel seams
  ctx.fillStyle = "#cec19a";
  for (let wx = 32; wx < W; wx += 48) {
    ctx.fillRect(wx, 18, 1, 102);
  }

  // Acoustic ceiling and trim
  ctx.fillStyle = "#ede4c7";
  ctx.fillRect(0, 0, W, 15);
  ctx.fillStyle = "#c9bc96";
  for (let cx = 24; cx < W; cx += 32) {
    ctx.fillRect(cx, 0, 1, 15);
  }
  ctx.fillStyle = "#9c876b";
  ctx.fillRect(0, 15, W, 2);

  // Ceiling fluorescent light fixtures + gentle warm glow
  for (const lx of [56, 198]) {
    ctx.fillStyle = "rgba(255, 250, 214, 0.14)";
    ctx.fillRect(lx - 8, 17, 68, 22);
    ctx.fillStyle = "#697382";
    ctx.fillRect(lx, 12, 52, 3);
    ctx.fillStyle = "#fff9dc";
    ctx.fillRect(lx + 3, 14, 46, 2);
  }

  // Wooden wainscoting (lower wall)
  ctx.fillStyle = "#966b43";
  ctx.fillRect(0, 120, W, 40);
  ctx.fillStyle = "#7a5332";
  for (let px = 4; px < W; px += 8) {
    ctx.fillRect(px, 124, 1, 36);
  }
  ctx.fillStyle = "#b88959";
  ctx.fillRect(0, 120, W, 3);
  ctx.fillStyle = "#5c3b21";
  ctx.fillRect(0, 123, W, 1);

  // Classroom window looking out at NYC night
  ctx.fillStyle = "#5c422c";
  ctx.fillRect(12, 32, 52, 56);
  ctx.fillStyle = "#101d32";
  ctx.fillRect(15, 35, 46, 48);
  // Moon & stars outside
  ctx.fillStyle = "#f4e6a8";
  ctx.fillRect(22, 41, 5, 5);
  ctx.fillStyle = "#101d32";
  ctx.fillRect(24, 40, 4, 4);
  ctx.fillStyle = "#d9e6f5";
  ctx.fillRect(46, 43, 1, 1);
  ctx.fillRect(53, 52, 1, 1);
  ctx.fillRect(26, 62, 1, 1);
  // Distant building silhouettes outside
  ctx.fillStyle = "#1e2f47";
  ctx.fillRect(15, 67, 14, 16);
  ctx.fillRect(31, 61, 15, 22);
  ctx.fillRect(48, 69, 13, 14);
  ctx.fillStyle = "#e8c86b";
  ctx.fillRect(19, 71, 2, 2);
  ctx.fillRect(36, 66, 2, 2);
  ctx.fillRect(41, 72, 2, 2);
  // Venetian blinds & window mullions
  ctx.fillStyle = "#e8dfc2";
  ctx.fillRect(15, 35, 46, 6);
  ctx.fillStyle = "#cfc3a1";
  ctx.fillRect(15, 37, 46, 1);
  ctx.fillRect(15, 39, 46, 1);
  ctx.fillStyle = "#d9ccb0";
  ctx.fillRect(37, 35, 2, 48);
  ctx.fillRect(15, 58, 46, 2);
  // Sill + potted plant
  ctx.fillStyle = "#b88959";
  ctx.fillRect(10, 86, 56, 3);
  ctx.fillStyle = "#5c3b21";
  ctx.fillRect(10, 89, 56, 1);
  ctx.fillStyle = "#b35b3f";
  ctx.fillRect(50, 81, 6, 5);
  ctx.fillStyle = "#4c8f4b";
  ctx.fillRect(51, 77, 4, 4);
  ctx.fillRect(49, 79, 2, 2);
  ctx.fillRect(55, 78, 2, 2);

  // Alphabet banner above chalkboard
  ctx.fillStyle = "#f4eed8";
  ctx.fillRect(80, 23, 108, 10);
  ctx.fillStyle = "#8a6d4b";
  ctx.fillRect(80, 23, 108, 1);
  ctx.fillRect(80, 32, 108, 1);
  const bannerColors = ["#d45d5d", "#4f86b8", "#589c5b", "#d9a441"];
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = bannerColors[i % bannerColors.length];
    ctx.fillRect(84 + i * 9, 26, 5, 4);
  }

  // Wall clock
  const clockX = 193;
  const clockY = 25;
  ctx.fillStyle = "#2b303d";
  ctx.fillRect(clockX + 2, clockY, 8, 12);
  ctx.fillRect(clockX, clockY + 2, 12, 8);
  ctx.fillStyle = "#f7f3e3";
  ctx.fillRect(clockX + 2, clockY + 2, 8, 8);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(clockX + 5, clockY + 3, 1, 4);
  ctx.fillRect(clockX + 5, clockY + 6, 3, 1);

  // Main chalkboard with wooden frame & chalk tray
  ctx.fillStyle = "#6e472b";
  ctx.fillRect(74, 38, 114, 48);
  ctx.fillStyle = "#8f5e39";
  ctx.fillRect(75, 39, 112, 46);
  ctx.fillStyle = "#244a3f";
  ctx.fillRect(78, 42, 106, 40);
  // Chalkboard writing & doodles
  ctx.fillStyle = "rgba(235, 240, 222, 0.75)";
  ctx.fillRect(85, 48, 28, 2);
  ctx.fillRect(85, 54, 40, 2);
  ctx.fillRect(85, 60, 22, 2);
  ctx.fillRect(85, 68, 34, 2);
  // Simple chalk triangle + graph on right side
  ctx.fillRect(142, 50, 2, 20);
  ctx.fillRect(142, 68, 24, 2);
  ctx.fillStyle = "#f2d06b";
  ctx.fillRect(146, 62, 4, 2);
  ctx.fillRect(150, 58, 5, 2);
  ctx.fillRect(155, 54, 6, 2);
  // Chalk tray + chalk sticks + eraser
  ctx.fillStyle = "#6e472b";
  ctx.fillRect(73, 86, 116, 3);
  ctx.fillStyle = "#f4f2ea";
  ctx.fillRect(94, 84, 5, 2);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(102, 84, 4, 2);
  ctx.fillStyle = "#343b4a";
  ctx.fillRect(154, 83, 9, 3);
  ctx.fillStyle = "#855939";
  ctx.fillRect(154, 82, 9, 1);

  // Cork bulletin board with pinned notes
  ctx.fillStyle = "#6e472b";
  ctx.fillRect(200, 42, 40, 34);
  ctx.fillStyle = "#b58252";
  ctx.fillRect(202, 44, 36, 30);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(206, 48, 10, 11);
  ctx.fillStyle = "#f4f1de";
  ctx.fillRect(219, 47, 14, 12);
  ctx.fillStyle = "#a9d6e5";
  ctx.fillRect(207, 62, 11, 9);
  ctx.fillStyle = "#e8928e";
  ctx.fillRect(222, 61, 12, 10);
  // Pushpins
  ctx.fillStyle = "#d64545";
  ctx.fillRect(210, 48, 2, 2);
  ctx.fillRect(225, 47, 2, 2);
  ctx.fillRect(211, 62, 2, 2);
  ctx.fillRect(227, 61, 2, 2);

  // Classroom lockers (positioned cleanly to the left of the exit door)
  ctx.fillStyle = "#3d4e63";
  ctx.fillRect(245, 54, 40, 106);
  for (let i = 0; i < 3; i++) {
    const lx = 247 + i * 12;
    ctx.fillStyle = "#5c7491";
    ctx.fillRect(lx, 56, 11, 102);
    ctx.fillStyle = "#7690ad";
    ctx.fillRect(lx, 56, 11, 2);
    // Locker vents
    ctx.fillStyle = "#2b3847";
    ctx.fillRect(lx + 2, 62, 7, 1);
    ctx.fillRect(lx + 2, 65, 7, 1);
    ctx.fillRect(lx + 2, 68, 7, 1);
    // Handle & number plate
    ctx.fillStyle = "#d4dbe3";
    ctx.fillRect(lx + 8, 98, 2, 6);
    ctx.fillRect(lx + 4, 74, 3, 2);
  }
}

function drawSchoolClassroomProps() {
  // Lower platforms (y: 132) -> full floor-standing school desks + tucked chairs
  const standingDesks = [
    { x: 924, y: 132, w: 46, item: "apple" },
    { x: 1060, y: 132, w: 48, item: "book" },
  ];
  for (const desk of standingDesks) {
    const x = Math.round(desk.x - cameraX);
    // Steel/wood legs reaching down to the floor (y: 160)
    ctx.fillStyle = "#343d4d";
    ctx.fillRect(x + 4, desk.y + 8, 3, 20);
    ctx.fillRect(x + desk.w - 7, desk.y + 8, 3, 20);
    // Feet & under-desk book cubby
    ctx.fillStyle = "#1f2530";
    ctx.fillRect(x + 3, 158, 5, 2);
    ctx.fillRect(x + desk.w - 8, 158, 5, 2);
    ctx.fillStyle = "#6e472b";
    ctx.fillRect(x + 7, desk.y + 8, desk.w - 14, 5);
    ctx.fillStyle = "#4b301c";
    ctx.fillRect(x + 9, desk.y + 9, desk.w - 18, 3);

    // Small classroom chair tucked beside/behind the desk
    const chairX = x + Math.floor(desk.w / 2) - 6;
    ctx.fillStyle = "#343d4d";
    ctx.fillRect(chairX, 146, 2, 14);
    ctx.fillRect(chairX + 10, 146, 2, 14);
    ctx.fillStyle = "#b57a45";
    ctx.fillRect(chairX - 1, 145, 14, 3);
    ctx.fillRect(chairX + 1, 136, 10, 5);

    // Desk accessories
    if (desk.item === "apple") {
      // Notebook + pencil + apple
      ctx.fillStyle = "#f2efe4";
      ctx.fillRect(x + 8, desk.y - 2, 10, 2);
      ctx.fillStyle = "#4d84b8";
      ctx.fillRect(x + 8, desk.y - 1, 10, 1);
      ctx.fillStyle = "#d94343";
      ctx.fillRect(x + 34, desk.y - 4, 4, 4);
      ctx.fillStyle = "#5ba658";
      ctx.fillRect(x + 36, desk.y - 5, 2, 1);
    } else {
      // Stacked textbooks
      ctx.fillStyle = "#3b6e9c";
      ctx.fillRect(x + 30, desk.y - 3, 11, 3);
      ctx.fillStyle = "#d95d5d";
      ctx.fillRect(x + 31, desk.y - 6, 9, 3);
      ctx.fillStyle = "#f4d35e";
      ctx.fillRect(x + 10, desk.y - 1, 7, 1);
    }
  }

  // Higher platforms (y: 116) -> wall-mounted bookshelves with brackets & books
  const wallShelves = [
    { x: 990, y: 116, w: 48, side: "right" },
    { x: 1130, y: 116, w: 54, side: "left" },
  ];
  for (const shelf of wallShelves) {
    const x = Math.round(shelf.x - cameraX);
    // Wall brackets
    ctx.fillStyle = "#2b3342";
    ctx.fillRect(x + 5, shelf.y + 8, 3, 7);
    ctx.fillRect(x + 5, shelf.y + 8, 6, 2);
    ctx.fillRect(x + shelf.w - 8, shelf.y + 8, 3, 7);
    ctx.fillRect(x + shelf.w - 11, shelf.y + 8, 6, 2);

    // Standing pixel-art books on shelf edge
    const bookX = shelf.side === "right" ? x + shelf.w - 14 : x + 4;
    ctx.fillStyle = "#c94c4c";
    ctx.fillRect(bookX, shelf.y - 6, 3, 6);
    ctx.fillStyle = "#4d86b8";
    ctx.fillRect(bookX + 3, shelf.y - 7, 3, 7);
    ctx.fillStyle = "#5aa35e";
    ctx.fillRect(bookX + 6, shelf.y - 5, 3, 5);
  }

  // Classroom flag mounted on wall bracket
  const flagX = 189;
  const flagY = 92;
  ctx.fillStyle = "#8f613b";
  ctx.fillRect(flagX - 1, flagY + 21, 4, 4);
  ctx.fillStyle = "#e7dfc8";
  ctx.fillRect(flagX, flagY, 2, 22);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(flagX, flagY - 2, 2, 2);
  ctx.fillStyle = "#f1ece0";
  ctx.fillRect(flagX + 2, flagY + 1, 21, 12);
  ctx.fillStyle = "#ba4d50";
  for (let stripe = 0; stripe < 6; stripe++) {
    ctx.fillRect(flagX + 2, flagY + 1 + stripe * 2, 21, 1);
  }
  ctx.fillStyle = "#49648b";
  ctx.fillRect(flagX + 2, flagY + 1, 8, 6);
}

function drawCityBackground() {
  drawCityLayer(
    0.1,
    137,
    [15, 24, 18, 29, 21, 17, 26, 13],
    "#bd936b",
    "#dcc39a",
  );
  drawCityLayer(
    0.22,
    151,
    [24, 35, 28, 41, 20, 32, 45, 26, 37],
    "#8d6c51",
    "#b79470",
  );
  drawDomeSilhouette(520 - cameraX * 0.33, 150);
}

function drawCityLayer(parallax, baseY, buildingHeights, color, windowColor) {
  const spacing = 42;
  const offset = cameraX * parallax;
  const firstBuilding = Math.floor(offset / spacing) - 1;
  const visibleBuildings = Math.ceil(W / spacing) + 2;
  ctx.fillStyle = color;
  ctx.fillRect(0, baseY, W, H - baseY);

  for (let i = firstBuilding; i <= firstBuilding + visibleBuildings; i++) {
    const variant = (i % buildingHeights.length + buildingHeights.length) % buildingHeights.length;
    const x = Math.floor(i * spacing - offset);
    const width = 32 + variant % 7;
    const top = baseY - buildingHeights[variant];
    ctx.fillStyle = color;
    ctx.fillRect(x, top, width, H - top);
    ctx.fillRect(x + 5, top - 3, width - 10, 3);
    if (variant % 3 === 1) {
      ctx.fillRect(x + Math.floor(width / 2) - 3, top - 7, 6, 4);
    }

    ctx.fillStyle = windowColor;
    for (let windowY = top + 7; windowY < baseY - 5; windowY += 10) {
      for (let windowX = x + 7; windowX < x + width - 4; windowX += 10) {
        ctx.fillRect(windowX, windowY, 2, 3);
      }
    }
  }
}

function drawDomeSilhouette(worldX, baseY) {
  const x = Math.round(worldX);
  ctx.fillStyle = "#76513d";
  ctx.fillRect(x + 67, baseY - 103, 2, 11);
  ctx.fillRect(x + 65, baseY - 107, 6, 4);
  ctx.fillRect(x + 66, baseY - 111, 4, 4);
  ctx.fillRect(x + 62, baseY - 92, 12, 4);
  ctx.fillRect(x + 56, baseY - 88, 24, 4);
  ctx.fillRect(x + 48, baseY - 84, 40, 5);
  ctx.fillRect(x + 40, baseY - 79, 56, 5);
  ctx.fillRect(x + 32, baseY - 74, 72, 6);
  ctx.fillRect(x + 24, baseY - 68, 88, 6);
  ctx.fillRect(x + 18, baseY - 62, 100, 7);
  ctx.fillRect(x + 14, baseY - 55, 108, 8);
  ctx.fillRect(x + 12, baseY - 47, 112, 8);
  ctx.fillRect(x + 12, baseY - 39, 112, 6);
  ctx.fillRect(x + 24, baseY - 34, 88, 3);
  ctx.fillRect(x + 27, baseY - 31, 82, 14);
  ctx.fillRect(x + 18, baseY - 18, 100, 5);
  ctx.fillRect(x + 8, baseY - 13, 120, H - baseY + 13);
}

function cloudScreenX(base, speed) {
  const span = W + 60;
  const position = base - cameraX * 0.12 - backgroundTime * speed;
  return ((position + 20) % span + span) % span - 20;
}

function drawCloud(x, y) {
  ctx.fillRect(Math.floor(x), y, 26, 5);
  ctx.fillRect(Math.floor(x + 5), y - 4, 12, 4);
  ctx.fillRect(Math.floor(x + 20), y - 2, 14, 6);
}

function drawPlatform(p) {
  const x = Math.round(p.x - cameraX);
  if (activeLevelIndex === 1 && secretRoomActive && p.h <= 10) {
    // Classroom desks & wall shelves
    ctx.fillStyle = "#2b1b10";
    ctx.fillRect(x, p.y, p.w, p.h);
    ctx.fillStyle = "#c9904e";
    ctx.fillRect(x + 1, p.y + 1, p.w - 2, p.h - 2);
    ctx.fillStyle = "#ecc27e";
    ctx.fillRect(x + 1, p.y + 1, p.w - 2, 2);
    ctx.fillStyle = "#8a582e";
    ctx.fillRect(x + 1, p.y + p.h - 3, p.w - 2, 2);
    return;
  }

  const texture = activeLevelIndex === 1
    ? secretRoomActive ? schoolPlatformTexture : newYorkPlatformTexture
    : platformTexture;
  if (!texture.complete || texture.naturalWidth === 0) {
    ctx.fillStyle = activeLevelIndex === 1 ? "#56616d" : colors.dirt;
    ctx.fillRect(x, p.y, p.w, p.h);
    return;
  }

  let offsetY = 0;
  while (offsetY < p.h) {
    const sourceY = offsetY === 0 ? 0 : Math.min(4, texture.naturalHeight - 1);
    const tileHeight = Math.min(p.h - offsetY, texture.naturalHeight - sourceY);
    for (let offsetX = 0; offsetX < p.w; offsetX += texture.naturalWidth) {
      const tileWidth = Math.min(texture.naturalWidth, p.w - offsetX);
      ctx.drawImage(
        texture,
        0, sourceY, tileWidth, tileHeight,
        x + offsetX, p.y + offsetY, tileWidth, tileHeight,
      );
    }
    offsetY += tileHeight;
  }
}

function drawBlock(block) {
  if (!block.revealed) return;
  const x = Math.round(block.x - cameraX);
  const y = Math.round(block.y);
  const w = block.w;
  const h = block.h;
  const isLifeBlock = block.type === "life";

  ctx.fillStyle = "#20233a";
  ctx.fillRect(x, y, w, h);

  if (isLifeBlock) {
    ctx.fillStyle = "#3a7347";
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = "#9be06c";
    ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillRect(x + 1, y + 1, 1, h - 2);
    ctx.fillStyle = "#224532";
    ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    ctx.fillRect(x + w - 2, y + 1, 1, h - 2);

    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x + 2, y + 2, 1, 1);
    ctx.fillRect(x + w - 3, y + 2, 1, 1);
    ctx.fillRect(x + 2, y + h - 3, 1, 1);
    ctx.fillRect(x + w - 3, y + h - 3, 1, 1);

    const hx = x + Math.floor((w - 7) / 2);
    const hy = y + Math.floor((h - 6) / 2);
    ctx.fillStyle = "#224532";
    ctx.fillRect(hx + 2, hy + 1, 2, 1);
    ctx.fillRect(hx + 5, hy + 1, 2, 1);
    ctx.fillRect(hx + 1, hy + 2, 7, 2);
    ctx.fillRect(hx + 2, hy + 4, 5, 1);
    ctx.fillRect(hx + 3, hy + 5, 3, 1);
    ctx.fillRect(hx + 4, hy + 6, 1, 1);

    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(hx + 1, hy, 2, 1);
    ctx.fillRect(hx + 4, hy, 2, 1);
    ctx.fillRect(hx, hy + 1, 7, 2);
    ctx.fillRect(hx + 1, hy + 3, 5, 1);
    ctx.fillRect(hx + 2, hy + 4, 3, 1);
    ctx.fillRect(hx + 3, hy + 5, 1, 1);

    ctx.fillStyle = "#fff3b0";
    ctx.fillRect(hx + 1, hy + 1, 1, 1);
    return;
  }

  ctx.fillStyle = "#b86a3a";
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = "#e8a864";
  ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillStyle = "#783d27";
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  ctx.fillRect(x + w - 2, y + 1, 1, h - 2);

  const midY = y + Math.floor(h / 2) - 1;
  ctx.fillStyle = "#d98c4e";
  ctx.fillRect(x + 2, midY + 1, w - 4, 1);
  ctx.fillRect(x + Math.floor(w / 2), y + 2, 1, midY - (y + 2));
  ctx.fillRect(x + 4, midY + 2, 1, h - 3 - (midY + 1 - y));
  ctx.fillRect(x + w - 3, midY + 2, 1, h - 3 - (midY + 1 - y));

  ctx.fillStyle = "#5e2f20";
  ctx.fillRect(x + 1, midY, w - 2, 1);
  ctx.fillRect(x + Math.floor(w / 2) - 1, y + 2, 1, midY - (y + 2));
  ctx.fillRect(x + 3, midY + 1, 1, h - 2 - (midY + 1 - y));
  ctx.fillRect(x + w - 4, midY + 1, 1, h - 2 - (midY + 1 - y));
}

function drawFlowers() {
  for (const flower of flowers) {
    const x = Math.round(flower.x - cameraX);
    const y = flower.y;
    const animation = floraAnimations && floraAnimations.flowers[flower.variant];
    if (animation) {
      drawPixiTexture(animation.texture, x - 8, y - 16, 16, 16);
      continue;
    }
    ctx.fillStyle = "#3d814e";
    ctx.fillRect(x, y - 5, 1, 5);
    ctx.fillRect(x - 1, y - 3, 2, 1);
    ctx.fillStyle = flowerColors[flower.variant];
    ctx.fillRect(x - 2, y - 8, 2, 2);
    ctx.fillRect(x + 1, y - 8, 2, 2);
    ctx.fillRect(x - 1, y - 10, 2, 2);
    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x, y - 7, 1, 1);
  }
}

function drawBush(bush) {
  const x = Math.round(bush.x - cameraX);
  const y = bush.y;
  const texture = floraAnimations && floraAnimations.bushes[bush.variant];
  if (texture) {
    drawPixiTexture(texture, x - 2, y - 16, 16, 16);
    return;
  }
  ctx.fillStyle = "#28543d";
  ctx.fillRect(x, y - 4, 12, 4);

  if (bush.variant === 0) {
    ctx.fillRect(x + 2, y - 7, 8, 4);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 1, y - 4, 9, 2);
    ctx.fillRect(x + 4, y - 6, 4, 2);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 2, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 6, 2, 1);
  } else if (bush.variant === 1) {
    ctx.fillRect(x + 2, y - 8, 8, 5);
    ctx.fillRect(x + 4, y - 10, 4, 3);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 1, y - 4, 10, 2);
    ctx.fillRect(x + 3, y - 7, 6, 3);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 3, y - 7, 2, 2);
    ctx.fillRect(x + 6, y - 9, 2, 2);
  } else {
    ctx.fillRect(x + 1, y - 6, 10, 6);
    ctx.fillRect(x + 4, y - 9, 5, 5);
    ctx.fillStyle = "#4b8b51";
    ctx.fillRect(x + 2, y - 5, 9, 2);
    ctx.fillRect(x + 5, y - 8, 4, 3);
    ctx.fillStyle = "#86ba57";
    ctx.fillRect(x + 3, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 8, 2, 1);
  }
}

function drawCityProp(prop) {
  const x = Math.round(prop.x - cameraX);
  const y = prop.y;
  if (x < -24 || x > W + 24) return;

  if (prop.type === "streetlight") {
    ctx.fillStyle = "rgba(244, 211, 94, 0.16)";
    ctx.fillRect(x + 3, y - 32, 6, 5);
    ctx.fillStyle = "rgba(244, 211, 94, 0.08)";
    ctx.fillRect(x + 2, y - 27, 8, 12);
    ctx.fillRect(x, y - 15, 12, 15);
    ctx.fillStyle = "#1f2b3a";
    ctx.fillRect(x - 1, y - 3, 4, 3);
    ctx.fillStyle = "#2c3b4d";
    ctx.fillRect(x, y - 34, 2, 34);
    ctx.fillRect(x + 1, y - 35, 5, 2);
    ctx.fillRect(x + 5, y - 34, 2, 2);
    ctx.fillStyle = "#4c6178";
    ctx.fillRect(x + 4, y - 32, 4, 2);
    ctx.fillStyle = "#fff0a8";
    ctx.fillRect(x + 5, y - 31, 2, 2);
    return;
  }

  if (prop.type === "trashcan") {
    ctx.fillStyle = "#3e574a";
    ctx.fillRect(x, y - 8, 8, 8);
    ctx.fillStyle = "#2b3f35";
    ctx.fillRect(x + 2, y - 7, 1, 6);
    ctx.fillRect(x + 5, y - 7, 1, 6);
    ctx.fillStyle = "#597565";
    ctx.fillRect(x - 1, y - 9, 10, 2);
    ctx.fillRect(x + 2, y - 10, 4, 1);
    return;
  }

  if (prop.type === "trashbag") {
    ctx.fillStyle = "#1d2433";
    ctx.fillRect(x, y - 4, 7, 4);
    ctx.fillRect(x + 1, y - 5, 5, 1);
    ctx.fillStyle = "#2f3b52";
    ctx.fillRect(x + 3, y - 6, 2, 1);
    ctx.fillStyle = "#37445c";
    ctx.fillRect(x + 2, y - 3, 2, 1);
    return;
  }

  if (prop.type === "hydrant") {
    ctx.fillStyle = "#9c3b3b";
    ctx.fillRect(x + 1, y - 7, 4, 7);
    ctx.fillRect(x, y - 2, 6, 2);
    ctx.fillStyle = "#782b2b";
    ctx.fillRect(x, y - 6, 1, 2);
    ctx.fillRect(x + 5, y - 6, 1, 2);
    ctx.fillStyle = "#c7544c";
    ctx.fillRect(x + 1, y - 8, 4, 1);
    ctx.fillRect(x + 2, y - 9, 2, 1);
    ctx.fillRect(x + 2, y - 6, 1, 4);
    return;
  }

  if (prop.type === "acunit") {
    ctx.fillStyle = "#47586b";
    ctx.fillRect(x, y - 7, 11, 7);
    ctx.fillStyle = "#6b7f94";
    ctx.fillRect(x, y - 7, 11, 1);
    ctx.fillStyle = "#2e3b4a";
    ctx.fillRect(x + 10, y - 6, 1, 6);
    ctx.fillStyle = "#253140";
    ctx.fillRect(x + 2, y - 5, 4, 4);
    ctx.fillRect(x + 7, y - 5, 2, 1);
    ctx.fillRect(x + 7, y - 3, 2, 1);
    ctx.fillStyle = "#5c7085";
    ctx.fillRect(x + 3, y - 4, 2, 2);
    return;
  }

  if (prop.type === "litter") {
    if (prop.variant === 0) {
      ctx.fillStyle = "#98a7b8";
      ctx.fillRect(x, y - 2, 2, 2);
      ctx.fillStyle = "#6d7d91";
      ctx.fillRect(x + 1, y - 1, 1, 1);
      ctx.fillStyle = "#597565";
      ctx.fillRect(x + 5, y - 1, 2, 1);
    } else if (prop.variant === 1) {
      ctx.fillStyle = "#7f93a8";
      ctx.fillRect(x, y - 2, 3, 2);
      ctx.fillStyle = "#b4c4d4";
      ctx.fillRect(x + 1, y - 2, 1, 1);
      ctx.fillStyle = "#8c6d5c";
      ctx.fillRect(x + 6, y - 1, 2, 1);
    } else {
      ctx.fillStyle = "#a39882";
      ctx.fillRect(x, y - 1, 4, 1);
      ctx.fillStyle = "#7d7463";
      ctx.fillRect(x + 1, y - 2, 2, 1);
      ctx.fillStyle = "#5e7a69";
      ctx.fillRect(x + 7, y - 1, 1, 1);
    }
  }
}

function drawElectricCableFloor() {
  if (activeLevelIndex !== 1 || secretRoomActive || !level.cableFloorY) return;
  const topY = level.cableFloorY - 2;
  ctx.fillStyle = "#0b0f1c";
  ctx.fillRect(0, topY, W, H - topY);

  // Two sagging live cables across the bottom trench
  const step = 4;
  const worldStart = Math.floor(cameraX / step) * step;
  for (let wx = worldStart; wx <= cameraX + W + step; wx += step) {
    const sx = Math.round(wx - cameraX);
    const waveA = Math.round(Math.sin(wx * 0.08) * 1.2);
    const waveB = Math.round(Math.cos(wx * 0.11 + 1.2) * 1.2);
    ctx.fillStyle = "#222b40";
    ctx.fillRect(sx, topY + 2 + waveA, step, 2);
    ctx.fillStyle = "#323f5c";
    ctx.fillRect(sx, topY + 5 + waveB, step, 2);

    // Exposed copper wire sections every 32px
    const mod = ((wx % 32) + 32) % 32;
    if (mod === 8 || mod === 12) {
      ctx.fillStyle = "#d97736";
      ctx.fillRect(sx, topY + 2 + waveA, 3, 2);
      ctx.fillStyle = "#f4a261";
      ctx.fillRect(sx + 1, topY + 1 + waveA, 1, 1);
    }
    if (mod === 20 || mod === 24) {
      ctx.fillStyle = "#d97736";
      ctx.fillRect(sx, topY + 5 + waveB, 3, 2);
    }

    // Animated electric sparks and arcs
    if (mod === 12) {
      const tick = Math.floor(backgroundTime * 14 + wx * 0.1) % 7;
      if (tick === 0 || tick === 3) {
        ctx.fillStyle = "#63e6ff";
        ctx.fillRect(sx - 1, topY + waveA, 2, 2);
        ctx.fillRect(sx + 2, topY - 2 + waveA, 1, 2);
        ctx.fillStyle = "#fff5a8";
        ctx.fillRect(sx + 1, topY + 1 + waveA, 2, 1);
      } else if (tick === 5) {
        ctx.fillStyle = "#fff5a8";
        ctx.fillRect(sx, topY - 1, 1, 4);
        ctx.fillStyle = "#63e6ff";
        ctx.fillRect(sx + 1, topY + 2, 2, 2);
      }
    }
  }
}

function drawBrokenGlass(glass) {
  const x = Math.round(glass.x - cameraX);
  const y = glass.y;
  if (x + glass.w < -4 || x > W + 4) return;

  ctx.fillStyle = "#26384a";
  ctx.fillRect(x, y - 1, glass.w, 1);

  let offset = 0;
  let idx = 0;
  while (offset < glass.w) {
    const spikeH = idx % 3 === 1 ? 5 : idx % 2 === 0 ? 4 : 3;
    const spikeW = Math.min(3, glass.w - offset);
    if (spikeW >= 2) {
      ctx.fillStyle = "#4d869e";
      ctx.fillRect(x + offset, y - spikeH + 2, spikeW, spikeH - 2);
      ctx.fillStyle = "#a3e4f7";
      ctx.fillRect(x + offset, y - spikeH + 1, Math.max(1, spikeW - 1), spikeH - 2);
      ctx.fillStyle = "#e8fbff";
      ctx.fillRect(x + offset, y - spikeH, 1, Math.max(1, spikeH - 2));
    } else {
      ctx.fillStyle = "#a3e4f7";
      ctx.fillRect(x + offset, y - 3, 1, 3);
    }
    offset += 3;
    idx++;
  }
}

function drawSteamVent(vent) {
  const x = Math.round(vent.x - cameraX);
  const y = vent.y;
  if (x + vent.w < -16 || x > W + 16) return;

  const ventState = getSteamVentState(vent);
  const rattle = ventState.warning ? Math.round(Math.sin(elapsed * 45)) : 0;

  // Subway grate base
  ctx.fillStyle = "#242c38";
  ctx.fillRect(x - 1, y - 2 + rattle, vent.w + 2, 8);
  ctx.fillStyle = "#4e5d70";
  ctx.fillRect(x, y - 2 + rattle, vent.w, 2);
  ctx.fillStyle = "#161c26";
  for (let gx = x + 2; gx < x + vent.w - 1; gx += 3) {
    ctx.fillRect(gx, y - 1 + rattle, 1, 5);
  }

  if (ventState.status === "idle") {
    const wispY = y - 4 - Math.floor((backgroundTime * 10 + vent.x) % 7);
    ctx.fillStyle = "rgba(210, 226, 240, 0.35)";
    ctx.fillRect(x + 4, wispY, 2, 2);
    ctx.fillRect(x + vent.w - 5, wispY - 2, 1, 2);
    return;
  }

  if (ventState.warning) {
    // Low warning steam puffs & subtle orange heat warning on the grate
    ctx.fillStyle = "#f4a261";
    ctx.fillRect(x + 2, y - 1, vent.w - 4, 1);
    const puffHeight = 7 + Math.round(ventState.progress * 9);
    for (let i = 0; i < 4; i++) {
      const py = y - 3 - ((backgroundTime * 28 + i * 5) % puffHeight);
      const px = x + 2 + ((i * 3) % Math.max(2, vent.w - 5));
      ctx.fillStyle = "rgba(225, 238, 248, 0.72)";
      ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
    }
    return;
  }

  // Active high-pressure steam column
  const colTop = y - vent.height;
  const bandStep = 6;
  for (let sy = y - 4; sy >= colTop; sy -= bandStep) {
    const heightRatio = (y - sy) / vent.height;
    const sway = Math.round(Math.sin(backgroundTime * 14 + sy * 0.25 + vent.x) * (1 + heightRatio));
    const puffW = Math.max(6, vent.w - Math.round(heightRatio * 4));
    const puffX = x + Math.round((vent.w - puffW) / 2) + sway;

    ctx.fillStyle = heightRatio > 0.8 ? "rgba(182, 206, 224, 0.62)" : "rgba(198, 218, 235, 0.85)";
    ctx.fillRect(puffX - 1, sy - 4, puffW + 2, 6);
    ctx.fillStyle = heightRatio > 0.8 ? "rgba(240, 249, 255, 0.72)" : "#eef7ff";
    ctx.fillRect(puffX + 1, sy - 3, Math.max(3, puffW - 2), 4);
  }
}

function drawCoin(coin) {
  if (coin.collected || coin.visible === false) return;
  const x = Math.round(coin.x - cameraX);
  const y = Math.round(coin.y + Math.sin(elapsed * 5 + coin.x) * 2);
  if (activeLevelIndex === 1) drawMetroToken(x, y);
  else drawCoinShape(x, y);
}

function drawMetroToken(x, y) {
  ctx.fillStyle = "#34495b";
  ctx.fillRect(x - 5, y - 5, 10, 10);
  ctx.fillStyle = "#91afbd";
  ctx.fillRect(x - 4, y - 5, 8, 2);
  ctx.fillRect(x - 5, y - 3, 10, 6);
  ctx.fillRect(x - 4, y + 3, 8, 2);
  ctx.fillStyle = "#f4d36a";
  ctx.fillRect(x - 2, y - 3, 4, 6);
  ctx.fillRect(x - 3, y - 1, 6, 2);
  ctx.fillStyle = "#fff1bd";
  ctx.fillRect(x - 1, y - 2, 2, 4);
}

function drawCoinShape(x, y) {
  if (coinTexture.complete && coinTexture.naturalWidth > 0) {
    ctx.drawImage(coinTexture, x - 5, y - 6, 10, 12);
  } else {
    ctx.fillStyle = "#8c4f1b";
    ctx.fillRect(x - 2, y - 6, 4, 1);
    ctx.fillRect(x - 4, y - 5, 8, 2);
    ctx.fillRect(x - 5, y - 3, 10, 6);
    ctx.fillRect(x - 4, y + 3, 8, 2);
    ctx.fillRect(x - 2, y + 5, 4, 1);
    ctx.fillStyle = "#d98923";
    ctx.fillRect(x - 3, y - 4, 6, 8);
    ctx.fillRect(x - 4, y - 2, 8, 4);
    ctx.fillStyle = "#ffdc65";
    ctx.fillRect(x - 2, y - 4, 2, 2);
    ctx.fillRect(x - 3, y - 1, 1, 3);
    ctx.fillStyle = "#a65c1b";
    ctx.fillRect(x, y - 2, 2, 1);
    ctx.fillRect(x - 1, y - 1, 1, 3);
    ctx.fillRect(x, y + 2, 2, 1);
  }
}

function drawBillStack(bill) {
  if (bill.collected) return;
  const x = Math.round(bill.x - cameraX);
  const y = Math.round(bill.y + Math.sin(elapsed * 4 + bill.x) * 1.5);
  ctx.fillStyle = "#24583d";
  ctx.fillRect(x - 5, y - 3, 10, 7);
  ctx.fillStyle = "#4b9d68";
  ctx.fillRect(x - 4, y - 4, 9, 6);
  ctx.fillStyle = "#cde6a0";
  ctx.fillRect(x - 2, y - 2, 5, 2);
  ctx.fillStyle = "#dfc66e";
  ctx.fillRect(x - 5, y + 2, 10, 1);
}

function drawBlackDrop(drop) {
  if (drop.collected) return;
  const x = Math.round(drop.x - cameraX);
  const y = Math.round(drop.y + Math.sin(elapsed * 4 + drop.x) * 1.5);
  ctx.fillStyle = "#090d14";
  ctx.fillRect(x - 1, y - 4, 2, 1);
  ctx.fillRect(x - 2, y - 3, 4, 2);
  ctx.fillRect(x - 4, y - 1, 8, 3);
  ctx.fillRect(x - 3, y + 2, 6, 2);
  ctx.fillStyle = "#252c35";
  ctx.fillRect(x - 2, y - 1, 4, 3);
  ctx.fillStyle = "#8d9aa6";
  ctx.fillRect(x - 2, y - 2, 1, 1);
}

function drawEnemy(enemy) {
  if (activeLevelIndex === 1) {
    drawArmedEnemy(enemy);
    return;
  }

  const x = Math.round(enemy.x - cameraX);
  const walking = state === "playing" && !secretRoomActive && !enemy.dying;
  const walkFrame = walking && enemyWalkAnimation;
  const bob = enemy.dying || walkFrame
    ? 0
    : Math.round(Math.sin(backgroundTime * 9 + enemy.min) * 1);
  const y = Math.round(enemy.y - 2 + bob);
  const activeTexture = walkFrame ? enemyWalkAnimation.texture : null;
  const activeSpriteReady = Boolean(activeTexture) ||
    (enemySprite.complete && enemySprite.naturalWidth > 0);
  ctx.save();
  if (enemy.dying) {
    ctx.translate(x + 6, y + 7);
    ctx.rotate(Math.PI);
    ctx.translate(-x - 6, -y - 7);
  } else if (activeSpriteReady && enemy.dir < 0) {
    ctx.translate(x + 6, y + 7);
    ctx.scale(-1, 1);
    ctx.translate(-x - 6, -y - 7);
  }
  if (activeSpriteReady) {
    if (activeTexture) drawPixiTexture(activeTexture, x, y, 12, 14);
    else ctx.drawImage(enemySprite, x, y, 12, 14);
  } else {
    ctx.fillStyle = "#3a2b42";
    ctx.fillRect(x + 1, y + 3, 10, 9);
    ctx.fillStyle = "#9b4a69";
    ctx.fillRect(x + 3, y, 6, 10);
    ctx.fillStyle = "#f1eccd";
    ctx.fillRect(x + (enemy.dir > 0 ? 7 : 3), y + 2, 3, 3);
    ctx.fillStyle = "#20233a";
    ctx.fillRect(x + (enemy.dir > 0 ? 8 : 3), y + 3, 1, 2);
    ctx.fillRect(x + 2, y + 12, 3, 2);
    ctx.fillRect(x + 8, y + 12, 3, 2);
  }
  ctx.restore();
}

function drawArmedEnemy(enemy) {
  const x = Math.round(enemy.x - cameraX);
  const y = Math.round(enemy.y - 2);

  // Identificar variante
  const isPoli = enemy.variant === "white";

  // Sprite correspondiente
  const sprite = isPoli
    ? poliSprite
    : villeroSprite;

  // Animación correspondiente
  const animation = isPoli
    ? poliWalkAnimation
    : villeroWalkAnimation;

  const walking =
    state === "playing" &&
    !enemy.dying;

  const activeTexture =
    walking && animation
      ? animation.texture
      : null;

  const spriteReady =
    sprite.complete &&
    sprite.naturalWidth > 0;

  ctx.save();

  // Girar enemigo cuando muere
  if (enemy.dying) {
    ctx.translate(x + 6, y + 7);
    ctx.rotate(Math.PI);
    ctx.translate(-x - 6, -y - 7);
  }

  // Girar según dirección
  else {
  const shouldFlip = isPoli
    ? enemy.dir < 0
    : enemy.dir > 0;

  if (shouldFlip) {
    ctx.translate(x + 6, y + 7);
    ctx.scale(-1, 1);
    ctx.translate(-x - 6, -y - 7);
  }
}

  // Dibujar animación
  if (activeTexture) {
    drawPixiTexture(
      activeTexture,
      x,
      y,
      12,
      14
    );
  }

  // Dibujar sprite estático
  else if (spriteReady) {
    ctx.drawImage(
      sprite,
      x,
      y,
      12,
      14
    );
  }

  ctx.restore();
}

function drawEnemyBullets() {
  for (const bullet of enemyBullets) {
    const x = Math.round(bullet.x - cameraX);
    const y = Math.round(bullet.y);
    ctx.fillStyle = "#f3d16b";
    ctx.fillRect(x, y, bullet.w, bullet.h);
    ctx.fillStyle = "#fff2bd";
    ctx.fillRect(x + 1, y, Math.max(1, bullet.w - 2), 1);
  }
}

function drawSecretCollectionMessage() {
  if (player.secretBills !== secretRoom.bills.length) return;
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 9px Arial, Helvetica, sans-serif";
  drawOutlinedText(
    activeLevelIndex === 1
      ? "Make America Great Again! (taking possession of everything)"
      : "¡Tranquilo! esas riquezas se te fueron prometidas hace 3.000 años",
    W / 2,
    70,
  );
}

function drawPlayer() {
  const walking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 === 0) return;
  const x = Math.round(player.x - cameraX);
  const bobSpeed = 3.5;
  const bobAmplitude = walking ? 0 : 0.75;
  const y = Math.round(player.y + Math.sin(backgroundTime * bobSpeed) * bobAmplitude);
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const walkAnimation = secretTransformation
    ? secretPlayerWalkAnimation
    : activePlayerIndex === 0 ? playerWalkAnimation : vagoWalkAnimation;
  const walkFrame = walking && walkAnimation;
  const activeTexture = walkFrame ? walkAnimation.texture : null;
  const activeSprite = secretTransformation
    ? secretPlayerSprite
    : activePlayerIndex === 1 ? vagoSprite : playerSprite;
  const activeSpriteReady = Boolean(activeTexture) ||
    (activeSprite.complete && activeSprite.naturalWidth > 0);
  const showSchoolBackpack = secretRoomActive && activeLevelIndex === 1;
  if (showSchoolBackpack) drawSchoolBackpackBack(x, y);
  if (activeSpriteReady) {
    ctx.save();
    if (player.facing < 0) {
      ctx.translate(x + player.w, y);
      ctx.scale(-1, 1);
      if (activeTexture) drawPixiTexture(activeTexture, 0, 0, player.w, player.h);
      else ctx.drawImage(activeSprite, 0, 0, player.w, player.h);
      if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, 3, 6, 6, 7);
      }
    } else {
      if (activeTexture) drawPixiTexture(activeTexture, x, y, player.w, player.h);
      else ctx.drawImage(activeSprite, x, y, player.w, player.h);
      if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
        ctx.drawImage(secretPlayerOverlay, x + 3, y + 6, 6, 7);
      }
    }
    ctx.restore();
    if (showSchoolBackpack) drawSchoolBackpackStraps(x, y);
    return;
  }

  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 2, y + 2, 8, 12);
  ctx.fillStyle = "#e6a66f";
  ctx.fillRect(x + 3, y + 3, 6, 5);
  ctx.fillStyle = "#6e7eb7";
  ctx.fillRect(x + 2, y + 8, 8, 6);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x, y + 8, 3, 4);
  ctx.fillRect(x + 9, y + 8, 3, 4);
  ctx.fillStyle = "#6e7eb7";
  ctx.fillRect(x + 1, y + 8, 2, 2);
  ctx.fillRect(x + 9, y + 8, 2, 2);
  ctx.fillStyle = "#e6a66f";
  ctx.fillRect(x, y + 10, 2, 2);
  ctx.fillRect(x + 10, y + 10, 2, 2);
  ctx.fillStyle = "#d64f67";
  ctx.fillRect(x + (player.facing > 0 ? 7 : 3), y + 4, 2, 2);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 1, y + 14, 4, 2);
  ctx.fillRect(x + 7, y + 14, 4, 2);
  ctx.fillStyle = "#f1eccd";
  ctx.fillRect(x + 2, y, 8, 3);
  ctx.fillRect(x + (player.facing > 0 ? 8 : 1), y + 2, 3, 3);
  if (showSchoolBackpack) drawSchoolBackpackStraps(x, y);
}

function drawSchoolBackpackBack(x, y) {
  const facingRight = player.facing > 0;
  const packX = facingRight ? x - 4 : x + 11;
  const outerX = facingRight ? packX : packX + 3;
  const pocketX = facingRight ? packX - 1 : packX + 2;

  // Top carry loop sticking out above the shoulder
  ctx.fillStyle = "#1c2233";
  ctx.fillRect(packX + 1, y + 5, 3, 2);
  ctx.fillStyle = "#d9c26c";
  ctx.fillRect(packX + 2, y + 5, 1, 1);

  // Dark rounded backpack silhouette behind torso/arm
  ctx.fillStyle = "#1c2233";
  ctx.fillRect(packX + 1, y + 6, 4, 8);
  ctx.fillRect(packX, y + 7, 5, 6);

  // Main red backpack body + top flap highlight + bottom shadow
  ctx.fillStyle = "#cc4135";
  ctx.fillRect(packX + 1, y + 7, 3, 5);
  ctx.fillStyle = "#f06e5e";
  ctx.fillRect(packX + 1, y + 7, 3, 1);
  ctx.fillStyle = "#8d2520";
  ctx.fillRect(packX + 1, y + 12, 3, 1);

  // Lower outer pocket + gold zipper/buckle
  ctx.fillStyle = "#1c2233";
  ctx.fillRect(pocketX, y + 9, 4, 4);
  ctx.fillStyle = "#a83028";
  ctx.fillRect(pocketX + 1, y + 10, 2, 2);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(facingRight ? pocketX + 1 : pocketX + 2, y + 10, 1, 1);
}

function drawSchoolBackpackStraps(x, y) {
  // Shoulder straps worn over the character's shirt (x+3 and x+8)
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x + 3, y + 8, 1, 5);
  ctx.fillRect(x + 8, y + 8, 1, 5);
  ctx.fillStyle = "#cc4135";
  ctx.fillRect(x + 3, y + 8, 1, 2);
  ctx.fillRect(x + 8, y + 8, 1, 2);
  // Strap buckles
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 3, y + 10, 1, 1);
  ctx.fillRect(x + 8, y + 10, 1, 1);
  ctx.fillStyle = "#5c3329";
  ctx.fillRect(x + 3, y + 11, 1, 1);
  ctx.fillRect(x + 8, y + 11, 1, 1);
}

function drawPlayerShield() {
  if (activeLevelIndex !== 1) return;
  const x = Math.round(player.x - cameraX + player.w / 2);
  const y = Math.round(player.y + player.h / 2);

  if (player.shieldFlash > 0) {
    const progress = player.shieldFlash / 0.45;
    const radius = 12 + (1 - progress) * 5;
    ctx.save();
    ctx.globalAlpha = progress * 0.9;
    ctx.strokeStyle = progress > 0.55 ? "#ffffff" : "#6ce7ef";
    ctx.lineWidth = progress > 0.5 ? 2 : 1;
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI / 2) + (1 - progress) * 0.45;
      ctx.beginPath();
      ctx.arc(x, y, radius, start, start + Math.PI * 0.34);
      ctx.stroke();
    }
    ctx.restore();
  } else if (player.shieldCooldown <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#6ce7ef";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const shard of shieldShards) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, shard.life / shard.maxLife);
    ctx.fillStyle = shard.color;
    ctx.fillRect(Math.round(shard.x - cameraX), Math.round(shard.y), shard.size, shard.size);
    ctx.restore();
  }
}

function drawGoal(goal = level.goal) {
  if (activeLevelIndex === 1) {
    if (secretRoomActive) drawSchoolExitDoor(goal);
    else drawSubwayPortal(goal);
    return;
  }

  const x = Math.round(goal.x - cameraX);
  const y = goal.y;
  ctx.fillStyle = "#20233a";
  ctx.fillRect(x - 4, y + 32, 28, 4);
  ctx.fillStyle = "#33254d";
  ctx.fillRect(x + 6, y - 1, 8, 3);
  ctx.fillRect(x + 3, y + 2, 14, 3);
  ctx.fillRect(x + 1, y + 5, 18, 3);
  ctx.fillRect(x - 1, y + 8, 22, 25);
  ctx.fillRect(x - 3, y + 31, 26, 3);

  ctx.fillStyle = "#6d4d8f";
  ctx.fillRect(x + 5, y + 2, 10, 3);
  ctx.fillRect(x + 2, y + 5, 16, 3);
  ctx.fillRect(x, y + 8, 4, 24);
  ctx.fillRect(x + 16, y + 8, 4, 24);
  ctx.fillStyle = "#b58ad4";
  ctx.fillRect(x + 1, y + 10, 1, 19);
  ctx.fillRect(x + 18, y + 10, 1, 19);
  ctx.fillStyle = "#9b77bb";
  ctx.fillRect(x + 4, y + 8, 12, 24);

  ctx.fillStyle = "#211a3d";
  ctx.fillRect(x + 5, y + 10, 10, 20);
  ctx.fillStyle = "#49306e";
  ctx.fillRect(x + 6, y + 11, 8, 18);
  ctx.fillStyle = "#6d4d8f";
  ctx.fillRect(x + 8, y + 12, 4, 16);
  ctx.fillStyle = "#b58ad4";
  ctx.fillRect(x + 9, y + 13, 2, 14);

  const shimmer = Math.floor(elapsed * 6) % 5;
  ctx.fillStyle = "#e8c9ff";
  ctx.fillRect(x + 6, y + 12 + shimmer, 1, 3);
  ctx.fillRect(x + 13, y + 25 - shimmer, 1, 3);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 8, y + 2, 4, 1);
  ctx.fillRect(x + 9, y + 1, 2, 3);
  ctx.fillRect(x + 9, y + 16, 2, 7);
  ctx.fillRect(x + 8, y + 18, 4, 2);
  ctx.fillStyle = "#fff4ad";
  ctx.fillRect(x + 9, y + 17, 1, 4);
  ctx.fillStyle = "#3f3158";
  ctx.fillRect(x + 2, y + 31, 16, 2);
}

function drawSubwayPortal(goal) {
  const x = Math.round(goal.x - cameraX);
  const y = goal.y;
  ctx.fillStyle = "#202d3b";
  ctx.fillRect(x - 4, y - 2, 28, 38);
  ctx.fillStyle = "#438da1";
  ctx.fillRect(x - 2, y, 24, 34);
  ctx.fillStyle = "#e5dca9";
  ctx.fillRect(x, y + 4, 20, 2);
  ctx.fillStyle = "#2f5c79";
  ctx.fillRect(x + 2, y + 8, 16, 24);
  ctx.fillStyle = "#131f2e";
  ctx.fillRect(x + 4, y + 10, 12, 22);
  ctx.fillStyle = "#63d9d0";
  ctx.fillRect(x + 6, y + 12, 8, 18);
  ctx.fillStyle = "#b9f1e8";
  ctx.fillRect(x + 7, y + 13, 1, 15);
  ctx.fillStyle = "#f4d35e";
  ctx.fillRect(x + 5, y + 1, 10, 1);
  ctx.fillRect(x + 7, y - 1, 6, 2);
  ctx.fillStyle = "#e8f3ec";
  ctx.fillRect(x + 8, y + 5, 4, 1);
}

function drawSchoolExitDoor(goal) {
  const x = Math.round(goal.x - cameraX);
  const y = goal.y;

  // Illuminated EXIT sign above door
  ctx.fillStyle = "#232a36";
  ctx.fillRect(x + 2, y - 9, 16, 7);
  ctx.fillStyle = "#f2eee2";
  ctx.fillRect(x + 3, y - 8, 14, 5);
  ctx.fillStyle = "#d93829";
  ctx.fillRect(x + 4, y - 7, 12, 3);
  ctx.fillStyle = "#fff5d6";
  ctx.fillRect(x + 5, y - 6, 2, 1);
  ctx.fillRect(x + 8, y - 6, 2, 1);
  ctx.fillRect(x + 11, y - 6, 1, 1);
  ctx.fillRect(x + 13, y - 6, 2, 1);

  // Wooden door frame
  ctx.fillStyle = "#3f2718";
  ctx.fillRect(x - 2, y - 2, 24, 36);
  ctx.fillStyle = "#5c3923";
  ctx.fillRect(x, y, 20, 34);

  // Door leaf & recessed wood panels
  ctx.fillStyle = "#8a5636";
  ctx.fillRect(x + 2, y + 2, 16, 32);
  ctx.fillStyle = "#a36945";
  ctx.fillRect(x + 3, y + 3, 14, 1);
  // Wired glass window in upper half
  ctx.fillStyle = "#2d3b4d";
  ctx.fillRect(x + 5, y + 5, 10, 11);
  ctx.fillStyle = "#689cb0";
  ctx.fillRect(x + 6, y + 6, 8, 9);
  ctx.fillStyle = "#9fd4e3";
  ctx.fillRect(x + 7, y + 7, 2, 6);
  // Lower panel
  ctx.fillStyle = "#6e4228";
  ctx.fillRect(x + 5, y + 20, 10, 10);
  ctx.fillStyle = "#9c6340";
  ctx.fillRect(x + 6, y + 21, 8, 8);
  // Push bar & brass handle
  ctx.fillStyle = "#d9c26c";
  ctx.fillRect(x + 4, y + 17, 12, 2);
  ctx.fillStyle = "#f4e08a";
  ctx.fillRect(x + 13, y + 17, 2, 2);
}

function secretCollectibleLabel() {
  return activeLevelIndex === 1 ? "GOTAS" : "BILLETES";
}

function drawShieldHudIcon(x, y) {
  const ready = player.shieldCooldown <= 0;
  const charge = ready ? 1 : Math.max(0, Math.min(1, 1 - player.shieldCooldown / 15));

  // Shield silhouette rows (10px wide x 11px tall)
  const rows = [
    [1, 8],
    [0, 10],
    [0, 10],
    [0, 10],
    [0, 10],
    [1, 8],
    [1, 8],
    [2, 6],
    [3, 4],
    [4, 2],
  ];

  // Dark outline
  ctx.fillStyle = "#141a29";
  ctx.fillRect(x + 1, y - 1, 8, 1);
  for (let r = 0; r < rows.length; r++) {
    const [ox, ow] = rows[r];
    ctx.fillRect(x + ox - 1, y + r, ow + 2, 1);
  }
  ctx.fillRect(x + 4, y + rows.length, 2, 1);

  // Inner dark background (empty portion)
  ctx.fillStyle = "#1e293b";
  for (let r = 0; r < rows.length; r++) {
    const [ox, ow] = rows[r];
    ctx.fillRect(x + ox, y + r, ow, 1);
  }

  // Recharging fill from bottom to top
  const filledRows = ready ? rows.length : Math.floor(charge * rows.length);
  const startRow = rows.length - filledRows;
  for (let r = startRow; r < rows.length; r++) {
    const [ox, ow] = rows[r];
    ctx.fillStyle = ready ? "#6ce7ef" : "#3fa5b8";
    ctx.fillRect(x + ox, y + r, ow, 1);
    if (!ready && r === startRow) {
      ctx.fillStyle = "#b9f1e8";
      ctx.fillRect(x + ox, y + r, ow, 1);
    }
  }

  // Inner highlight/rim when ready
  if (ready) {
    const pulse = Math.floor(backgroundTime * 4) % 2 === 0;
    ctx.fillStyle = pulse ? "#e6ffff" : "#b9f1e8";
    ctx.fillRect(x + 2, y + 1, 3, 1);
    ctx.fillRect(x + 1, y + 2, 2, 3);
    ctx.fillStyle = "#3ba9ba";
    ctx.fillRect(x + 7, y + 2, 2, 4);
    ctx.fillRect(x + 6, y + 6, 2, 2);
  }
}

function drawHud() {
  ctx.fillStyle = "#f4d35e";
  ctx.font = "bold 7px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.fillText(String(player.score).padStart(7, "0"), 42, 16);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f1eccd";
  ctx.font = "8px Arial, Helvetica, sans-serif";
  if (secretRoomCompleted || player.bankedBills > 0) {
    ctx.fillText(
      `${secretCollectibleLabel()} ${player.bankedBills}/${secretRoom.bills.length}`,
      154,
      18,
    );
  }
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const lifeIconSprite = secretTransformation
    ? secretPlayerSprite
    : activePlayerIndex === 1 ? vagoSprite : playerSprite;
  if (lifeIconSprite.complete && lifeIconSprite.naturalWidth > 0) {
    ctx.drawImage(lifeIconSprite, 46, 2, player.w, player.h);
    if (secretTransformation && secretPlayerOverlay.complete && secretPlayerOverlay.naturalWidth > 0) {
      ctx.drawImage(secretPlayerOverlay, 49, 8, 6, 7);
    }
  }
  ctx.fillText(`x ${player.lives}`, 61, 18);
  if (activeLevelIndex === 1) {
    drawShieldHudIcon(W - 40, 17);
  }
  const totalSeconds = Math.ceil(levelTimeRemaining);
  ctx.fillStyle = "#f1eccd";
  ctx.textAlign = "right";
  ctx.fillText(String(totalSeconds), W - 25, 13);
  ctx.textAlign = "left";
  const clockX = W - 49;
  const clockY = 5;
  ctx.fillStyle = "#f1eccd";
  ctx.fillRect(clockX + 2, clockY, 4, 1);
  ctx.fillRect(clockX + 1, clockY + 1, 6, 1);
  ctx.fillRect(clockX, clockY + 2, 8, 4);
  ctx.fillRect(clockX + 1, clockY + 6, 6, 1);
  ctx.fillRect(clockX + 2, clockY + 7, 4, 1);
  ctx.fillStyle = "#20233a";
  ctx.fillRect(clockX + 3, clockY + 2, 1, 3);
  ctx.fillRect(clockX + 3, clockY + 4, 3, 1);
}

function drawOverlay() {
  ctx.fillStyle = "#20233acc";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1eccd";
  ctx.font = "bold 20px Arial, Helvetica, sans-serif";

  if (state === "title") {
    ctx.fillText("PIXEL REALMS", W / 2, 72);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px Arial, Helvetica, sans-serif";
    ctx.fillText("RECOGE LAS MONEDAS Y LLEGA AL PORTAL", W / 2, 94);
    ctx.fillStyle = "#f1eccd";
    ctx.fillText("W/ESPACIO - SALTAR", W / 2, 112);
    ctx.fillText("MANTÉN PARA SALTAR MÁS ALTO", W / 2, 124);
    ctx.fillText("A/D o FLECHAS - MOVER", W / 2, 136);
    ctx.fillStyle = "#f4d35e";
    ctx.fillText("PRESIONA ESPACIO", W / 2, 150);
  } else if (state === "won") {
    ctx.fillText(
      playersInMatch > 1
        ? `¡GANA ${playerNames[activePlayerIndex]}!`
        : activeLevelIndex === 0 ? "¡NIVEL 1 COMPLETADO!" : "¡NUEVA YORK COMPLETADO!",
      W / 2,
      76,
    );
    ctx.fillStyle = "#63d9d0";
    ctx.font = "9px Arial, Helvetica, sans-serif";
    const resultLineY = 100;
    ctx.fillText(`MUERTES: ${player.deaths}`, W / 2, resultLineY);
    ctx.fillText(`PUNTOS: ${player.score}`, W / 2, resultLineY + 14);
    if (secretRoomCompleted || player.bankedBills > 0) {
      ctx.fillText(
        `${secretCollectibleLabel()} ${player.bankedBills}/${secretRoom.bills.length}`,
        W / 2,
        resultLineY + 28,
      );
    }
    ctx.fillStyle = "#f1eccd";
    const restartLineY = Math.max(154, resultLineY + (secretRoomCompleted ? 44 : 30));
    ctx.fillText(
      activeLevelIndex === 0
        ? "ESPACIO PARA IR AL NIVEL 2"
        : "ESPACIO PARA VOLVER AL MENÚ",
      W / 2,
      restartLineY,
    );
  } else if (state === "gameover") {
    ctx.fillText(playersInMatch > 1 ? "FIN DE PARTIDA" : "GAME OVER", W / 2, 76);
    ctx.fillStyle = "#63d9d0";
    ctx.font = "8px Arial, Helvetica, sans-serif";
    if (playersInMatch > 1) {
      for (let index = 0; index < playersInMatch; index++) {
        const profile = playerProfiles[index];
        ctx.fillText(
          `${playerNames[index]}: ${profile.score} PTS · ${profile.bankedBills} ${secretCollectibleLabel()}`,
          W / 2,
          106 + index * 14,
        );
      }
    } else {
      ctx.fillText("Tu alma ha sido vendida a Netanyahu, perdedor!", W / 2, 100);
      ctx.fillText(`PUNTOS: ${player.score}`, W / 2, 116);
    }
    ctx.fillStyle = "#f4d35e";
    ctx.fillText("PRESIONA ESPACIO PARA REINICIAR", W / 2, 140);
  }
  ctx.textAlign = "left";
}

function drawOutlinedText(text, x, y) {
  ctx.strokeStyle = "#20233a";
  ctx.lineWidth = 1.5;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

function drawMenuBackground() {
  drawSky();
  for (const platform of menuPlatforms) drawPlatform(platform);
  drawBush({ x: 46, y: 160, variant: 0 });
  drawBush({ x: 266, y: 160, variant: 2 });
  for (const flower of menuFlowers) {
    const x = flower.x;
    const y = flower.y;
    const animation = floraAnimations && floraAnimations.flowers[flower.variant];
    if (animation) {
      drawPixiTexture(animation.texture, x - 8, y - 16, 16, 16);
      continue;
    }
    ctx.fillStyle = "#3d814e";
    ctx.fillRect(x, y - 5, 1, 5);
    ctx.fillStyle = flowerColors[flower.variant];
    ctx.fillRect(x - 2, y - 8, 2, 2);
    ctx.fillRect(x + 1, y - 8, 2, 2);
    ctx.fillRect(x - 1, y - 10, 2, 2);
    ctx.fillStyle = "#f4d35e";
    ctx.fillRect(x, y - 7, 1, 1);
  }
  const coinBobA = Math.round(Math.sin(backgroundTime * 4) * 2);
  const coinBobB = Math.round(Math.sin(backgroundTime * 4 + 1.8) * 2);
  drawCoinShape(62, 114 + coinBobA);
  drawCoinShape(258, 104 + coinBobB);
  if (playerSprite.complete && playerSprite.naturalWidth > 0) {
    const heroY = Math.round(144 + Math.sin(backgroundTime * 3.5) * 0.75);
    ctx.drawImage(playerSprite, 74, heroY, player.w, player.h);
  }
  ctx.fillStyle = "#11152950";
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  const playerWalking = state === "playing" && player.grounded && Math.abs(player.vx) > 8;
  const secretTransformation = secretRoomActive && activeLevelIndex === 0;
  const enemiesWalking = state === "playing" &&
    getActiveEnemies().some((enemy) => !enemy.dying);
  syncPixiAnimation(
    playerWalkAnimation,
    playerWalking && !secretTransformation && activePlayerIndex === 0,
  );

  const levelTwoActive = state === "playing" && activeLevelIndex === 1;
  const activeEnemies = levelTwoActive ? getActiveEnemies() : [];

  syncPixiAnimation(
  poliWalkAnimation,
  levelTwoActive && activeEnemies.some(
    (enemy) => !enemy.dying && enemy.variant === "white"
  )
);

syncPixiAnimation(
  villeroWalkAnimation,
  levelTwoActive && activeEnemies.some(
    (enemy) => !enemy.dying && enemy.variant === "black"
  )
);
  syncPixiAnimation(
    vagoWalkAnimation,
    playerWalking && !secretTransformation && activePlayerIndex === 1,
  );
  syncPixiAnimation(secretPlayerWalkAnimation, playerWalking && secretTransformation);
  syncPixiAnimation(enemyWalkAnimation, enemiesWalking && activeLevelIndex === 0);
  if (floraAnimations) {
    for (const animation of floraAnimations.flowers) {
      syncPixiAnimation(animation, state !== "paused");
    }
  }

  if (state === "title") {
    drawMenuBackground();
    syncMenuVisibility();
    return;
  }
  syncMenuVisibility();

  drawSky();
  drawElectricCableFloor();
  for (const platform of getActivePlatforms()) drawPlatform(platform);
  if (secretRoomActive) {
    if (activeLevelIndex === 1) drawSchoolClassroomProps();
    for (const bill of secretRoom.bills) {
      if (activeLevelIndex === 1) drawBlackDrop(bill);
      else drawBillStack(bill);
    }
    for (const enemy of getActiveEnemies()) drawEnemy(enemy);
    drawEnemyBullets();
    drawGoal(secretRoom.exit);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1eccd";
    ctx.font = "bold 12px Arial, Helvetica, sans-serif";
    drawOutlinedText(activeLevelIndex === 1 ? "an ordinary school day" : "Welcome to Tel Aviv", W / 2, 34);
    ctx.font = "8px Arial, Helvetica, sans-serif";
    ctx.font = "bold 9px Arial, Helvetica, sans-serif";
    drawOutlinedText(" ", W / 2, 47);
    drawSecretCollectionMessage();
    ctx.textAlign = "left";
  } else {
    for (const block of blocks) drawBlock(block);
    drawFlowers();
    for (const bush of bushes) drawBush(bush);
    for (const prop of cityProps) drawCityProp(prop);
    for (const vent of level.steamVents || []) drawSteamVent(vent);
    for (const glass of level.glassHazards || []) drawBrokenGlass(glass);
    for (const coin of level.coins) drawCoin(coin);
    drawGoal();
    for (const enemy of getActiveEnemies()) drawEnemy(enemy);
    drawEnemyBullets();
  }
  drawPlayer();
  drawPlayerShield();
  drawHud();
  if (state === "won" || state === "gameover") drawOverlay();
}
