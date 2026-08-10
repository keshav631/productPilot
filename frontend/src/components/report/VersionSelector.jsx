import Button from '../ui/Button'

function VersionSelector({ versions, selectedVersion, onSelect }) {
  if (!versions || versions.length <= 1) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
        Report Versions
      </span>
      {versions.map((v) => (
        <Button
          key={v._id}
          size="sm"
          variant={v.version === selectedVersion ? 'primary' : 'secondary'}
          onClick={() => onSelect(v.version)}
        >
          Version {v.version}
        </Button>
      ))}
    </div>
  )
}

export default VersionSelector
