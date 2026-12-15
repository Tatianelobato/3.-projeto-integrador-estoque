const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// --- CONTROLADOR DE FORNECEDORES ---
app.get('/api/fornecedores', (req, res) => {
  db.all('SELECT * FROM fornecedores', [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

app.post('/api/fornecedores', (req, res) => {
  const { nome, cnpj, endereco, telefone, email, contato } = req.body;
  if (!nome || !cnpj || !endereco || !telefone || !email || !contato) {
    return res.status(400).json({ erro: 'Todos os campos obrigatórios devem ser preenchidos.' });
  }
  db.get('SELECT id FROM fornecedores WHERE cnpj = ?', [cnpj], (err, row) => {
    if (row) return res.status(400).json({ erro: 'Fornecedor com esse CNPJ já está cadastrado!' });
    db.run(
      'INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email, contato) VALUES (?, ?, ?, ?, ?, ?)',
      [nome, cnpj, endereco, telefone, email, contato],
      function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: this.lastID, mensagem: 'Fornecedor cadastrado com sucesso!' });
      }
    );
  });
});

// --- CONTROLADOR DE PRODUTOS ---
app.get('/api/produtos', (req, res) => {
  db.all('SELECT * FROM produtos', [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

app.post('/api/produtos', (req, res) => {
  const { nome, codigo_barras, descricao, quantidade, categoria, validade, imagem } = req.body;
  if (!nome || !descricao || !categoria) {
    return res.status(400).json({ erro: 'Nome, descrição e categoria são obrigatórios.' });
  }
  const inserir = () => {
    db.run(
      'INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, validade, imagem) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nome, codigo_barras || null, descricao, quantidade || 0, categoria, validade || null, imagem || null],
      function (err) {
        if (err) return res.status(500).json({ erro: err.message });
        res.status(201).json({ id: this.lastID, mensagem: 'Produto cadastrado com sucesso!' });
      }
    );
  };
  if (codigo_barras) {
    db.get('SELECT id FROM produtos WHERE codigo_barras = ?', [codigo_barras], (err, row) => {
      if (row) return res.status(400).json({ erro: 'Produto com este código de barras já está cadastrado!' });
      inserir();
    });
  } else {
    inserir();
  }
});

// --- CONTROLADOR DE ASSOCIAÇÃO (N:N) ---
app.get('/api/produtos/:id/fornecedores', (req, res) => {
  const sql = `
    SELECT f.id, f.nome, f.cnpj FROM fornecedores f
    INNER JOIN produto_fornecedor pf ON f.id = pf.fornecedor_id
    WHERE pf.produto_id = ?
  `;
  db.all(sql, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

app.post('/api/associacoes', (req, res) => {
  const { produto_id, fornecedor_id } = req.body;
  if (!produto_id || !fornecedor_id) return res.status(400).json({ erro: 'Selecione o produto e o fornecedor.' });

  db.get('SELECT id FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?', [produto_id, fornecedor_id], (err, row) => {
    if (row) return res.status(400).json({ erro: 'Fornecedor já está associado a este produto!' });
    db.run('INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)', [produto_id, fornecedor_id], function (err) {
      if (err) return res.status(500).json({ erro: err.message });
      res.status(201).json({ mensagem: 'Fornecedor associado com sucesso ao produto!' });
    });
  });
});

app.delete('/api/associacoes/:produto_id/:fornecedor_id', (req, res) => {
  db.run('DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?', [req.params.produto_id, req.params.fornecedor_id], function (err) {
    if (err) return res.status(500).json({ erro: err.message });
    res.json({ mensagem: 'Fornecedor desassociado com sucesso!' });
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Sistema rodando na porta ${PORT}`));
