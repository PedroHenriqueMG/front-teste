import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/database"

export async function GET() {
  try {
    const db = await getDatabase()

    // Get total forms
    const totalFormsResult = await new Promise<{ count: number }>((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM formulario', (err, row) => {
        if (err) reject(err)
        else resolve(row as { count: number })
      })
    })
    const totalForms = totalFormsResult.count

    // Get total responses
    const totalResponsesResult = await new Promise<{ count: number }>((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM respostas_formulario', (err, row) => {
        if (err) reject(err)
        else resolve(row as { count: number })
      })
    })
    const totalResponses = totalResponsesResult.count

    // Get form analytics
    const forms = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          f.*,
          COUNT(DISTINCT p.id) as question_count,
          COUNT(DISTINCT rf.id) as response_count
        FROM formulario f
        LEFT JOIN pergunta p ON f.id = p.id_formulario
        LEFT JOIN respostas_formulario rf ON f.id = rf.id_formulario
        GROUP BY f.id
        ORDER BY f.created_at DESC
      `, (err, rows) => {
        if (err) reject(err)
        else resolve(rows)
      })
    })

    return NextResponse.json({
      totalForms: totalForms,
      totalResponses: totalResponses,
      forms,
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
