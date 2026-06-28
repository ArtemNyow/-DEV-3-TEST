const container = document.getElementById("container");
const input = document.getElementById("textInput");
const btn = document.getElementById("applyBtn");

let chars = [];

btn.addEventListener("click", () => create(input.value.trim()));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") create(input.value.trim());
});

function create(text) {
  container.querySelectorAll(".char").forEach((el) => el.remove());
  chars = [];
  document.getElementById("emptyState").style.display = text ? "none" : "flex";

  [...text].forEach((ch, i) => {
    const el = document.createElement("div");
    el.className = "char";
    el.textContent = ch;

    el.style.left = 40 + i * 65 + "px";
    el.style.top = "60px";

    container.appendChild(el);
    chars.push(el);
  });
}

create(input.value.trim());
