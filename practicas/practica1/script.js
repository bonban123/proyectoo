// Script para mostrar/ocultar contacto
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btnContacto");
  const contacto = document.getElementById("contacto");

  btn.addEventListener("click", () => {
    if (contacto.classList.contains("oculto")) {
      contacto.classList.remove("oculto");
      btn.textContent = "Ocultar contacto";
    } else {
      contacto.classList.add("oculto");
      btn.textContent = "Mostrar contacto";
    }
  });
});