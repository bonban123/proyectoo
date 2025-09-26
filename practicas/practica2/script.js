let victorias = 0, derrotas = 0, empates = 0;

function jugar(eleccionUsuario) {
  const opciones = ["Piedra", "Papel", "Tijera"];
  const eleccionPC = opciones[Math.floor(Math.random() * 3)];
  let resultado = "";

  if (eleccionUsuario === eleccionPC) {
    resultado = "¡Empate!";
    empates++;
  } else if (
    (eleccionUsuario === "Piedra" && eleccionPC === "Tijera") ||
    (eleccionUsuario === "Papel" && eleccionPC === "Piedra") ||
    (eleccionUsuario === "Tijera" && eleccionPC === "Papel")
  ) {
    resultado = "¡Ganaste! 🎉";
    victorias++;
  } else {
    resultado = "¡Perdiste! 😢";
    derrotas++;
  }

  document.getElementById("resultado").innerText =
    `Tú elegiste: ${eleccionUsuario} | PC eligió: ${eleccionPC} → ${resultado}`;
  document.getElementById("contador").innerText =
    `Victorias: ${victorias} | Derrotas: ${derrotas} | Empates: ${empates}`;
}