const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Conectar/criar banco SQLite local
const db = new sqlite3.Database(path.resolve(__dirname, 'database.db'), (err) => {
  if (err) {
    console.error('Erro ao conectar no banco', err.message);
  } else {
    console.log('Banco SQLite conectado.');
  }
});

// Criar tabela convidados se não existir
db.run(`CREATE TABLE IF NOT EXISTS convidados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  contato TEXT NOT NULL,
  confirmado BOOLEAN NOT NULL DEFAULT 0,
  mensagem TEXT
)`);

// Middleware para JSON e arquivos estáticos
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rota para receber o RSVP
app.post('/convidados', (req, res) => {
  const { nome, contato, confirmado, mensagem } = req.body;

  if (!nome || !contato) {
    return res.status(400).json({ error: 'Nome e contato são obrigatórios' });
  }

  db.run(
    `INSERT INTO convidados (nome, contato, confirmado, mensagem) VALUES (?, ?, ?, ?)`,
    [nome, contato, confirmado ? 1 : 0, mensagem || ''],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, id: this.lastID });
    }
  );
});

// Rota simples para teste
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
