import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Users, FileText, TrendingUp } from "lucide-react"
import { getDatabase } from "@/lib/database"

async function getAnalytics() {
  try {
    const db = await getDatabase()

    // Get total forms
    const totalFormsResult = await new Promise<any>((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM formulario', (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    // Get total responses
    const totalResponsesResult = await new Promise<any>((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM respostas_formulario', (err, row) => {
        if (err) reject(err)
        else resolve(row)
      })
    })

    // Get form analytics
    const forms = await new Promise<any[]>((resolve, reject) => {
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
        else resolve(rows || [])
      })
    })

    return {
      totalForms: Number.parseInt(totalFormsResult?.count || '0'),
      totalResponses: Number.parseInt(totalResponsesResult?.count || '0'),
      forms,
    }
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return { forms: [], totalResponses: 0, totalForms: 0 }
  }
}

export default async function AnalyticsPage() {
  const analytics = await getAnalytics()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-2">Track your form performance and responses</p>
      </div>

      {/* Overview Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forms</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalForms}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalResponses}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Response Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.totalForms > 0 ? Math.round((analytics.totalResponses / analytics.totalForms) * 100) / 100 : 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Forms</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalForms}</div>
          </CardContent>
        </Card>
      </div>

      {/* Form Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Form Performance</CardTitle>
          <CardDescription>Response statistics for each form</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.forms.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p>No forms with responses yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {analytics.forms.map((form: any) => (
                <div key={form.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-semibold">{form.titulo}</h3>
                    <p className="text-sm text-gray-600 mt-1">{form.descricao || "No description"}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{form.response_count || 0}</div>
                      <div className="text-xs text-gray-500">Responses</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{form.question_count || 0}</div>
                      <div className="text-xs text-gray-500">Questions</div>
                    </div>
                    <Badge variant="secondary">{new Date(form.created_at).toLocaleDateString()}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
