"use client"

import { Button } from "@/components/ui/button"
import { Edit } from "lucide-react"
import Link from "next/link"

interface FormDetailHeaderProps {
  form: {
    id: string
    titulo: string
    descricao?: string
  }
}

export default function FormDetailHeader({ form }: FormDetailHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.titulo}</h1>
          {form.descricao && <p className="text-gray-600">{form.descricao}</p>}
        </div>
      </div>
    </div>
  )
} 