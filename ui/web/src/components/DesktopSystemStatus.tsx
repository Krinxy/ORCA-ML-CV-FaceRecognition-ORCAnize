import { Cpu, HardDrive, MemoryStick, Thermometer } from 'lucide-react'
import { useEffect, useState } from 'react'

interface SystemResources {
  cpuPercent: number | null
  memoryUsedMb: number | null
  memoryTotalMb: number | null
  temperatureCelsius: number | null
  storageUsedGb: number | null
  storageTotalGb: number | null
}

function isOptionalNumber(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0)
}

function readSystemResources(value: unknown): SystemResources | null {
  if (typeof value !== 'object' || value === null) return null
  const system = (value as Record<string, unknown>).system
  if (typeof system !== 'object' || system === null) return null
  const resources = system as Record<string, unknown>
  const { cpuPercent, memoryUsedMb, memoryTotalMb, temperatureCelsius, storageUsedGb, storageTotalGb } = resources
  if (!isOptionalNumber(cpuPercent)
    || !isOptionalNumber(memoryUsedMb)
    || !isOptionalNumber(memoryTotalMb)
    || !(temperatureCelsius === null
      || (typeof temperatureCelsius === 'number' && Number.isFinite(temperatureCelsius)))
    || !isOptionalNumber(storageUsedGb)
    || !isOptionalNumber(storageTotalGb)) return null

  return { cpuPercent, memoryUsedMb, memoryTotalMb, temperatureCelsius, storageUsedGb, storageTotalGb }
}

function formatMemory(used: number | null, total: number | null) {
  if (used === null || total === null) return 'n/a'
  return `${(used / 1024).toFixed(1)} / ${(total / 1024).toFixed(1)} GB`
}

function formatStorage(used: number | null, total: number | null) {
  if (used === null || total === null) return 'n/a'
  return `${used.toFixed(1)} / ${total.toFixed(1)} GB`
}

export function DesktopSystemStatus({ diagnosticsPath }: { diagnosticsPath: string }) {
  const [resources, setResources] = useState<SystemResources | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let cancelled = false
    let inFlight = false

    const refresh = async () => {
      if (inFlight) return
      inFlight = true
      try {
        const response = await fetch(diagnosticsPath)
        if (!response.ok) throw new Error(`Could not read system metrics (${response.status}).`)
        const value: unknown = await response.json()
        const latest = readSystemResources(value)
        if (!latest) throw new Error('System metrics response is invalid.')
        if (!cancelled) {
          setResources(latest)
          setUnavailable(false)
        }
      } catch {
        if (!cancelled) setUnavailable(true)
      } finally {
        inFlight = false
      }
    }

    void refresh()
    const interval = window.setInterval(() => void refresh(), 2000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [diagnosticsPath])

  const cpu = unavailable || resources === null || resources.cpuPercent === null
    ? 'n/a'
    : `${resources.cpuPercent.toFixed(0)}%`
  const memory = unavailable || !resources ? 'n/a' : formatMemory(resources.memoryUsedMb, resources.memoryTotalMb)
  const temperature = unavailable || resources === null || resources.temperatureCelsius === null
    ? 'n/a'
    : `${resources.temperatureCelsius.toFixed(0)}°C`
  const storage = unavailable || !resources ? 'n/a' : formatStorage(resources.storageUsedGb, resources.storageTotalGb)

  return (
    <div className="system-status" role="group" aria-label={unavailable ? 'Device metrics unavailable' : 'Device resource usage'}>
      <div className="system-status__item" title={`CPU: ${cpu}`}>
        <Cpu aria-hidden="true" />
        <span>CPU</span>
        <strong>{cpu}</strong>
      </div>
      <div className="system-status__item" title={`RAM: ${memory}`}>
        <MemoryStick aria-hidden="true" />
        <span>RAM</span>
        <strong>{memory}</strong>
      </div>
      <div className="system-status__item" title={`Temperature: ${temperature}`}>
        <Thermometer aria-hidden="true" />
        <span>Temp</span>
        <strong>{temperature}</strong>
      </div>
      <div className="system-status__item" title={`Storage: ${storage}`}>
        <HardDrive aria-hidden="true" />
        <span>Disk</span>
        <strong>{storage}</strong>
      </div>
    </div>
  )
}
