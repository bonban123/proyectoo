const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const scoresFile = path.join(__dirname, 'data', 'scores.json');

// GET /scores — devuelve top 10 mejores puntuaciones
app.get('/scores', (req, res) => {
  fs.readFile(scoresFile, (err, data) => {
    if (err) return res.status(500).send({ error: 'Error leyendo puntuaciones' });
    const scores = JSON.parse(data);
    scores.sort((a,b) => b.score - a.score);
    res.json(scores.slice(0,10));
  });
});

// POST /scores — guarda nueva puntuación
app.post('/scores', (req, res) => {
  fs.readFile(scoresFile, (err, data) => {
    let scores = [];
    if (!err) {
      try {
        scores = JSON.parse(data);
      } catch {
        scores = [];
      }
    }
    const newScore = req.body;
    if (!newScore.name || !newScore.score || !newScore.level) {
      return res.status(400).send({ error: 'Datos incompletos' });
    }
    scores.push(newScore);
    fs.writeFile(scoresFile, JSON.stringify(scores, null, 2), err => {
      if (err) return res.status(500).send({ error: 'No se pudo guardar la puntuación' });
      res.status(201).json(newScore);
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
