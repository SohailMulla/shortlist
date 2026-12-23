export default function Loading() {
  return (
    <div className="app">
      <aside className="rail" aria-hidden />
      <div className="main">
        <div className="topbar" aria-hidden />
        <div className="content">
          <div style={{ height: 34, width: 220, background: "var(--surface-2)", borderRadius: 8 }} />
          <div
            style={{
              marginTop: 26,
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: 12,
            }}
            aria-hidden
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="column">
                <div className="column__head">
                  <span style={{ height: 10, width: 70, background: "#e2e0d8", borderRadius: 4 }} />
                </div>
                <div className="column__body">
                  {[0, 1].map((j) => (
                    <div key={j} className="card" style={{ height: 82 }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
