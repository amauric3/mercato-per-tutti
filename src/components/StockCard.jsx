import React from 'react'

function StockCard({ ticker, data, currencySymbol, onClick, type }) {
  if (!data) return null

  const isUp = data.change >= 0
  const colorClass = isUp ? 'up' : 'down'
  
  // Animation class based on type
  const animClass = type === 'gainer' ? 'float-up' : type === 'loser' ? 'float-down' : ''

  return (
    <div className={`stock-card ${animClass}`} onClick={() => onClick(ticker)}>
      <div className="stock-card-header">
        <span className="stock-card-ticker">{ticker}</span>
      </div>
      <div className="stock-card-price">{currencySymbol}{data.price?.toFixed(2)}</div>
      <div className={`stock-card-change ${colorClass}`}>
        {isUp ? '+' : ''}{currencySymbol}{data.change?.toFixed(2)} ({isUp ? '+' : ''}{data.changePercent?.toFixed(2)}%)
      </div>
    </div>
  )
}

export default StockCard