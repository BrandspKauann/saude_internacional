const strip = document.querySelector(".ed-hospitals");
const track = strip.querySelector(".ed-hospitals-track");
const toggle = strip.querySelector(".ed-hospitals-toggle");
const duplicate = track.firstElementChild.cloneNode(true);
duplicate.setAttribute("aria-hidden", "true");
track.append(duplicate);
strip.setAttribute("data-motion", "");
toggle.hidden = false;

toggle.addEventListener("click", () => {
  const paused = strip.toggleAttribute("data-paused");
  const label = paused ? "Retomar faixa de hospitais" : "Pausar faixa de hospitais";
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
});
