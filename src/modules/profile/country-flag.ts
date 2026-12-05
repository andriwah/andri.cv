export const countryFlagEmoji = (code: string) =>
  Array.from(code)
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join('')
