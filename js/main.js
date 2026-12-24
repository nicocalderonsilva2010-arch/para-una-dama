window.addEventListener("DOMContentLoaded", () => {
  window.LiquidAnimations.initParticles();
  window.LiquidAnimations.initReveal();
  window.LiquidInteractions.init();

  document.querySelectorAll("button").forEach(button => {
    button.addEventListener("pointerdown", () => button.classList.add("pressed"));
    button.addEventListener("pointerup", () => button.classList.remove("pressed"));
    button.addEventListener("pointerleave", () => button.classList.remove("pressed"));
  });
});
