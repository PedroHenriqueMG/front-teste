import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle, FileText, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Dynamic Form Builder</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create intelligent forms with conditional logic, collect responses, and analyze data - all in one powerful
            platform.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <PlusCircle className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Create Forms</CardTitle>
              <CardDescription>Build dynamic forms with conditional logic and multiple question types</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/forms/create">
                <Button className="w-full">Create New Form</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <FileText className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Manage Forms</CardTitle>
              <CardDescription>View, edit, and manage all your existing forms in one place</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/forms">
                <Button variant="outline" className="w-full bg-transparent">
                  View All Forms
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center">
              <BarChart3 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <CardTitle>Analytics</CardTitle>
              <CardDescription>Analyze responses and gain insights from your form data</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/analytics">
                <Button variant="outline" className="w-full bg-transparent">
                  View Analytics
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Key Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold mb-2">Conditional Logic</h3>
              <p className="text-sm text-gray-600">Show/hide questions based on previous answers</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="font-semibold mb-2">Multiple Question Types</h3>
              <p className="text-sm text-gray-600">Text, numbers, multiple choice, and more</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="font-semibold mb-2">Real-time Analytics</h3>
              <p className="text-sm text-gray-600">Track responses and analyze data instantly</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🔗</span>
              </div>
              <h3 className="font-semibold mb-2">Easy Sharing</h3>
              <p className="text-sm text-gray-600">Share forms with a simple link</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
