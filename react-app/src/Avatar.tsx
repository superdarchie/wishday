function Sticker({ kind }: { kind: string }) {
  switch (kind) {
    case 'flower':
      return (
        <>
          <path
            fill="#bba0f8"
            d="M24 15C16-2 44-4 41 14 55-1 70 25 51 26 70 32 60 55 47 45 54 65 25 69 27 49 17 66-5 48 12 37-7 36 1 11 17 22 6 10 22 0 24 15Z"
          />
          <circle cx="32" cy="32" r="15" fill="#ffde62" />
        </>
      )
    case 'heart':
      return (
        <path
          fill="#ff91af"
          d="M32 59C28 54 1 40 3 21 4 4 25-1 32 17 39-2 62 4 61 22 60 38 40 54 32 59Z"
        />
      )
    case 'cloud':
      return (
        <path
          fill="#a1d9fb"
          d="M12 49C-2 47-2 27 11 25 10 12 22 8 30 14 40 0 59 15 53 27 67 30 65 48 52 49 45 58 37 54 32 50 27 56 17 56 12 49Z"
        />
      )
    case 'leaf':
      return (
        <path
          fill="#93d499"
          d="M31 17C17-8 0 4 7 17-2 22 1 36 17 32 0 39-2 53 12 55 18 67 32 60 32 47 39 68 53 62 54 53 68 48 62 34 47 32 65 31 65 15 55 13 54-3 33 2 31 17Z"
        />
      )
    case 'moon':
      return <path fill="#c4b0fc" d="M52 9C15-12-14 39 18 57 40 69 61 51 60 37 42 35 39 20 52 9Z" />
    case 'orange':
      return (
        <>
          <circle cx="32" cy="36" r="24" fill="#ffad58" />
          <path fill="#91cd91" d="M32 13Q35-1 50 4 45 16 32 13Z" />
          <path d="M33 16 26 5" />
        </>
      )
    default:
      return (
        <path
          fill="#ffca51"
          d="m32 2 6 9 10-6 1 12 11-1-6 11 9 6-10 5 6 11-12-1-1 12-10-6-6 8-6-10-10 6 1-12-11 1 7-10-10-7 10-5-5-11 11 2 1-12 9 8Z"
        />
      )
  }
}

export function Avatar({ kind }: { kind: string }) {
  if (kind === 'star') return <img className="avatar" src="/star.svg" alt="" />
  const wink = kind === 'cloud' || kind === 'heart'
  const angle = kind === 'heart' || kind === 'leaf' ? 10 : -8
  return (
    <svg
      className="avatar"
      aria-hidden="true"
      viewBox="-2 -2 68 68"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform={`rotate(${angle}, 32, 32)`}>
        <Sticker kind={kind} />
        <g
          transform={
            kind === 'flower'
              ? 'translate(8 8) scale(.75)'
              : kind === 'moon'
                ? 'translate(-5 2)'
                : ''
          }
        >
          <ellipse cx="24" cy="30" rx="2.25" ry="3.9" fill="currentColor" stroke="none" />
          {wink ? (
            <path d="m42 27-5 4 5 1" />
          ) : (
            <ellipse cx="40" cy="30" rx="2.25" ry="3.9" fill="currentColor" stroke="none" />
          )}
          <path d="M28 35q4 7 8 0" />
          <path stroke="#ff745d" strokeWidth="4" d="M21 36h1m20 0h1" />
        </g>
      </g>
    </svg>
  )
}
