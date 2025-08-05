import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, generateId } from "@/lib/database"

export async function GET() {
  try {
    const db = await getDatabase()

    const forms = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          f.*,
          COUNT(p.id) as question_count
        FROM formulario f
        LEFT JOIN pergunta p ON f.id = p.id_formulario
        GROUP BY f.id
        ORDER BY f.created_at DESC
      `, (err, rows) => {
        if (err) reject(err)
        else resolve(rows)
      })
    })

    return NextResponse.json(forms)
  } catch (error) {
    console.error("Error fetching forms:", error)
    return NextResponse.json({ error: "Failed to fetch forms" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { titulo, descricao, questions } = await request.json()

    // Create form
    const formId = generateId()
    await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO formulario (id, titulo, descricao, ordem)
        VALUES (?, ?, ?, ?)
      `, [formId, titulo, descricao || "", 0], (err) => {
        if (err) reject(err)
        else resolve(undefined)
      })
    })

    // Create questions and options
    for (const question of questions) {
      const questionId = generateId()
      await new Promise((resolve, reject) => {
        db.run(`
          INSERT INTO pergunta (
            id, id_formulario, titulo, codigo, orientacao_resposta, 
            ordem, obrigatoria, sub_pergunta, tipo_pergunta
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          questionId, formId, question.titulo, question.codigo, 
          question.orientacao_resposta || "", question.ordem, 
          question.obrigatoria, question.sub_pergunta, question.tipo_pergunta
        ], (err) => {
          if (err) reject(err)
          else resolve(undefined)
        })
      })

      // Create options if needed
      if (question.options && question.options.length > 0) {
        for (const option of question.options) {
          const optionId = generateId()
          await new Promise((resolve, reject) => {
            db.run(`
              INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta)
              VALUES (?, ?, ?, ?, ?)
            `, [optionId, questionId, option.resposta, option.ordem, option.resposta_aberta], (err) => {
              if (err) reject(err)
              else resolve(undefined)
            })
          })

          // Create conditional mappings
          if (option.conditional_questions && option.conditional_questions.length > 0) {
            for (const conditionalQuestionId of option.conditional_questions) {
              await new Promise((resolve, reject) => {
                db.run(`
                  INSERT INTO opcoes_resposta_pergunta (id, id_opcao_resposta, id_pergunta)
                  VALUES (?, ?, ?)
                `, [generateId(), optionId, conditionalQuestionId], (err) => {
                  if (err) reject(err)
                  else resolve(undefined)
                })
              })
            }
          }
        }
      }
    }

    // Get the created form
    const createdForm = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM formulario WHERE id = ?', [formId], (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    return NextResponse.json(createdForm)
  } catch (error) {
    console.error("Error creating form:", error)
    return NextResponse.json({ error: "Failed to create form" }, { status: 500 })
  }
}
