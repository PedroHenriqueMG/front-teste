import sqlite3 from 'sqlite3'
import path from 'path'
import fs from 'fs'

// Ensure the database directory exists
const dbDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

const dbPath = path.join(dbDir, 'forms.db')

// Create a singleton database instance
let db: sqlite3.Database | null = null

export function getDatabase(): Promise<sqlite3.Database> {
  return new Promise((resolve, reject) => {
    if (!db) {
      db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          reject(err)
          return
        }
        
        // Enable foreign keys
        db!.run('PRAGMA foreign_keys = ON')
        
        // Create tables if they don't exist
        createTables(db!).then(() => {
          resolve(db!)
        }).catch(reject)
      })
    } else {
      resolve(db)
    }
  })
}

function createTables(db: sqlite3.Database): Promise<void> {
  return new Promise((resolve, reject) => {
    const tables = [
      `CREATE TABLE IF NOT EXISTS formulario (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        descricao TEXT,
        ordem INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS pergunta (
        id TEXT PRIMARY KEY,
        id_formulario TEXT NOT NULL,
        titulo TEXT NOT NULL,
        codigo TEXT NOT NULL,
        orientacao_resposta TEXT,
        ordem INTEGER NOT NULL,
        obrigatoria BOOLEAN DEFAULT FALSE,
        sub_pergunta BOOLEAN DEFAULT FALSE,
        tipo_pergunta TEXT NOT NULL CHECK (tipo_pergunta IN (
          'Sim_Nao', 
          'multipla_escolha', 
          'unica_escolha', 
          'texto_livre', 
          'Inteiro', 
          'Numero_com_duas_casas_decimais'
        )),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_formulario) REFERENCES formulario(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS opcoes_respostas (
        id TEXT PRIMARY KEY,
        id_pergunta TEXT NOT NULL,
        resposta TEXT NOT NULL,
        ordem INTEGER NOT NULL,
        resposta_aberta BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_pergunta) REFERENCES pergunta(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS opcoes_resposta_pergunta (
        id TEXT PRIMARY KEY,
        id_opcao_resposta TEXT NOT NULL,
        id_pergunta TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_opcao_resposta) REFERENCES opcoes_respostas(id) ON DELETE CASCADE,
        FOREIGN KEY (id_pergunta) REFERENCES pergunta(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS respostas_formulario (
        id TEXT PRIMARY KEY,
        id_formulario TEXT NOT NULL,
        respondent_id TEXT,
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_formulario) REFERENCES formulario(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS respostas_pergunta (
        id TEXT PRIMARY KEY,
        id_resposta_formulario TEXT NOT NULL,
        id_pergunta TEXT NOT NULL,
        resposta TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_resposta_formulario) REFERENCES respostas_formulario(id) ON DELETE CASCADE,
        FOREIGN KEY (id_pergunta) REFERENCES pergunta(id) ON DELETE CASCADE
      )`
    ]

    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_pergunta_formulario ON pergunta(id_formulario)',
      'CREATE INDEX IF NOT EXISTS idx_opcoes_pergunta ON opcoes_respostas(id_pergunta)',
      'CREATE INDEX IF NOT EXISTS idx_conditional_mapping ON opcoes_resposta_pergunta(id_opcao_resposta, id_pergunta)',
      'CREATE INDEX IF NOT EXISTS idx_respostas_formulario ON respostas_formulario(id_formulario)',
      'CREATE INDEX IF NOT EXISTS idx_respostas_pergunta ON respostas_pergunta(id_resposta_formulario)'
    ]

    let completed = 0
    const total = tables.length + indexes.length

    const checkComplete = () => {
      completed++
      if (completed === total) {
        resolve()
      }
    }

    // Create tables
    tables.forEach(table => {
      db.run(table, (err) => {
        if (err) reject(err)
        else checkComplete()
      })
    })

    // Create indexes
    indexes.forEach(index => {
      db.run(index, (err) => {
        if (err) reject(err)
        else checkComplete()
      })
    })
  })
}

// Helper function to generate UUID-like IDs
export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// Close database connection (useful for cleanup)
export function closeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) reject(err)
        else {
          db = null
          resolve()
        }
      })
    } else {
      resolve()
    }
  })
} 