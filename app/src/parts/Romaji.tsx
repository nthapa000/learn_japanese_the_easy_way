// reading help for somebody who cannot read kana yet
import { romaji } from '@n5/core'

export const Romaji = ({ m }: { m: string }) => (
  <span lang="ja-Latn" className="block text-base leading-normal font-normal text-mute">
    {romaji(m)}
  </span>
)
