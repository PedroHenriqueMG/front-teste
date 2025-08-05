import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, generateId } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const db = await getDatabase()
    const { formId, responses } = await request.json()

    // Create form response record
    const responseId = generateId()
    await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO respostas_formulario (id, id_formulario, respondent_id)
        VALUES (?, ?, ?)
      `, [responseId, formId, `anonymous-${Date.now()}`], (err) => {
        if (err) reject(err)
        else resolve(undefined)
      })
    })

    // Create individual question responses
    for (const [questionId, response] of Object.entries(responses)) {
      let responseValue = response

      // Handle array responses (multiple choice)
      if (Array.isArray(response)) {
        responseValue = JSON.stringify(response)
      }

      await new Promise((resolve, reject) => {
        db.run(`
          INSERT INTO respostas_pergunta (id, id_resposta_formulario, id_pergunta, resposta)
          VALUES (?, ?, ?, ?)
        `, [generateId(), responseId, questionId, String(responseValue)], (err) => {
          if (err) reject(err)
          else resolve(undefined)
        })
      })
    }

    return NextResponse.json({ success: true, responseId })
  } catch (error) {
    console.error("Error saving response:", error)
    return NextResponse.json({ error: "Failed to save response" }, { status: 500 })
  }
}
