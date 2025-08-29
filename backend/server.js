const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Banco de dados SQLite
const db = new sqlite3.Database("./database.sqlite", (err) => {
  if (err) {
    console.error("Erro ao conectar ao banco de dados:", err.message);
  } else {
    console.log("Banco conectado com sucesso.");
  }
});

// Cria tabela se não existir
db.run(`
  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE
  )
`);

// Rota para inscrição
app.post("/subscribe", (req, res) => {
  const { name, email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "E-mail é obrigatório." });
  }

  const sql = `INSERT INTO subscribers (name, email) VALUES (?, ?)`;

  db.run(sql, [name, email], function (err) {
    if (err) {
      if (err.message.includes("UNIQUE")) {
        return res.status(400).json({ message: "E-mail já cadastrado." });
      }
      return res.status(500).json({ message: "Erro ao salvar no banco." });
    }
    return res.status(201).json({ message: "Inscrição realizada com sucesso!" });
  });
});

// Rota para descadastro
app.delete("/unsubscribe", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "E-mail é obrigatório." });
  }

  const sql = `DELETE FROM subscribers WHERE email = ?`;

  db.run(sql, [email], function (err) {
    if (err) {
      return res.status(500).json({ message: "Erro ao remover inscrição." });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "E-mail não encontrado." });
    }
    return res.status(200).json({ message: "Descadastrado com sucesso." });
  });
});

// Rota para listar inscritos (apenas para testes)
app.get("/subscribers", (req, res) => {
  db.all(`SELECT * FROM subscribers`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Erro ao buscar inscritos." });
    }
    return res.status(200).json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
