import { useState } from 'react'
import { Power } from 'lucide-react'
import { Button } from './Button'

interface Props {
  shutdownPath: string | null
  className?: string
  compact?: boolean
}

export function DesktopShutdownButton({ shutdownPath, className, compact = false }: Props) {
  const [closing, setClosing] = useState(false)
  const [error, setError] = useState('')

  if (!shutdownPath) return null

  const closeApp = async () => {
    if (closing) return
    setClosing(true)
    setError('')
    try {
      const response = await fetch(shutdownPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      if (!response.ok) throw new Error(`Could not close the desktop app (${response.status}).`)
    } catch (reason) {
      setClosing(false)
      setError(reason instanceof Error ? reason.message : 'Could not close the desktop app.')
    }
  }

  return (
    <div className={`desktop-shutdown${className ? ` ${className}` : ''}`}>
      <Button variant="secondary" icon={Power} collapse={!compact} className="desktop-shutdown__button"
        aria-label={closing ? 'Closing app' : 'Close app'} title={closing ? 'Closing app' : 'Close app'}
        disabled={closing} onClick={() => void closeApp()}>
        {compact ? undefined : (closing ? 'Closing app…' : 'Close app')}
      </Button>
      {error && <p className="desktop-shutdown__error" role="alert">{error}</p>}
    </div>
  )
}
