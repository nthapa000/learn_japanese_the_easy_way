// reading help for somebody who cannot read kana yet
import { kana, romaji } from '@n5/core'

// an English answer has no kana, and would only be written twice
export const Romaji = ({ m }: { m: string }) =>
  /[ぁ-ヿ]/.test(kana(m)) ? (
    <span lang="ja-Latn" className="block text-base leading-normal font-normal text-mute">
      {romaji(m)}
    </span>
  ) : null
