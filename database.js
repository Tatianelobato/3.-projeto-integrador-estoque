const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./estoque.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS fornecedores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cnpj TEXT NOT NULL UNIQUE,
      endereco TEXT NOT NULL,
      telefone TEXT NOT NULL,
      email TEXT NOT NULL,
      contato TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      codigo_barras TEXT UNIQUE,
      descricao TEXT NOT NULL,
      quantidade INTEGER DEFAULT 0,
      categoria TEXT NOT NULL,
      validade TEXT,
      imagem TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS produto_fornecedor (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      produto_id INTEGER NOT NULL,
      fornecedor_id INTEGER NOT NULL,
      FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
      FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id) ON DELETE CASCADE,
      UNIQUE(produto_id, fornecedor_id)
    )
  `);
});

module.exports = db;
