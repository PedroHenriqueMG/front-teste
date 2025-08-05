import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Edit, Eye, Trash2, FileText } from "lucide-react"
import { getDatabase } from "@/lib/database"

async function getForms() {
  try {
    const db = await getDatabase()
    const forms = await new Promise<any[]>((resolve, reject) => {
      db.all(`
        SELECT 
          f.*,
          COUNT(DISTINCT p.id) as question_count
        FROM formulario f
        LEFT JOIN pergunta p ON f.id = p.id_formulario
        GROUP BY f.id
        ORDER BY f.created_at DESC
      `, (err, rows) => {
        if (err) reject(err)
        else resolve(rows || [])
      })
    })
    return forms
  } catch (error) {
    console.error("Error fetching forms:", error)
    return []
  }
}

export default async function FormsPage() {
  const forms = await getForms()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Forms</h1>
          <p className="text-gray-600 mt-2">Manage all your dynamic forms</p>
        </div>
        <Link href="/forms/create">
          <Button>
            <PlusCircle className="h-4 w-4 mr-2" />
            Create New Form
          </Button>
        </Link>
      </div>

      {forms.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-gray-400 mb-4">
              <FileText className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No forms yet</h3>
            <p className="text-gray-600 mb-6">Create your first dynamic form to get started</p>
            <Link href="/forms/create">
              <Button>
                <PlusCircle className="h-4 w-4 mr-2" />
                Create Your First Form
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {forms.map((form: any) => (
            <Card key={form.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{form.titulo}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {form.descricao || "No description provided"}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="ml-2">
                    {form.question_count || 0} questions
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Link href={`/forms/${form.id}/edit`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/forms/${form.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 bg-transparent">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  Created: {new Date(form.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
