const ratios = [
  { label: "1:1", w: 1, h: 1 },
  { label: "2:3", w: 2, h: 3 },
  { label: "3:2", w: 3, h: 2 },
  { label: "4:5", w: 4, h: 5 },
  { label: "5:4", w: 5, h: 4 },
  { label: "16:9", w: 16, h: 9 },
  { label: "9:16", w: 9, h: 16 },
];

const layouts = [
  { id: "single", name: "Single Frame", slots: [{ x: 0, y: 0, w: 1, h: 1 }] },
  {
    id: "duo-vertical",
    name: "Two Vertical",
    slots: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 1 },
    ],
  },
  {
    id: "duo-horizontal",
    name: "Two Horizontal",
    slots: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 1, h: 0.5 },
    ],
  },
  {
    id: "trio-feature",
    name: "Big + Two",
    slots: [
      { x: 0, y: 0, w: 0.63, h: 1 },
      { x: 0.63, y: 0, w: 0.37, h: 0.5 },
      { x: 0.63, y: 0.5, w: 0.37, h: 0.5 },
    ],
  },
  {
    id: "trio-stack",
    name: "Three Stack",
    slots: [
      { x: 0, y: 0, w: 1, h: 1 / 3 },
      { x: 0, y: 1 / 3, w: 1, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 1, h: 1 / 3 },
    ],
  },
  {
    id: "grid-four",
    name: "2 x 2 Grid",
    slots: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: "triptych",
    name: "Triptych",
    slots: [
      { x: 0, y: 0, w: 1 / 3, h: 1 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: "hero-bottom",
    name: "Hero Bottom",
    slots: [
      { x: 0, y: 0, w: 1, h: 0.64 },
      { x: 0, y: 0.64, w: 0.5, h: 0.36 },
      { x: 0.5, y: 0.64, w: 0.5, h: 0.36 },
    ],
  },
  {
    id: "magazine-five",
    name: "Magazine Five",
    slots: [
      { x: 0, y: 0, w: 0.6, h: 0.62 },
      { x: 0.6, y: 0, w: 0.4, h: 0.31 },
      { x: 0.6, y: 0.31, w: 0.4, h: 0.31 },
      { x: 0, y: 0.62, w: 0.3, h: 0.38 },
      { x: 0.3, y: 0.62, w: 0.7, h: 0.38 },
    ],
  },
];

const defaultProject = () => ({
  ratio: "1:1",
  layout: "trio-feature",
  gap: 56,
  margin: 70,
  radius: 42,
  stroke: 8,
  frameColor: "#ffffff",
  strokeColor: "#000000",
  backgroundImage: null,
  customLayouts: {},
  selectedSlot: 0,
  images: [],
  slots: [],
});

let project = loadProject();
let folderImagesLoaded = false;
let canvasDragState = null;
let suppressNextCanvasClick = false;
saveProject();

const els = {
  ratioTabs: document.querySelector("#ratioTabs"),
  layoutList: document.querySelector("#layoutList"),
  layoutCount: document.querySelector("#layoutCount"),
  projectMeta: document.querySelector("#projectMeta"),
  canvas: document.querySelector("#previewCanvas"),
  importImagesBtn: document.querySelector("#importImagesBtn"),
  imageInput: document.querySelector("#imageInput"),
  imageLibrary: document.querySelector("#imageLibrary"),
  imageTileTemplate: document.querySelector("#imageTileTemplate"),
  gapRange: document.querySelector("#gapRange"),
  marginRange: document.querySelector("#marginRange"),
  radiusRange: document.querySelector("#radiusRange"),
  strokeRange: document.querySelector("#strokeRange"),
  gapValue: document.querySelector("#gapValue"),
  marginValue: document.querySelector("#marginValue"),
  radiusValue: document.querySelector("#radiusValue"),
  strokeValue: document.querySelector("#strokeValue"),
  frameColor: document.querySelector("#frameColor"),
  strokeColor: document.querySelector("#strokeColor"),
  backgroundImageBtn: document.querySelector("#backgroundImageBtn"),
  backgroundImageInput: document.querySelector("#backgroundImageInput"),
  backgroundImageName: document.querySelector("#backgroundImageName"),
  clearBackgroundBtn: document.querySelector("#clearBackgroundBtn"),
  fitCoverBtn: document.querySelector("#fitCoverBtn"),
  fitContainBtn: document.querySelector("#fitContainBtn"),
  clearSlotBtn: document.querySelector("#clearSlotBtn"),
  downloadTemplateBtn: document.querySelector("#downloadTemplateBtn"),
  downloadMockupBtn: document.querySelector("#downloadMockupBtn"),
  downloadSvgBtn: document.querySelector("#downloadSvgBtn"),
  downloadJsonBtn: document.querySelector("#downloadJsonBtn"),
  saveProjectBtn: document.querySelector("#saveProjectBtn"),
  newProjectBtn: document.querySelector("#newProjectBtn"),
};

const ctx = els.canvas.getContext("2d");

function loadProject() {
  try {
    const raw = localStorage.getItem("layout-studio-project");
    if (!raw) return defaultProject();
    const parsed = JSON.parse(raw);
    return migrateProject(parsed);
  } catch {
    return defaultProject();
  }
}

function migrateProject(parsed) {
  const next = { ...defaultProject(), ...parsed };
  if (!ratios.some((ratio) => ratio.label === next.ratio)) next.ratio = "1:1";
  if (!layouts.some((layout) => layout.id === next.layout)) next.layout = "trio-feature";
  if (!Array.isArray(next.images)) next.images = [];
  if (!Array.isArray(next.slots)) next.slots = [];
  if (!next.customLayouts || typeof next.customLayouts !== "object") next.customLayouts = {};
  next.images = next.images.filter(
    (image) =>
      typeof image.src === "string" &&
      !image.src.startsWith("data:") &&
      !image.src.startsWith("blob:") &&
      !image.src.startsWith("IMG/"),
  );
  if (next.backgroundImage?.src?.startsWith("data:")) next.backgroundImage = null;
  if (next.frameColor === "#f5efe6") next.frameColor = "#ffffff";
  if (next.strokeColor === "#23262d") next.strokeColor = "#000000";
  return next;
}

function saveProject() {
  const serializable = {
    ...project,
    images: project.images
      .filter((image) => !image.fromFolder && !image.fromImport)
      .map(({ element, ...image }) => image),
    backgroundImage: project.backgroundImage?.fromImport
      ? null
      : project.backgroundImage
        ? (({ element, ...image }) => image)(project.backgroundImage)
        : null,
  };
  try {
    localStorage.setItem("layout-studio-project", JSON.stringify(serializable));
  } catch {
    localStorage.removeItem("layout-studio-project");
  }
}

function activeRatio() {
  return ratios.find((ratio) => ratio.label === project.ratio) || ratios[0];
}

function activeLayout() {
  return layouts.find((layout) => layout.id === project.layout) || layouts[0];
}

function activeSlotDefs() {
  const baseSlots = activeLayout().slots;
  const custom = project.customLayouts?.[project.layout];
  if (!Array.isArray(custom) || custom.length !== baseSlots.length) {
    return baseSlots;
  }
  return custom;
}

function editableSlotDefs() {
  if (!project.customLayouts || typeof project.customLayouts !== "object") project.customLayouts = {};
  const baseSlots = activeLayout().slots;
  const custom = project.customLayouts[project.layout];
  if (!Array.isArray(custom) || custom.length !== baseSlots.length) {
    project.customLayouts[project.layout] = baseSlots.map((slot) => ({ ...slot }));
  }
  return project.customLayouts[project.layout];
}

function outputSize(ratio = activeRatio()) {
  const max = 3000;
  if (ratio.w >= ratio.h) {
    return { width: max, height: Math.round((max * ratio.h) / ratio.w) };
  }
  return { width: Math.round((max * ratio.w) / ratio.h), height: max };
}

function normalizedSlots() {
  const count = activeSlotDefs().length;
  while (project.slots.length < count) project.slots.push({ fit: "cover" });
  project.slots = project.slots.slice(0, count);
  project.selectedSlot = Math.min(project.selectedSlot, count - 1);
  return project.slots;
}

function imageById(id) {
  return project.images.find((image) => image.id === id);
}

function scaleSettings(width, height) {
  const scale = Math.min(width, height) / 1100;
  return {
    gap: project.gap * scale,
    margin: project.margin * scale,
    radius: project.radius * scale,
    stroke: project.stroke * scale,
  };
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.quadraticCurveTo(x + width, y, x + width, y + r);
  context.lineTo(x + width, y + height - r);
  context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  context.lineTo(x + r, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - r);
  context.lineTo(x, y + r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.closePath();
}

function slotToPixels(slot, width, height, settings) {
  const availableX = settings.margin;
  const availableY = settings.margin;
  const availableW = width - settings.margin * 2;
  const availableH = height - settings.margin * 2;
  const inset = settings.gap / 2;
  return {
    x: availableX + slot.x * availableW + inset,
    y: availableY + slot.y * availableH + inset,
    w: Math.max(6, slot.w * availableW - settings.gap),
    h: Math.max(6, slot.h * availableH - settings.gap),
  };
}

function insetRect(rect, inset) {
  return {
    x: rect.x + inset,
    y: rect.y + inset,
    w: Math.max(1, rect.w - inset * 2),
    h: Math.max(1, rect.h - inset * 2),
  };
}

function drawChecker(context, rect, radius, size) {
  context.save();
  roundedRect(context, rect.x, rect.y, rect.w, rect.h, radius);
  context.clip();
  for (let row = 0; row < Math.ceil(rect.h / size); row += 1) {
    for (let col = 0; col < Math.ceil(rect.w / size); col += 1) {
      context.fillStyle = (row + col) % 2 === 0 ? "#ffffff" : "#d8dde6";
      context.fillRect(rect.x + col * size, rect.y + row * size, size, size);
    }
  }
  context.restore();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function imagePlacement(image, rect, fit, offsetX = 0, offsetY = 0) {
  if (!image?.element?.complete) return false;
  const img = image.element;
  const imageRatio = img.naturalWidth / img.naturalHeight;
  const rectRatio = rect.w / rect.h;
  let drawW = rect.w;
  let drawH = rect.h;
  let drawX = rect.x;
  let drawY = rect.y;

  if (fit === "contain" ? imageRatio > rectRatio : imageRatio < rectRatio) {
    drawW = rect.w;
    drawH = rect.w / imageRatio;
    drawY = rect.y + (rect.h - drawH) / 2;
  } else {
    drawH = rect.h;
    drawW = rect.h * imageRatio;
  }

  const overflowX = Math.max(0, drawW - rect.w);
  const overflowY = Math.max(0, drawH - rect.h);
  const spaceX = Math.max(0, rect.w - drawW);
  const spaceY = Math.max(0, rect.h - drawH);
  if (fit === "contain") {
    drawX = rect.x + spaceX / 2 + clamp(offsetX, -1, 1) * (spaceX / 2);
    drawY = rect.y + spaceY / 2 + clamp(offsetY, -1, 1) * (spaceY / 2);
  } else {
    drawX = rect.x - overflowX / 2 + clamp(offsetX, -1, 1) * (overflowX / 2);
    drawY = rect.y - overflowY / 2 + clamp(offsetY, -1, 1) * (overflowY / 2);
  }

  return { drawX, drawY, drawW, drawH, overflowX, overflowY, spaceX, spaceY };
}

function drawImageInRect(context, image, rect, radius, fit, offsetX = 0, offsetY = 0) {
  const placement = imagePlacement(image, rect, fit, offsetX, offsetY);
  if (!placement) return false;

  context.save();
  roundedRect(context, rect.x, rect.y, rect.w, rect.h, radius);
  context.clip();
  if (fit === "contain") {
    context.fillStyle = "#ffffff";
    context.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  context.drawImage(image.element, placement.drawX, placement.drawY, placement.drawW, placement.drawH);
  context.restore();
  return true;
}

function drawFrameBackground(context, width, height) {
  context.fillStyle = project.frameColor;
  context.fillRect(0, 0, width, height);
  if (!project.backgroundImage?.element?.complete) return;
  drawImageInRect(
    context,
    project.backgroundImage,
    { x: 0, y: 0, w: width, h: height },
    0,
    "cover",
  );
}

function drawSlotLabel(context, rect, index) {
  context.save();
  context.fillStyle = "#6f7782";
  context.font = "700 18px Inter, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(`Image ${index + 1}`, rect.x + rect.w / 2, rect.y + rect.h / 2);
  context.restore();
}

function resizeHandleRects(rect) {
  const size = Math.max(10, Math.min(26, Math.min(rect.w, rect.h) / 7));
  const half = size / 2;
  return {
    right: {
      x: rect.x + rect.w - half,
      y: rect.y + rect.h / 2 - half,
      w: size,
      h: size,
      cursor: "ew-resize",
    },
    bottom: {
      x: rect.x + rect.w / 2 - half,
      y: rect.y + rect.h - half,
      w: size,
      h: size,
      cursor: "ns-resize",
    },
    corner: {
      x: rect.x + rect.w - half,
      y: rect.y + rect.h - half,
      w: size,
      h: size,
      cursor: "nwse-resize",
    },
  };
}

function drawResizeHandles(context, rect) {
  const handles = resizeHandleRects(rect);
  context.save();
  context.fillStyle = "#54e69a";
  context.strokeStyle = "rgba(31, 35, 41, 0.18)";
  context.lineWidth = 1;
  Object.values(handles).forEach((handle) => {
    roundedRect(context, handle.x, handle.y, handle.w, handle.h, handle.h / 2);
    context.fill();
    context.stroke();
  });
  context.fillStyle = "#1f2329";
  context.font = "700 10px Inter, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("↔", handles.right.x + handles.right.w / 2, handles.right.y + handles.right.h / 2);
  context.fillText("↕", handles.bottom.x + handles.bottom.w / 2, handles.bottom.y + handles.bottom.h / 2);
  context.fillText("↘", handles.corner.x + handles.corner.w / 2, handles.corner.y + handles.corner.h / 2);
  context.restore();
}

function drawTemplate(targetCanvas, mode = "preview") {
  const context = targetCanvas.getContext("2d");
  const { width, height } = targetCanvas;
  const settings = scaleSettings(width, height);
  const slotDefs = activeSlotDefs();
  const slotData = normalizedSlots();

  context.clearRect(0, 0, width, height);

  if (mode === "mockup") {
    drawFrameBackground(context, width, height);
    slotDefs.forEach((slot, index) => {
      const rect = slotToPixels(slot, width, height, settings);
      const image = imageById(slotData[index]?.imageId);
      const drawn = drawImageInRect(
        context,
        image,
        rect,
        settings.radius,
        slotData[index]?.fit || "cover",
        slotData[index]?.offsetX || 0,
        slotData[index]?.offsetY || 0,
      );
      if (!drawn) drawChecker(context, rect, settings.radius, Math.max(12, 22 * (width / 1200)));
    });
  } else {
    drawFrameBackground(context, width, height);
    context.save();
    context.globalCompositeOperation = "destination-out";
    slotDefs.forEach((slot) => {
      const rect = slotToPixels(slot, width, height, settings);
      roundedRect(context, rect.x, rect.y, rect.w, rect.h, settings.radius);
      context.fill();
    });
    context.restore();
  }

  if (mode === "preview") {
    slotDefs.forEach((slot, index) => {
      const rect = slotToPixels(slot, width, height, settings);
      const image = imageById(slotData[index]?.imageId);
      const drawn = drawImageInRect(
        context,
        image,
        rect,
        settings.radius,
        slotData[index]?.fit || "cover",
        slotData[index]?.offsetX || 0,
        slotData[index]?.offsetY || 0,
      );
      if (!drawn) {
        drawChecker(context, rect, settings.radius, Math.max(10, 20 * (width / 1200)));
        drawSlotLabel(context, rect, index);
      }
    });
  }

  if (project.stroke > 0) {
    context.save();
    context.lineWidth = settings.stroke;
    context.strokeStyle = project.strokeColor;
    slotDefs.forEach((slot, index) => {
      const rect = slotToPixels(slot, width, height, settings);
      const strokeRect = insetRect(rect, settings.stroke / 2);
      roundedRect(
        context,
        strokeRect.x,
        strokeRect.y,
        strokeRect.w,
        strokeRect.h,
        Math.max(0, settings.radius - settings.stroke / 2),
      );
      context.stroke();
    });
    context.restore();
  }

  if (mode === "preview") {
    const rect = slotToPixels(slotDefs[project.selectedSlot], width, height, settings);
    const lineWidth = Math.max(1.5, Math.min(width, height) / 650);
    const selectedRect = insetRect(rect, lineWidth / 2);
    context.save();
    context.lineWidth = lineWidth;
    context.strokeStyle = "#c2922f";
    roundedRect(
      context,
      selectedRect.x,
      selectedRect.y,
      selectedRect.w,
      selectedRect.h,
      settings.radius,
    );
    context.stroke();
    drawResizeHandles(context, rect, lineWidth);
    context.restore();
  }
}

function renderCanvas() {
  const size = outputSize();
  const stageMaxWidth = 930;
  const stageMaxHeight = Math.max(360, window.innerHeight - 180);
  const scale = Math.min(stageMaxWidth / size.width, stageMaxHeight / size.height, 1);
  els.canvas.width = Math.round(size.width * scale);
  els.canvas.height = Math.round(size.height * scale);
  drawTemplate(els.canvas, "preview");
}

function renderRatios() {
  els.ratioTabs.textContent = "";
  ratios.forEach((ratio) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `ratio-button${ratio.label === project.ratio ? " active" : ""}`;
    button.textContent = ratio.label;
    button.addEventListener("click", () => {
      project.ratio = ratio.label;
      saveProject();
      render();
    });
    els.ratioTabs.append(button);
  });
}

function renderLayoutThumb(container, layout) {
  container.textContent = "";
  layout.slots.forEach((slot) => {
    const hole = document.createElement("span");
    hole.className = "thumb-hole";
    hole.style.left = `${8 + slot.x * 84}%`;
    hole.style.top = `${8 + slot.y * 84}%`;
    hole.style.width = `${slot.w * 84}%`;
    hole.style.height = `${slot.h * 84}%`;
    container.append(hole);
  });
}

function renderLayouts() {
  els.layoutList.textContent = "";
  els.layoutCount.textContent = `${layouts.length} mau`;
  layouts.forEach((layout) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `layout-card${layout.id === project.layout ? " active" : ""}`;
    const thumb = document.createElement("span");
    thumb.className = "layout-thumb";
    const name = document.createElement("span");
    name.className = "layout-name";
    name.textContent = layout.name;
    renderLayoutThumb(thumb, layout);
    button.append(thumb, name);
    button.addEventListener("click", () => {
      project.layout = layout.id;
      normalizedSlots();
      saveProject();
      render();
    });
    els.layoutList.append(button);
  });
}

function renderLibrary() {
  els.imageLibrary.textContent = "";
  if (project.images.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Bam Import hoac keo-tha anh vao day, sau do click anh de gan vao slot dang chon.";
    els.imageLibrary.append(empty);
    return;
  }
  const selectedImageId = normalizedSlots()[project.selectedSlot]?.imageId;
  project.images.forEach((image) => {
    const tile = els.imageTileTemplate.content.firstElementChild.cloneNode(true);
    const img = tile.querySelector("img");
    const label = tile.querySelector("span");
    img.src = image.src;
    img.alt = image.name;
    label.textContent = image.name;
    tile.classList.toggle("active", image.id === selectedImageId);
    tile.addEventListener("click", () => setSlotImage(project.selectedSlot, image.id));
    tile.addEventListener("dragstart", (event) => event.dataTransfer.setData("text/plain", image.id));
    els.imageLibrary.append(tile);
  });
}

function renderControls() {
  const size = outputSize();
  els.projectMeta.textContent = `${project.ratio} - ${size.width} x ${size.height} px`;
  els.gapRange.value = project.gap;
  els.marginRange.value = project.margin;
  els.radiusRange.value = project.radius;
  els.strokeRange.value = project.stroke;
  els.gapValue.textContent = `${project.gap}px`;
  els.marginValue.textContent = `${project.margin}px`;
  els.radiusValue.textContent = `${project.radius}px`;
  els.strokeValue.textContent = `${project.stroke}px`;
  els.frameColor.value = project.frameColor;
  els.strokeColor.value = project.strokeColor;
  els.backgroundImageName.textContent = project.backgroundImage?.name || "None";
  const selected = normalizedSlots()[project.selectedSlot];
  els.fitCoverBtn.classList.toggle("active", (selected?.fit || "cover") === "cover");
  els.fitContainBtn.classList.toggle("active", selected?.fit === "contain");
}

function render() {
  normalizedSlots();
  preloadImages().then(() => renderCanvas());
  renderRatios();
  renderLayouts();
  renderLibrary();
  renderControls();
}

async function loadFolderImages() {
  if (folderImagesLoaded) return;
  folderImagesLoaded = true;
  try {
    const files = await readImageManifest();
    const existing = new Set(project.images.map((image) => image.src));
    files
      .filter((file) => typeof file === "string" && file.trim())
      .forEach((file) => {
        const cleanFile = file.trim().replace(/^\/+/, "");
        const src = `IMG/${cleanFile}`;
        if (existing.has(src)) return;
        project.images.push({
          id: `folder-${cleanFile}`,
          name: cleanFile.split("/").pop(),
          src,
          fromFolder: true,
        });
        existing.add(src);
      });
  } catch {
    // Folder images are optional; imported images still work without a manifest.
  }
}

async function readImageManifest() {
  const manifestFiles = await readManifestJson();
  const directoryFiles = await readDirectoryListing();
  return [...new Set([...manifestFiles, ...directoryFiles])];
}

async function readManifestJson() {
  try {
    const response = await fetch("IMG/manifest.json", { cache: "no-store" });
    if (!response.ok) return [];
    const files = await response.json();
    return Array.isArray(files) ? files : [];
  } catch {
    return [];
  }
}

async function readDirectoryListing() {
  try {
    const response = await fetch("IMG/", { cache: "no-store" });
    if (!response.ok) return [];
    const html = await response.text();
    const documentHtml = new DOMParser().parseFromString(html, "text/html");
    return [...documentHtml.querySelectorAll("a")]
      .map((link) => decodeURIComponent(link.getAttribute("href") || ""))
      .filter((href) => /\.(png|jpe?g|webp|gif|avif)$/i.test(href))
      .map((href) => href.replace(/^\.?\//, ""));
  } catch {
    return [];
  }
}

function preloadImages() {
  const pending = project.images
    .filter((image) => !image.element)
    .map((image) => {
      image.element = new Image();
      image.element.src = image.src;
      if (image.element.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.element.onload = resolve;
        image.element.onerror = resolve;
      });
    });
  if (project.backgroundImage && !project.backgroundImage.element) {
    project.backgroundImage.element = new Image();
    project.backgroundImage.element.src = project.backgroundImage.src;
    if (!project.backgroundImage.element.complete) {
      pending.push(
        new Promise((resolve) => {
          project.backgroundImage.element.onload = resolve;
          project.backgroundImage.element.onerror = resolve;
        }),
      );
    }
  }
  return Promise.all(pending);
}

function setSlotImage(slotIndex, imageId) {
  const slots = normalizedSlots();
  slots[slotIndex] = {
    ...slots[slotIndex],
    imageId,
    fit: slots[slotIndex]?.fit || "cover",
    offsetX: slots[slotIndex]?.offsetX || 0,
    offsetY: slots[slotIndex]?.offsetY || 0,
  };
  project.selectedSlot = slotIndex;
  saveProject();
  render();
}

function setSelectedFit(fit) {
  const slots = normalizedSlots();
  slots[project.selectedSlot] = { ...slots[project.selectedSlot], fit };
  saveProject();
  render();
}

async function importImages(files) {
  const imageFiles = [...files].filter((file) => file.type.startsWith("image/"));
  const loaded = imageFiles.map(readImageFile);
  project.images.push(...loaded);
  saveProject();
  render();
}

function readImageFile(file) {
  return {
    id: crypto.randomUUID(),
    name: file.name,
    src: URL.createObjectURL(file),
    fromImport: true,
  };
}

function readBackgroundImage(file) {
  if (project.backgroundImage?.fromImport && project.backgroundImage.src.startsWith("blob:")) {
    URL.revokeObjectURL(project.backgroundImage.src);
  }
  project.backgroundImage = {
    id: crypto.randomUUID(),
    name: file.name,
    src: URL.createObjectURL(file),
    fromImport: true,
  };
  saveProject();
  render();
}

function canvasSlotAt(clientX, clientY) {
  return canvasPointAt(clientX, clientY).slotIndex;
}

function canvasPointAt(clientX, clientY) {
  const bounds = els.canvas.getBoundingClientRect();
  const x = ((clientX - bounds.left) / bounds.width) * els.canvas.width;
  const y = ((clientY - bounds.top) / bounds.height) * els.canvas.height;
  const settings = scaleSettings(els.canvas.width, els.canvas.height);
  const slotIndex = activeSlotDefs().findIndex((slot) => {
    const rect = slotToPixels(slot, els.canvas.width, els.canvas.height, settings);
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  });
  return { x, y, slotIndex };
}

function selectedSlotRect() {
  const slotDef = activeSlotDefs()[project.selectedSlot];
  if (!slotDef) return null;
  const settings = scaleSettings(els.canvas.width, els.canvas.height);
  return slotToPixels(slotDef, els.canvas.width, els.canvas.height, settings);
}

function resizeHandleAt(x, y) {
  const rect = selectedSlotRect();
  if (!rect) return null;
  const handles = resizeHandleRects(rect);
  return Object.entries(handles).find(([, handle]) => {
    return x >= handle.x && x <= handle.x + handle.w && y >= handle.y && y <= handle.y + handle.h;
  })?.[0] || null;
}

function slotPanMetrics(slotIndex) {
  const slotDef = activeSlotDefs()[slotIndex];
  const slot = normalizedSlots()[slotIndex];
  const image = imageById(slot?.imageId);
  if (!slotDef || !image) return null;
  const settings = scaleSettings(els.canvas.width, els.canvas.height);
  const rect = slotToPixels(slotDef, els.canvas.width, els.canvas.height, settings);
  const placement = imagePlacement(image, rect, slot.fit || "cover", slot.offsetX || 0, slot.offsetY || 0);
  if (!placement) return null;
  return { slot, placement };
}

function updateCanvasCursor(event) {
  if (canvasDragState) return;
  const { x, y, slotIndex } = canvasPointAt(event.clientX, event.clientY);
  const handle = resizeHandleAt(x, y);
  if (handle) {
    els.canvas.classList.remove("can-pan");
    els.canvas.style.cursor = resizeHandleRects(selectedSlotRect())[handle].cursor;
    return;
  }
  const slot = normalizedSlots()[slotIndex];
  els.canvas.style.cursor = "";
  els.canvas.classList.toggle("can-pan", !!slot?.imageId);
}

function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportCanvas(mode) {
  const size = outputSize();
  const exportCanvasEl = document.createElement("canvas");
  exportCanvasEl.width = size.width;
  exportCanvasEl.height = size.height;
  drawTemplate(exportCanvasEl, mode);
  return exportCanvasEl;
}

function downloadPng(mode) {
  const exportCanvasEl = exportCanvas(mode);
  const suffix = mode === "mockup" ? "mockup" : "template";
  exportCanvasEl.toBlob((blob) => {
    downloadBlob(blob, `layout-${project.ratio.replace(":", "x")}-${activeLayout().id}-${suffix}.png`);
  }, "image/png");
}

function svgPathForRoundedRect(x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  return `M ${x + r} ${y} H ${x + width - r} Q ${x + width} ${y} ${x + width} ${y + r} V ${y + height - r} Q ${x + width} ${y + height} ${x + width - r} ${y + height} H ${x + r} Q ${x} ${y + height} ${x} ${y + height - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
}

function downloadSvg() {
  const size = outputSize();
  const settings = scaleSettings(size.width, size.height);
  const holes = activeSlotDefs()
    .map((slot) => {
      const rect = slotToPixels(slot, size.width, size.height, settings);
      return svgPathForRoundedRect(rect.x, rect.y, rect.w, rect.h, settings.radius);
    })
    .join(" ");
  const strokes = activeSlotDefs()
    .map((slot) => {
      const rect = slotToPixels(slot, size.width, size.height, settings);
      const strokeRect = insetRect(rect, settings.stroke / 2);
      return `<path d="${svgPathForRoundedRect(strokeRect.x, strokeRect.y, strokeRect.w, strokeRect.h, Math.max(0, settings.radius - settings.stroke / 2))}" fill="none" stroke="${project.strokeColor}" stroke-width="${settings.stroke}"/>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}">
  <path fill="${project.frameColor}" fill-rule="evenodd" d="M 0 0 H ${size.width} V ${size.height} H 0 Z ${holes}"/>
  ${strokes}
</svg>`;
  downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `layout-${project.ratio.replace(":", "x")}-${activeLayout().id}.svg`);
}

function downloadProjectJson() {
  const serializable = {
    ...project,
    images: project.images
      .filter((image) => !image.fromFolder && !image.fromImport)
      .map(({ element, ...image }) => image),
    backgroundImage: project.backgroundImage?.fromImport
      ? null
      : project.backgroundImage
        ? (({ element, ...image }) => image)(project.backgroundImage)
        : null,
  };
  downloadBlob(
    new Blob([JSON.stringify(serializable, null, 2)], { type: "application/json" }),
    "layout-studio-project.json",
  );
}

els.importImagesBtn.addEventListener("click", () => els.imageInput.click());
els.imageInput.addEventListener("change", (event) => {
  importImages(event.target.files);
  event.target.value = "";
});
els.imageLibrary.addEventListener("dragover", (event) => {
  event.preventDefault();
  els.imageLibrary.classList.add("drag-over");
});
els.imageLibrary.addEventListener("dragleave", () => {
  els.imageLibrary.classList.remove("drag-over");
});
els.imageLibrary.addEventListener("drop", (event) => {
  event.preventDefault();
  els.imageLibrary.classList.remove("drag-over");
  if (event.dataTransfer.files.length > 0) importImages(event.dataTransfer.files);
});
els.canvas.addEventListener("click", (event) => {
  if (suppressNextCanvasClick) {
    suppressNextCanvasClick = false;
    return;
  }
  const index = canvasSlotAt(event.clientX, event.clientY);
  if (index >= 0) {
    project.selectedSlot = index;
    saveProject();
    render();
  }
});
els.canvas.addEventListener("pointermove", updateCanvasCursor);
els.canvas.addEventListener("pointerdown", (event) => {
  const { x, y, slotIndex } = canvasPointAt(event.clientX, event.clientY);
  const handle = resizeHandleAt(x, y);
  if (handle) {
    const editableSlots = editableSlotDefs();
    const slot = editableSlots[project.selectedSlot];
    canvasDragState = {
      type: "resize",
      handle,
      slotIndex: project.selectedSlot,
      startX: x,
      startY: y,
      startSlot: { ...slot },
      moved: false,
    };
    els.canvas.classList.add("is-panning");
    els.canvas.setPointerCapture(event.pointerId);
    return;
  }
  if (slotIndex < 0) return;
  project.selectedSlot = slotIndex;
  const metrics = slotPanMetrics(slotIndex);
  if (!metrics) {
    saveProject();
    render();
    return;
  }
  canvasDragState = {
    type: "pan",
    slotIndex,
    startX: x,
    startY: y,
    startOffsetX: metrics.slot.offsetX || 0,
    startOffsetY: metrics.slot.offsetY || 0,
    moved: false,
  };
  els.canvas.classList.add("is-panning");
  els.canvas.setPointerCapture(event.pointerId);
});
els.canvas.addEventListener("pointermove", (event) => {
  if (!canvasDragState) return;
  const { x, y } = canvasPointAt(event.clientX, event.clientY);
  if (canvasDragState.type === "resize") {
    const editableSlots = editableSlotDefs();
    const slot = editableSlots[canvasDragState.slotIndex];
    const settings = scaleSettings(els.canvas.width, els.canvas.height);
    const availableW = els.canvas.width - settings.margin * 2;
    const availableH = els.canvas.height - settings.margin * 2;
    const dx = (x - canvasDragState.startX) / availableW;
    const dy = (y - canvasDragState.startY) / availableH;
    const minSize = 0.06;
    if (canvasDragState.handle === "right" || canvasDragState.handle === "corner") {
      slot.w = clamp(canvasDragState.startSlot.w + dx, minSize, 1 - slot.x);
    }
    if (canvasDragState.handle === "bottom" || canvasDragState.handle === "corner") {
      slot.h = clamp(canvasDragState.startSlot.h + dy, minSize, 1 - slot.y);
    }
    canvasDragState.moved =
      canvasDragState.moved || Math.abs(x - canvasDragState.startX) + Math.abs(y - canvasDragState.startY) > 2;
    renderCanvas();
    return;
  }

  const metrics = slotPanMetrics(canvasDragState.slotIndex);
  if (!metrics) return;
  const fit = metrics.slot.fit || "cover";
  const horizontalRange =
    fit === "contain" ? metrics.placement.spaceX / 2 : metrics.placement.overflowX / 2;
  const verticalRange =
    fit === "contain" ? metrics.placement.spaceY / 2 : metrics.placement.overflowY / 2;
  const dx = x - canvasDragState.startX;
  const dy = y - canvasDragState.startY;
  metrics.slot.offsetX =
    horizontalRange > 0 ? clamp(canvasDragState.startOffsetX + dx / horizontalRange, -1, 1) : 0;
  metrics.slot.offsetY =
    verticalRange > 0 ? clamp(canvasDragState.startOffsetY + dy / verticalRange, -1, 1) : 0;
  canvasDragState.moved = canvasDragState.moved || Math.abs(dx) + Math.abs(dy) > 2;
  renderCanvas();
});
els.canvas.addEventListener("pointerup", (event) => {
  if (!canvasDragState) return;
  if (event.pointerId !== undefined) els.canvas.releasePointerCapture(event.pointerId);
  els.canvas.classList.remove("is-panning");
  suppressNextCanvasClick = canvasDragState.moved;
  saveProject();
  canvasDragState = null;
});
els.canvas.addEventListener("pointerleave", () => {
  if (!canvasDragState) {
    els.canvas.classList.remove("can-pan");
    els.canvas.style.cursor = "";
  }
});
els.canvas.addEventListener("dragover", (event) => event.preventDefault());
els.canvas.addEventListener("drop", (event) => {
  event.preventDefault();
  const index = canvasSlotAt(event.clientX, event.clientY);
  const imageId = event.dataTransfer.getData("text/plain");
  if (index >= 0 && imageById(imageId)) setSlotImage(index, imageId);
});

[
  ["gapRange", "gap"],
  ["marginRange", "margin"],
  ["radiusRange", "radius"],
  ["strokeRange", "stroke"],
].forEach(([id, key]) => {
  els[id].addEventListener("input", () => {
    project[key] = Number(els[id].value);
    saveProject();
    renderCanvas();
    renderControls();
  });
});

els.frameColor.addEventListener("input", () => {
  project.frameColor = els.frameColor.value;
  saveProject();
  renderCanvas();
});
els.strokeColor.addEventListener("input", () => {
  project.strokeColor = els.strokeColor.value;
  saveProject();
  renderCanvas();
});
els.backgroundImageBtn.addEventListener("click", () => els.backgroundImageInput.click());
els.backgroundImageInput.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file?.type.startsWith("image/")) readBackgroundImage(file);
  event.target.value = "";
});
els.clearBackgroundBtn.addEventListener("click", () => {
  if (project.backgroundImage?.fromImport && project.backgroundImage.src.startsWith("blob:")) {
    URL.revokeObjectURL(project.backgroundImage.src);
  }
  project.backgroundImage = null;
  saveProject();
  render();
});
els.fitCoverBtn.addEventListener("click", () => setSelectedFit("cover"));
els.fitContainBtn.addEventListener("click", () => setSelectedFit("contain"));
els.clearSlotBtn.addEventListener("click", () => {
  normalizedSlots()[project.selectedSlot] = { fit: "cover" };
  saveProject();
  render();
});
els.downloadTemplateBtn.addEventListener("click", () => downloadPng("template"));
els.downloadMockupBtn.addEventListener("click", () => downloadPng("mockup"));
els.downloadSvgBtn.addEventListener("click", downloadSvg);
els.downloadJsonBtn.addEventListener("click", downloadProjectJson);
els.saveProjectBtn.addEventListener("click", saveProject);
els.newProjectBtn.addEventListener("click", () => {
  project.images.forEach((image) => {
    if (image.fromImport && image.src.startsWith("blob:")) URL.revokeObjectURL(image.src);
  });
  if (project.backgroundImage?.fromImport && project.backgroundImage.src.startsWith("blob:")) {
    URL.revokeObjectURL(project.backgroundImage.src);
  }
  project = defaultProject();
  saveProject();
  render();
});
window.addEventListener("resize", renderCanvas);

loadFolderImages().then(render);
