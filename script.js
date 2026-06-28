const container = document.getElementById("container");
const input = document.getElementById("textInput");
const btn = document.getElementById("applyBtn");
const selBox = document.getElementById("selection-box");

let chars = [];
let selected = new Set();

let isDragging = false;
let dragGroup = [];
let startX = 0,
  startY = 0;
let dragStartPos = null;

let isBoxSelecting = false;
let boxStartX = 0,
  boxStartY = 0;

btn.addEventListener("click", () => create(input.value.trim()));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") create(input.value.trim());
});

function create(text) {
  container.querySelectorAll(".char").forEach((el) => el.remove());
  chars = [];
  selected.clear();
  document.getElementById("emptyState").style.display = text ? "none" : "flex";

  [...text].forEach((ch, i) => {
    const el = document.createElement("div");
    el.className = "char";
    el.textContent = ch;

    el.style.left = 40 + i * 65 + "px";
    el.style.top = "60px";

    el.addEventListener("mousedown", onCharMouseDown);
    container.appendChild(el);
    chars.push(el);
  });
}

function onCharMouseDown(e) {
  if (e.button !== 0) return;
  e.stopPropagation();

  const el = e.currentTarget;

  if (e.ctrlKey) {
    if (selected.has(el)) {
      selected.delete(el);
      el.classList.remove("selected");
    } else {
      selected.add(el);
      el.classList.add("selected");
    }
    return;
  }

  if (!selected.has(el)) {
    selected.forEach((c) => c.classList.remove("selected"));
    selected.clear();
    selected.add(el);
    el.classList.add("selected");
  }

  isDragging = true;
  dragGroup = Array.from(selected);
  startX = e.clientX;
  startY = e.clientY;

  if (dragGroup.length === 1) {
    dragStartPos = { left: el.style.left, top: el.style.top };
  }

  dragGroup.forEach((c) => {
    c.classList.add("dragging");
    c.dataset.initX = parseInt(c.style.left || 0);
    c.dataset.initY = parseInt(c.style.top || 0);
  });

  document.addEventListener("mousemove", onCharMouseMove);
  document.addEventListener("mouseup", onCharMouseUp);
}

function onCharMouseMove(e) {
  if (!isDragging) return;

  const dx = e.clientX - startX;
  const dy = e.clientY - startY;

  dragGroup.forEach((c) => {
    let x = parseInt(c.dataset.initX) + dx;
    let y = parseInt(c.dataset.initY) + dy;

    const maxX = container.clientWidth - c.offsetWidth;
    const maxY = container.clientHeight - c.offsetHeight;

    x = Math.max(0, Math.min(maxX, x));
    y = Math.max(0, Math.min(maxY, y));

    c.style.left = x + "px";
    c.style.top = y + "px";
  });
}

function onCharMouseUp(e) {
  isDragging = false;
  document.removeEventListener("mousemove", onCharMouseMove);
  document.removeEventListener("mouseup", onCharMouseUp);

  dragGroup.forEach((c) => c.classList.remove("dragging"));

  if (dragGroup.length === 1) {
    const dragged = dragGroup[0];
    const r1 = dragged.getBoundingClientRect();

    const cx = r1.left + r1.width / 2;
    const cy = r1.top + r1.height / 2;

    for (let target of chars) {
      if (target === dragged) continue;

      const r2 = target.getBoundingClientRect();
      if (cx > r2.left && cx < r2.right && cy > r2.top && cy < r2.bottom) {
        dragged.style.left = target.style.left;
        dragged.style.top = target.style.top;

        target.style.left = dragStartPos.left;
        target.style.top = dragStartPos.top;
        break;
      }
    }
  }
}

container.addEventListener("mousedown", (e) => {
  if (e.button !== 0 || e.target.classList.contains("char")) return;

  isBoxSelecting = true;
  selected.forEach((c) => c.classList.remove("selected"));
  selected.clear();

  const rect = container.getBoundingClientRect();
  boxStartX = e.clientX - rect.left;
  boxStartY = e.clientY - rect.top;

  selBox.style.display = "block";
  selBox.style.left = boxStartX + "px";
  selBox.style.top = boxStartY + "px";
  selBox.style.width = "0px";
  selBox.style.height = "0px";

  document.addEventListener("mousemove", onBoxMove);
  document.addEventListener("mouseup", onBoxUp);
});

function onBoxMove(e) {
  if (!isBoxSelecting) return;

  const rect = container.getBoundingClientRect();
  const currentX = e.clientX - rect.left;
  const currentY = e.clientY - rect.top;

  selBox.style.left = Math.min(boxStartX, currentX) + "px";
  selBox.style.top = Math.min(boxStartY, currentY) + "px";
  selBox.style.width = Math.abs(currentX - boxStartX) + "px";
  selBox.style.height = Math.abs(currentY - boxStartY) + "px";
}

function onBoxUp() {
  isBoxSelecting = false;
  const boxRect = selBox.getBoundingClientRect();
  selBox.style.display = "none";

  chars.forEach((c) => {
    const r = c.getBoundingClientRect();
    const overlap = !(
      r.right < boxRect.left ||
      r.left > boxRect.right ||
      r.bottom < boxRect.top ||
      r.top > boxRect.bottom
    );

    if (overlap) {
      c.classList.add("selected");
      selected.add(c);
    }
  });

  document.removeEventListener("mousemove", onBoxMove);
  document.removeEventListener("mouseup", onBoxUp);
}

create(input.value.trim());
