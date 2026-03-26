import type { CategoryId } from '../types'
import { CATEGORIES } from '../data/categories'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

interface Props {
  onSelect: (categoryId: CategoryId) => void
  onBack: () => void
}

export function CategorySelect({ onSelect, onBack }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
        Choose Your Buzzword Pack
      </h1>
      <p className="text-gray-500 mb-10">Pick the one that matches your meeting</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full">
        {CATEGORIES.map((category) => (
          <Card key={category.id} hover className="flex flex-col items-center text-center">
            <div className="text-4xl mb-3">{category.icon}</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              {category.name}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{category.description}</p>
            <p className="text-xs text-gray-400 mb-6">
              {category.words.slice(0, 4).join(', ')}...
            </p>
            <Button
              onClick={() => onSelect(category.id)}
              className="w-full"
            >
              Select
            </Button>
          </Card>
        ))}
      </div>

      <button
        onClick={onBack}
        className="mt-8 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        &larr; Back to Home
      </button>
    </div>
  )
}
