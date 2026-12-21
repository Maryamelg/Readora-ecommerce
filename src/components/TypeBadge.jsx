import { BookIcon, TabletIcon } from './Icons'

export default function TypeBadge({ type, inline = false }) {
  const digital = type === 'digital'
  return (
    <span className={`type-badge ${digital ? 'type-badge--digital' : ''} ${inline ? 'type-badge--inline' : ''}`}>
      {digital ? <TabletIcon width={13} height={13} /> : <BookIcon width={13} height={13} />}
      {digital ? 'eBook' : 'Physical'}
    </span>
  )
}
