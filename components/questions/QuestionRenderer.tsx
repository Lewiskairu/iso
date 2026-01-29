"use client"

import { useState, useEffect } from "react"
import { Question, QuestionType } from "@/lib/db-helpers-assessments"

interface QuestionRendererProps {
  question: Question
  value?: string
  onChange: (value: string, textValue?: string) => void
  disabled?: boolean
}

export default function QuestionRenderer({
  question,
  value,
  onChange,
  disabled = false,
}: QuestionRendererProps) {
  const [textValue, setTextValue] = useState("")

  useEffect(() => {
    if (question.type === "TEXT" && value) {
      setTextValue(value)
    }
  }, [question.type, value])

  const handleChange = (newValue: string) => {
    onChange(newValue, textValue)
  }

  const handleTextChange = (newText: string) => {
    setTextValue(newText)
    onChange(value || "", newText)
  }

  switch (question.type) {
    case "YES_NO":
      return (
        <div className="space-y-2">
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="YES"
                checked={value === "YES"}
                onChange={(e) => handleChange(e.target.value)}
                disabled={disabled}
                className="w-4 h-4"
              />
              <span>Yes</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="NO"
                checked={value === "NO"}
                onChange={(e) => handleChange(e.target.value)}
                disabled={disabled}
                className="w-4 h-4"
              />
              <span>No</span>
            </label>
          </div>
        </div>
      )

    case "SCALE":
      // Parse options to get min, max, and labels
      let min = 1
      let max = 5
      let labels: string[] = []

      try {
        if (question.options) {
          const opts = typeof question.options === "string"
            ? JSON.parse(question.options)
            : question.options

          if (opts.min !== undefined) min = opts.min
          if (opts.max !== undefined) max = opts.max
          if (opts.labels && Array.isArray(opts.labels)) labels = opts.labels
        }
      } catch (e) {
        console.warn("Failed to parse scale options", e)
      }

      // If we have specific labels, render them as selectable cards/buttons
      if (labels.length > 0) {
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {labels.map((label, index) => {
              const optionValue = (min + index).toString()
              const isSelected = value === optionValue

              return (
                <button
                  key={index}
                  onClick={() => handleChange(optionValue)}
                  disabled={disabled}
                  className={`
                    flex items-center justify-between p-4 rounded-lg border text-left transition-all
                    ${isSelected
                      ? "bg-blue-50 border-blue-500 ring-1 ring-blue-500 shadow-sm"
                      : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50"}
                  `}
                >
                  <span className={`font-medium ${isSelected ? "text-blue-700" : "text-gray-700"}`}>
                    {label}
                  </span>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>
                  )}
                  {!isSelected && (
                    <div className="w-4 h-4 rounded-full border border-gray-300" />
                  )}
                </button>
              )
            })}
          </div>
        )
      }

      // Fallback to slider for numeric scales without labels
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-500 w-8 text-center">{min}</span>
            <input
              type="range"
              min={min}
              max={max}
              value={value ? parseInt(value) : Math.ceil((min + max) / 2)}
              onChange={(e) => handleChange(e.target.value)}
              disabled={disabled}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-sm font-medium text-gray-500 w-8 text-center">{max}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500 px-1">
            <span>Low</span>
            <span>High</span>
          </div>
          {value && (
            <div className="text-center">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                Selected: {value}
              </span>
            </div>
          )}
        </div>
      )

    case "MULTIPLE_CHOICE":
      const options = question.options
        ? typeof question.options === "string"
          ? JSON.parse(question.options)
          : question.options
        : []

      return (
        <div className="space-y-2">
          {Array.isArray(options) &&
            options.map((option: string, index: number) => (
              <label key={index} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleChange(e.target.value)}
                  disabled={disabled}
                  className="w-4 h-4"
                />
                <span>{option}</span>
              </label>
            ))}
        </div>
      )

    case "TEXT":
      return (
        <div className="space-y-2">
          <textarea
            value={textValue}
            onChange={(e) => handleTextChange(e.target.value)}
            disabled={disabled}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your response..."
          />
        </div>
      )

    default:
      return <p className="text-red-500">Unknown question type</p>
  }
}


