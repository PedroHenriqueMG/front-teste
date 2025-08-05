import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await getDatabase()
    const { id: formId } = await params

    // Get form details
    const form = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM formulario WHERE id = ?', [formId], (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    // Get questions
    const questions = await new Promise((resolve, reject) => {
      db.all(`
        SELECT * FROM pergunta 
        WHERE id_formulario = ?
        ORDER BY ordem ASC
      `, [formId], (err, rows) => {
        if (err) reject(err)
        else resolve(rows)
      })
    })

    // Get options for each question
    for (const question of questions) {
      const options = await new Promise((resolve, reject) => {
        db.all(`
          SELECT * FROM opcoes_respostas 
          WHERE id_pergunta = ?
          ORDER BY ordem ASC
        `, [question.id], (err, rows) => {
          if (err) reject(err)
          else resolve(rows)
        })
      })

      // Get conditional mappings for each option
      for (const option of options) {
        const conditionalQuestions = await new Promise((resolve, reject) => {
          db.all(`
            SELECT id_pergunta FROM opcoes_resposta_pergunta
            WHERE id_opcao_resposta = ?
          `, [option.id], (err, rows) => {
            if (err) reject(err)
            else resolve(rows)
          })
        })
        option.conditional_questions = conditionalQuestions.map((cq: any) => cq.id_pergunta)
      }

      question.options = options
    }

    return NextResponse.json({
      ...form,
      questions,
    })
  } catch (error) {
    console.error("Error fetching form:", error)
    return NextResponse.json({ error: "Failed to fetch form" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await getDatabase()
    const { id: formId } = await params
    const body = await request.json()

    // Check if form exists
    const existingForm = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM formulario WHERE id = ?', [formId], (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    if (!existingForm) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    // Update form details
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE formulario SET titulo = ?, descricao = ? WHERE id = ?',
        [body.titulo, body.descricao, formId],
        (err) => {
          if (err) reject(err)
          else resolve(null)
        }
      )
    })

    // Delete existing questions and options
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM opcoes_resposta_pergunta WHERE id_opcao_resposta IN (SELECT id FROM opcoes_respostas WHERE id_pergunta IN (SELECT id FROM pergunta WHERE id_formulario = ?))', [formId], (err) => {
        if (err) reject(err)
        else resolve(null)
      })
    })

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM opcoes_respostas WHERE id_pergunta IN (SELECT id FROM pergunta WHERE id_formulario = ?)', [formId], (err) => {
        if (err) reject(err)
        else resolve(null)
      })
    })

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM pergunta WHERE id_formulario = ?', [formId], (err) => {
        if (err) reject(err)
        else resolve(null)
      })
    })

    // Insert new questions
    for (const question of body.questions) {
      const questionId = await new Promise<string>((resolve, reject) => {
        db.run(
          'INSERT INTO pergunta (id, id_formulario, titulo, codigo, orientacao_resposta, ordem, obrigatoria, sub_pergunta, tipo_pergunta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [question.id, formId, question.titulo, question.codigo, question.orientacao_resposta, question.ordem, question.obrigatoria, question.sub_pergunta, question.tipo_pergunta],
          function(err) {
            if (err) reject(err)
            else resolve(this.lastID?.toString() || question.id)
          }
        )
      })

      // Insert options for this question
      for (const option of question.options) {
        const optionId = await new Promise<string>((resolve, reject) => {
          db.run(
            'INSERT INTO opcoes_respostas (id, id_pergunta, resposta, ordem, resposta_aberta) VALUES (?, ?, ?, ?, ?)',
            [option.id, questionId, option.resposta, option.ordem, option.resposta_aberta],
            function(err) {
              if (err) reject(err)
              else resolve(this.lastID?.toString() || option.id)
            }
          )
        })

        // Insert conditional question mappings
        for (const conditionalQuestionId of option.conditional_questions) {
          await new Promise((resolve, reject) => {
            db.run(
              'INSERT INTO opcoes_resposta_pergunta (id_opcao_resposta, id_pergunta) VALUES (?, ?)',
              [optionId, conditionalQuestionId],
              (err) => {
                if (err) reject(err)
                else resolve(null)
              }
            )
          })
        }
      }
    }

    return NextResponse.json({ message: "Form updated successfully" })
  } catch (error) {
    console.error("Error updating form:", error)
    return NextResponse.json({ error: "Failed to update form" }, { status: 500 })
  }
}
