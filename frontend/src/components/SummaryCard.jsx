function SummaryCard({title, amount}) {

  return (
    
    <div className="summary">
      <h2>{title}</h2>
      <p>{amount}</p>
    </div>
  )
}

export default SummaryCard