import React from 'react'

// Scrolling ticker at top — like Bloomberg
function TickerTape({ data }) {
  if (!data || data.length === 0) return null

  // Double the data so scroll is seamless
  const doubled = [...data, ...data]

  return (
    <div className="ticker-tape-wrapper">
      <div className="ticker-tape">
        {doubled.map((stock, idx) => {
          const isUp = stock.changePercent >= 0
          return (
            <div key={`${stock.ticker}-${idx}`} className="ticker-item">
              <span className="ticker-symbol">{stock.ticker}</span>
              <span className={`ticker-percent ${isUp ? 'up' : 'down'}`}>
                {isUp ? '▲' : '▼'} {isUp ? '+' : ''}{stock.changePercent?.toFixed(2)}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TickerTape