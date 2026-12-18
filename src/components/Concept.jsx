import RichText from './RichText.jsx'

export default function Concept({ unit, onStartCheck, onBack }) {
  return (
    <div className="concept">
      <button className="back" onClick={onBack}>
        ← {unit.island}
      </button>
      <h2>
        📖 {unit.id}단원 {unit.title}
      </h2>
      {unit.concept.map((card, i) => (
        <section key={i} className="concept-card">
          <h3>
            <span className="num">{i + 1}</span> {card.heading}
          </h3>
          <p>
            <RichText text={card.text} />
          </p>
          {card.table && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {card.table.head.map((h, j) => (
                      <th key={j}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {card.table.rows.map((row, j) => (
                    <tr key={j}>
                      {row.map((cell, k) => (
                        <td key={k}>
                          <RichText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {card.examples && (
            <ul className="examples">
              {card.examples.map((ex, j) => (
                <li key={j}>
                  <span className="en">
                    <RichText text={ex.en} />
                  </span>
                  <span className="ko">{ex.ko}</span>
                </li>
              ))}
            </ul>
          )}
          {card.tip && (
            <p className="tip">
              💡 <RichText text={card.tip} />
            </p>
          )}
        </section>
      ))}
      <button className="btn primary big" onClick={onStartCheck}>
        확인 문제 풀기 ✏️
      </button>
    </div>
  )
}
