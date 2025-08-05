import { notFound } from "next/navigation"
import FormRenderer from "@/components/form-renderer"
import FormDetailHeader from "@/components/form-detail-header"
import { getDatabase } from "@/lib/database"

async function getForm(id: string) {
  try {
    const db = await getDatabase()

    // Get form details
    const form = await new Promise<any>((resolve, reject) => {
      db.get('SELECT * FROM formulario WHERE id = ?', [id], (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    if (!form) {
      return null
    }

    // Get questions
    const questions = await new Promise<any[]>((resolve, reject) => {
      db.all('SELECT * FROM pergunta WHERE id_formulario = ? ORDER BY ordem ASC', [id], (err, rows) => {
        if (err) reject(err)
        else resolve(rows || [])
      })
    })

    // Get options for each question
    for (const question of questions) {
      const options = await new Promise<any[]>((resolve, reject) => {
        db.all('SELECT * FROM opcoes_respostas WHERE id_pergunta = ? ORDER BY ordem ASC', [question.id], (err, rows) => {
          if (err) reject(err)
          else resolve(rows || [])
        })
      })

      // Get conditional mappings for each option
      for (const option of options) {
        const conditionalQuestions = await new Promise<any[]>((resolve, reject) => {
          db.all('SELECT id_pergunta FROM opcoes_resposta_pergunta WHERE id_opcao_resposta = ?', [option.id], (err, rows) => {
            if (err) reject(err)
            else resolve(rows || [])
          })
        })
        option.conditional_questions = conditionalQuestions.map((cq: any) => cq.id_pergunta)
      }

      question.options = options
    }

    return {
      ...form,
      questions,
    }
  } catch (error) {
    console.error("Error fetching form:", error)
    return null
  }
}

export default async function FormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const form = await getForm(id)

  if (!form) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <FormDetailHeader form={form} />
          <FormRenderer form={form} />
        </div>
      </div>
    </div>
  )
}
