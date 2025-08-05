"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Trash2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const QUESTION_TYPES = [
  { value: "Sim_Nao", label: "Yes/No" },
  { value: "multipla_escolha", label: "Multiple Choice" },
  { value: "unica_escolha", label: "Single Choice" },
  { value: "texto_livre", label: "Free Text" },
  { value: "Inteiro", label: "Integer" },
  { value: "Numero_com_duas_casas_decimais", label: "Decimal Number" },
]

interface Question {
  id: string
  titulo: string
  codigo: string
  orientacao_resposta: string
  ordem: number
  obrigatoria: boolean
  sub_pergunta: boolean
  tipo_pergunta: string
  options: Array<{
    id: string
    resposta: string
    ordem: number
    resposta_aberta: boolean
    conditional_questions: string[]
  }>
}

export default function CreateFormPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    titulo: "",
    descricao: "",
  })
  const [questions, setQuestions] = useState<Question[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `temp-${Date.now()}`,
      titulo: "",
      codigo: `q${questions.length + 1}`,
      orientacao_resposta: "",
      ordem: questions.length + 1,
      obrigatoria: false,
      sub_pergunta: false,
      tipo_pergunta: "texto_livre",
      options: [],
    }
    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setQuestions(questions.map((q) => (q.id === questionId ? { ...q, ...updates } : q)))
  }

  const removeQuestion = (questionId: string) => {
    setQuestions(questions.filter((q) => q.id !== questionId))
  }

  const addOption = (questionId: string) => {
    const question = questions.find((q) => q.id === questionId)
    if (!question) return

    const newOption = {
      id: `temp-opt-${Date.now()}`,
      resposta: "",
      ordem: question.options.length + 1,
      resposta_aberta: false,
      conditional_questions: [],
    }

    updateQuestion(questionId, {
      options: [...question.options, newOption],
    })
  }

  const updateOption = (questionId: string, optionId: string, updates: any) => {
    const question = questions.find((q) => q.id === questionId)
    if (!question) return

    const updatedOptions = question.options.map((opt) => (opt.id === optionId ? { ...opt, ...updates } : opt))

    updateQuestion(questionId, { options: updatedOptions })
  }

  const removeOption = (questionId: string, optionId: string) => {
    const question = questions.find((q) => q.id === questionId)
    if (!question) return

    updateQuestion(questionId, {
      options: question.options.filter((opt) => opt.id !== optionId),
    })
  }

  const needsOptions = (type: string) => {
    return ["multipla_escolha", "unica_escolha"].includes(type)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/forms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          questions,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create form")
      }

      const result = await response.json()
      toast({
        title: "Success",
        description: "Form created successfully!",
      })
      router.push(`/forms/${result.id}`)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create form. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Form</h1>
        <p className="text-gray-600 mt-2">Build a dynamic form with conditional logic</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Form Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Form Details</CardTitle>
            <CardDescription>Basic information about your form</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="titulo">Form Title *</Label>
              <Input
                id="titulo"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="Enter form title"
                required
              />
            </div>
            <div>
              <Label htmlFor="descricao">Description</Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Optional form description"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Questions</CardTitle>
                <CardDescription>Add questions to your form</CardDescription>
              </div>
              <Button type="button" onClick={addQuestion} variant="outline">
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {questions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No questions added yet. Click "Add Question" to get started.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {questions.map((question, index) => (
                  <Card key={question.id} className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">Q{index + 1}</Badge>
                          <span className="text-sm text-gray-500">Code: {question.codigo}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(question.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Question Title *</Label>
                          <Input
                            value={question.titulo}
                            onChange={(e) => updateQuestion(question.id, { titulo: e.target.value })}
                            placeholder="Enter question text"
                            required
                          />
                        </div>
                        <div>
                          <Label>Question Type</Label>
                          <Select
                            value={question.tipo_pergunta}
                            onValueChange={(value) => updateQuestion(question.id, { tipo_pergunta: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {QUESTION_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label>Help Text</Label>
                        <Input
                          value={question.orientacao_resposta}
                          onChange={(e) => updateQuestion(question.id, { orientacao_resposta: e.target.value })}
                          placeholder="Optional guidance for users"
                        />
                      </div>

                      <div className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`required-${question.id}`}
                            checked={question.obrigatoria}
                            onCheckedChange={(checked) =>
                              updateQuestion(question.id, { obrigatoria: checked as boolean })
                            }
                          />
                          <Label htmlFor={`required-${question.id}`}>Required</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`conditional-${question.id}`}
                            checked={question.sub_pergunta}
                            onCheckedChange={(checked) =>
                              updateQuestion(question.id, { sub_pergunta: checked as boolean })
                            }
                          />
                          <Label htmlFor={`conditional-${question.id}`}>Conditional Question</Label>
                        </div>
                      </div>

                      {/* Answer Options */}
                      {needsOptions(question.tipo_pergunta) && (
                        <div className="border-t pt-4">
                          <div className="flex justify-between items-center mb-3">
                            <Label>Answer Options</Label>
                            <Button type="button" variant="outline" size="sm" onClick={() => addOption(question.id)}>
                              <PlusCircle className="h-3 w-3 mr-1" />
                              Add Option
                            </Button>
                          </div>
                          <div className="space-y-2">
                            {question.options.map((option, optIndex) => (
                              <div key={option.id} className="flex gap-2 items-center">
                                <Badge variant="outline" className="text-xs">
                                  {optIndex + 1}
                                </Badge>
                                <Input
                                  value={option.resposta}
                                  onChange={(e) => updateOption(question.id, option.id, { resposta: e.target.value })}
                                  placeholder="Option text"
                                  className="flex-1"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeOption(question.id, option.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !formData.titulo || questions.length === 0}>
            {isSubmitting ? "Creating..." : "Create Form"}
          </Button>
        </div>
      </form>
    </div>
  )
}
