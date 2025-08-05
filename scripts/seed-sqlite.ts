import { getDatabase, generateId } from '../lib/database'
import sqlite3 from 'sqlite3'

// Helper function to run queries
function runQuery(db: sqlite3.Database, sql: string, params: any[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

async function seedDatabase() {
  const db = await getDatabase()

  try {
    // Clear existing data (ignore errors if tables don't exist)
    try {
      await runQuery(db, 'DELETE FROM respostas_pergunta')
      await runQuery(db, 'DELETE FROM respostas_formulario')
      await runQuery(db, 'DELETE FROM opcoes_resposta_pergunta')
      await runQuery(db, 'DELETE FROM opcoes_respostas')
      await runQuery(db, 'DELETE FROM pergunta')
      await runQuery(db, 'DELETE FROM formulario')
    } catch (error) {
      // Tables might not exist yet, which is fine
      console.log('Clearing existing data (tables may not exist yet)')
    }

    // Sample forms
    const form1Id = '550e8400-e29b-41d4-a716-446655440001'
    const form2Id = '550e8400-e29b-41d4-a716-446655440002'

    await runQuery(db, `
      INSERT INTO formulario (id, titulo, descricao, ordem) 
      VALUES (?, ?, ?, ?)
    `, [form1Id, 'Customer Satisfaction Survey', 'Help us improve our services', 1])

    await runQuery(db, `
      INSERT INTO formulario (id, titulo, descricao, ordem) 
      VALUES (?, ?, ?, ?)
    `, [form2Id, 'Event Registration Form', 'Register for our upcoming event', 2])

    // Sample questions for Customer Satisfaction Survey
    const question1Id = '550e8400-e29b-41d4-a716-446655440011'
    const question2Id = '550e8400-e29b-41d4-a716-446655440012'
    const question3Id = '550e8400-e29b-41d4-a716-446655440013'

    await runQuery(db, `
      INSERT INTO pergunta (id, id_formulario, titulo, codigo, orientacao_resposta, ordem, obrigatoria, sub_pergunta, tipo_pergunta) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [question1Id, form1Id, 'How satisfied are you with our service?', 'satisfaction', 'Please rate your overall satisfaction', 1, true, false, 'unica_escolha'])

    await runQuery(db, `
      INSERT INTO pergunta (id, id_formulario, titulo, codigo, orientacao_resposta, ordem, obrigatoria, sub_pergunta, tipo_pergunta) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [question2Id, form1Id, 'Would you recommend us to others?', 'recommend', 'Please select yes or no', 2, true, false, 'Sim_Nao'])

    await runQuery(db, `
      INSERT INTO pergunta (id, id_formulario, titulo, codigo, orientacao_resposta, ordem, obrigatoria, sub_pergunta, tipo_pergunta) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [question3Id, form1Id, 'What could we improve?', 'improvements', 'Please provide specific feedback', 3, false, true, 'texto_livre'])

    // Sample answer options
    const option1Id = '550e8400-e29b-41d4-a716-446655440021'
    const option2Id = '550e8400-e29b-41d4-a716-446655440022'
    const option3Id = '550e8400-e29b-41d4-a716-446655440023'
    const option4Id = '550e8400-e29b-41d4-a716-446655440024'
    const option5Id = '550e8400-e29b-41d4-a716-446655440025'

    await runQuery(db, `
      INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) 
      VALUES (?, ?, ?, ?, ?)
    `, [option1Id, question1Id, 'Very Satisfied', 1, false])

    await runQuery(db, `
      INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) 
      VALUES (?, ?, ?, ?, ?)
    `, [option2Id, question1Id, 'Satisfied', 2, false])

    await runQuery(db, `
      INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) 
      VALUES (?, ?, ?, ?, ?)
    `, [option3Id, question1Id, 'Neutral', 3, false])

    await runQuery(db, `
      INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) 
      VALUES (?, ?, ?, ?, ?)
    `, [option4Id, question1Id, 'Dissatisfied', 4, false])

    await runQuery(db, `
      INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) 
      VALUES (?, ?, ?, ?, ?)
    `, [option5Id, question1Id, 'Very Dissatisfied', 5, false])

    // Conditional logic: Show improvement question only if user is dissatisfied
    await runQuery(db, `
      INSERT INTO opcoes_resposta_pergunta (id, id_opcao_resposta, id_pergunta) 
      VALUES (?, ?, ?)
    `, [generateId(), option4Id, question3Id])

    await runQuery(db, `
      INSERT INTO opcoes_resposta_pergunta (id, id_opcao_resposta, id_pergunta) 
      VALUES (?, ?, ?)
    `, [generateId(), option5Id, question3Id])

    console.log('Database seeded successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
  }
}

// Run the seed function
seedDatabase() 