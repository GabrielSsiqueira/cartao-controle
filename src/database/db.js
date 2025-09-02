import { openDatabaseAsync } from 'expo-sqlite';

// A `db` agora é uma Promise. Todas as funções que a usam devem aguardá-la.
const dbPromise = openDatabaseAsync('cartaoControle.db');


// ----------------------------------------------------------
// Iniciar banco de dados
// ----------------------------------------------------------

export const initDB = async () => {
    try {
        const db = await dbPromise; // Espera a conexão com o banco de dados
        
        await db.execAsync(`
            PRAGMA foreign_keys = ON;
            
            CREATE TABLE IF NOT EXISTS superusuario (
               id_super_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
               nome TEXT,
               email TEXT,
               senha TEXT
            );
        
            CREATE TABLE IF NOT EXISTS cartao (
               id_cartao INTEGER PRIMARY KEY AUTOINCREMENT,
               nome TEXT,
               banco TEXT,
               data_vencimento TEXT,
               id_super_usuario INTEGER,
               FOREIGN KEY(id_super_usuario) REFERENCES superusuario(id_super_usuario)
            );

            CREATE TABLE IF NOT EXISTS usuario (
                id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT,
                vinculo TEXT,
                id_cartao INTEGER,
                FOREIGN KEY (id_cartao) REFERENCES cartao(id_cartao)
            );

            CREATE TABLE IF NOT EXISTS compra (
                id_compra INTEGER PRIMARY KEY AUTOINCREMENT,
                valor_total REAL,
                parcelas INTEGER,
                local TEXT,
                id_cartao INTEGER,
                id_usuario INTEGER,
                FOREIGN KEY (id_cartao) REFERENCES cartao(id_cartao),
                FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
            );

            CREATE TABLE IF NOT EXISTS parcela_compra (
                id_parcela INTEGER PRIMARY KEY AUTOINCREMENT,
                id_compra INTEGER,
                numero_parcela INTEGER,
                valor_parcela REAL,
                data_vencimento TEXT,
                data_pagamento TEXT,
                paga INTEGER,
                FOREIGN KEY (id_compra) REFERENCES compra(id_compra)
            );
        `);
        
        console.log("Tabelas criadas e chaves estrangeiras ativadas com sucesso!");
    } catch (err) {
        console.log("Erro ao inicializar o banco de dados:", err);
        throw err;
    }
};

// ------------------------------------------------------
// função generica
// -----------------------------------------------------
export const dbExec = async (query, params = []) => {
    const db = await dbPromise; // Aguarda a conexão com o banco
    return db.runAsync(query, params);
};

export const dbGetAll = async (query, params = []) => {
    const db = await dbPromise; // Aguarda a conexão com o banco
    return db.getAllAsync(query, params);
};

// -------------------------------------------------------
// Função para superusuario
// -------------------------------------------------------

export const addSuperUsuario = async (nome, email, senha) => {
    const result = await dbExec(
        `INSERT INTO superusuario (nome, email, senha) VALUES (?, ?, ?)`,
        [nome, email, senha]
    );
    return result.lastInsertRowId;
};

export const loginSuperUsuario = async (email, senha) => {
    const rows = await dbGetAll(
       `SELECT * FROM superusuario WHERE email = ? AND senha = ?`,
       [email, senha]
    );
    return rows;
};

export const getSuperUsuarioCount = async () => {
    const rows = await dbGetAll(
       `SELECT COUNT(*) as count FROM superusuario`
    );
    return rows[0].count;
};

export const getSuperUsuario = async () => {
    const rows = await dbGetAll(
       `SELECT * FROM superusuario`
    );
    return rows;
};

// --------------------------------------------------------------
// funções para Cartão 
// --------------------------------------------------------------

export const addCartao = async (nome, banco, data_vencimento, id_super_usuario) => {
    const result = await dbExec(
        `INSERT INTO cartao (nome, banco, data_vencimento, id_super_usuario) VALUES (?, ?, ?, ?)`,
        [nome, banco, data_vencimento, id_super_usuario]
    );
    return result.lastInsertRowId;
};

export const getCartoes = async (id_super_usuario) =>{
    const rows = await dbGetAll(
      `SELECT * FROM cartao WHERE id_super_usuario = ?`,
      [id_super_usuario]
    );
    return rows;
};

// --------------------------------------------------------
// Funções para Usuario 
// --------------------------------------------------------

export const addUsuario = async (nome, vinculo, id_cartao) => {
    const result = await dbExec(
       `INSERT INTO usuario (nome, vinculo, id_cartao) VALUES (?, ?, ?)`,
       [nome, vinculo, id_cartao]
    );
    return result.lastInsertRowId;
};

export const getUsuarios = async (id_cartao) => {
    const rows = await dbGetAll(
      `SELECT * FROM usuario WHERE id_cartao = ?`,
      [id_cartao]
    );
    return rows;
};

// --------------------------------------------------------
// funções para Compra 
// --------------------------------------------------------

export const addCompra = async (valor_total, parcelas, local, data, id_cartao, id_usuario) => {
    const result = await dbExec(
       `INSERT INTO compra (valor_total, parcelas, local, data, id_cartao, id_usuario) VALUES (?, ?, ?, ?, ?, ?)`,
       [valor_total, parcelas, local, data, id_cartao, id_usuario]
    );
    return result.lastInsertRowId;
};

export const getCompra = async (id_cartao) => {
    const rows = await dbGetAll(
       `SELECT 
            compra.*,
            usuario.nome AS nome_usuario
        FROM compra
        LEFT JOIN usuario ON compra.id_usuario = usuario.id_usuario
        WHERE compra.id_cartao = ? ORDER BY data DESC
       `,
       [id_cartao]
    );
    return rows;
};

export const getCompraCountByCartao = async (id_cartao) => {
    const rows = await dbGetAll(
        `SELECT COUNT(*) as count FROM compra WHERE id_cartao = ?`,
        [id_cartao]
    );
    return roew[0].count;
};

// -------------------------------------------------------------
// funções para Parcelas
// -------------------------------------------------------------

export const addCompraComParcelas = async (valor_total, parcelas, local, id_cartao, id_usuario) => {
    try {
        const id_compra = await addCompra(valor_total, parcelas, local, id_cartao, id_usuario);
        const valor_parcela = valor_total / parcelas;
        
        for (let i = 1; i <= parcelas; i++) {
            await dbExec(
                `INSERT INTO parcela_compra (id_compra, numero_parcela, valor_parcela, paga, data_pagamento) VALUES (?, ?, ?, ?, ?)`,
                [id_compra, i, valor_parcela, 0, null]
            );
        }
        
        console.log("Compra e parcelas criadas com sucesso! ID da compra:", id_compra);
        return id_compra;
    } catch (err) {
        console.log("Erro ao criar compra e parcelas:", err);
        throw err;
    }
};

export const getParcelas = async (id_compra) => {
    const rows = await dbGetAll(
       `SELECT 
            pc.*,
            c.valor_total,
            c.local,
            u.nome AS nome_usuario
        FROM parcela_compra AS pc
        JOIN compra AS c ON pc.id_compra = c.id_compra
        JOIN usuario AS u ON c.id_usuario = u.id_usuario
        WHERE pc.id_compra = ? ORDER BY pc.numero_parcela ASC
       `,
       [id_compra]
    );
    return rows;
};