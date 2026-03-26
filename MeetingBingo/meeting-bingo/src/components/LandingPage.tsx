import { Button } from './ui/Button'

interface Props {
  onStart: () => void
}

export function LandingPage({ onStart }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center max-w-lg">
        <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-4">
          {'\u{1F3AF}'} Meeting Bingo
        </h1>
        <p className="text-xl text-gray-600 mb-2">
          Turn any meeting into a game.
        </p>
        <p className="text-gray-500 mb-8">
          Auto-detects buzzwords using speech recognition!
        </p>

        <Button size="lg" onClick={onStart} className="text-xl px-8 py-4">
          {'\u{1F3AE}'} New Game
        </Button>

        <p className="mt-6 text-sm text-gray-400">
          {'\u{1F512}'} Audio processed locally. Never recorded.
        </p>
      </div>

      <div className="mt-16 max-w-md w-full">
        <div className="border-t border-gray-200 pt-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-6 text-center">
            How It Works
          </h2>
          <div className="grid grid-cols-2 gap-4 text-center">
            {[
              { step: '1', label: 'Pick a buzzword category' },
              { step: '2', label: 'Enable microphone for auto-detection' },
              { step: '3', label: 'Join your meeting and listen' },
              { step: '4', label: 'Watch squares fill automatically!' },
            ].map((item) => (
              <div key={item.step} className="p-3">
                <div className="text-2xl font-bold text-blue-500 mb-1">
                  {item.step}
                </div>
                <p className="text-sm text-gray-600">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
