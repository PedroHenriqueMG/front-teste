"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "@/hooks/use-toast"

interface FormRendererProps {
  form: any
}

export default function FormRenderer({ form }: FormRendererProps) {
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [visibleQuestions, setVisibleQuestions] = useState<Set<string>>(new Set())
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize visible questions (non-conditional questions)
  useEffect(() => {
    const initialVisible = new Set<string>()
    form.questions?.forEach((question: any) => {
      if (!question.sub_pergunta) {
        initialVisible.add(question.id)
      }
    })
    setVisibleQuestions(initialVisible)
  }, [form.questions])

  // Update visible questions based on responses and conditional logic
  useEffect(() => {
    const newVisible = new Set<string>()

    // Always show non-conditional questions
    form.questions?.forEach((question: any) => {
      if (!question.sub_pergunta) {
        newVisible.add(question.id)
      }
    })

    // Check conditional questions
    form.questions?.forEach((question: any) => {
      if (question.sub_pergunta) {
        // Check if any condition is met for this question
        const shouldShow = form.questions?.some((parentQuestion: any) => {
          const parentResponse = responses[parentQuestion.id]
          if (!parentResponse) return false

          return parentQuestion.options?.some((option: any) => {
            const isSelected = Array.isArray(parentResponse)
              ? parentResponse.includes(option.id)
              : parentResponse === option.id

            return isSelected && option.conditional_questions?.includes(question.id)
          })
        })

        if (shouldShow) {
          newVisible.add(question.id)
        }
      }
    })

    setVisibleQuestions(newVisible)
  }, [responses, form.questions])

  const handleResponseChange = (questionId: string, value: any) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate required questions
      const requiredQuestions = form.questions?.filter((q: any) => q.obrigatoria && visibleQuestions.has(q.id))

      for (const question of requiredQuestions) {
        if (!responses[question.id] || (Array.isArray(responses[question.id]) && responses[question.id].length === 0)) {
          toast({
            title: "Validation Error",
            description: `Please answer the required question: ${question.titulo}`,
            variant: "destructive",
          })
          setIsSubmitting(false)
          return
        }
      }

      const response = await fetch("/api/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          formId: form.id,
          responses,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit response")
      }

      toast({
        title: "Success",
        description: "Your response has been submitted successfully!",
      })

      // Reset form
      setResponses({})
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit response. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderQuestion = (question: any) => {
    if (!visibleQuestions.has(question.id)) {
      return null
    }

    const value = responses[question.id] || ""

    return (
      <Card key={question.id} className="mb-6">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">
                {question.titulo}
                {question.obrigatoria && <span className="text-red-500 ml-1">*</span>}
              </Label>
              {question.orientacao_resposta && (
                <p className="text-sm text-gray-600 mt-1">{question.orientacao_resposta}</p>
              )}
            </div>

            {question.tipo_pergunta === "texto_livre" && (
              <Textarea
                value={value}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                placeholder="Enter your response..."
                rows={3}
              />
            )}

            {question.tipo_pergunta === "Inteiro" && (
              <Input
                type="number"
                step="1"
                value={value}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                placeholder="Enter a whole number"
              />
            )}

            {question.tipo_pergunta === "Numero_com_duas_casas_decimais" && (
              <Input
                type="number"
                step="0.01"
                value={value}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                placeholder="Enter a decimal number"
              />
            )}

            {question.tipo_pergunta === "Sim_Nao" && (
              <RadioGroup value={value} onValueChange={(val) => handleResponseChange(question.id, val)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id={`${question.id}-yes`} />
                  <Label htmlFor={`${question.id}-yes`}>Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id={`${question.id}-no`} />
                  <Label htmlFor={`${question.id}-no`}>No</Label>
                </div>
              </RadioGroup>
            )}

            {question.tipo_pergunta === "unica_escolha" && question.options && (
              <RadioGroup value={value} onValueChange={(val) => handleResponseChange(question.id, val)}>
                {question.options.map((option: any) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.id} id={`${question.id}-${option.id}`} />
                    <Label htmlFor={`${question.id}-${option.id}`}>{option.resposta}</Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {question.tipo_pergunta === "multipla_escolha" && question.options && (
              <div className="space-y-2">
                {question.options.map((option: any) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${question.id}-${option.id}`}
                      checked={(value || []).includes(option.id)}
                      onCheckedChange={(checked) => {
                        const currentValues = value || []
                        if (checked) {
                          handleResponseChange(question.id, [...currentValues, option.id])
                        } else {
                          handleResponseChange(
                            question.id,
                            currentValues.filter((v: string) => v !== option.id),
                          )
                        }
                      }}
                    />
                    <Label htmlFor={`${question.id}-${option.id}`}>{option.resposta}</Label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {form.questions?.map(renderQuestion)}

      <div className="pt-6">
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Submitting..." : "Submit Response"}
        </Button>
      </div>
    </form>
  )
}
