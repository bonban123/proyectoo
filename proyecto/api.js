const apiUrl = 'http://localhost:3000/scores'; // Cambiar por URL backend desplegado

async function saveScore(name, score, level) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({name, score, level})
  });
  if (!response.ok) throw new Error('No se pudo guardar puntuación en servidor');
  return await response.json();
}

function saveScoreLocal(name, score, level) {
  const localScores = JSON.parse(localStorage.getItem('localScores')) || [];
  localScores.push({name, score, level, date: new Date().toISOString()});
  localStorage.setItem('localScores', JSON.stringify(localScores));
}

