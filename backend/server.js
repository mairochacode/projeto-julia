// backend/server.js
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3001;

// ===== MIDDLEWARES =====
app.use(cors());            // permite o front acessar
app.use(express.json());    // permite ler JSON no body

// ===== BANCO DE DADOS (SQLite) =====
const dbPath = path.resolve(__dirname, 'clientes.db');
const db = new sqlite3.Database(dbPath);

// Cria a tabela se não existir
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL
    )
  `);
});

// ===== ROTAS CRUD =====

// CREATE - criar cliente
app.post('/clientes', (req, res) => {
  const { name, email, phone, city } = req.body;

  if (!name || !email || !phone || !city) {
    return res.status(400).json({ error: 'Preencha todos os campos.' });
  }

  const sql = `INSERT INTO clientes (name, email, phone, city) VALUES (?, ?, ?, ?)`;
  db.run(sql, [name, email, phone, city], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao inserir cliente.' });
    }
    res.status(201).json({ id: this.lastID, name, email, phone, city });
  });
});

// READ - listar todos
app.get('/clientes', (req, res) => {
  const sql = `SELECT * FROM clientes`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar clientes.' });
    }
    res.json(rows);
  });
});

// READ - buscar um por ID
app.get('/clientes/:id', (req, res) => {
  const { id } = req.params;
  const sql = `SELECT * FROM clientes WHERE id = ?`;
  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar cliente.' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }
    res.json(row);
  });
});

// UPDATE - atualizar cliente
app.put('/clientes/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, city } = req.body;

  if (!name || !email || !phone || !city) {
    return res.status(400).json({ error: 'Preencha todos os campos.' });
  }

  const sql = `
    UPDATE clientes
    SET name = ?, email = ?, phone = ?, city = ?
    WHERE id = ?
  `;

  db.run(sql, [name, email, phone, city, id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao atualizar cliente.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }
    res.json({ id: Number(id), name, email, phone, city });
  });
});

// DELETE - apagar cliente
app.delete('/clientes/:id', (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM clientes WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao deletar cliente.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }
    res.json({ message: 'Cliente removido com sucesso.' });
  });
});

// ===== INICIAR SERVIDOR =====
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
