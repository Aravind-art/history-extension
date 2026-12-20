import { useCallback, useEffect, useState } from "react";
import { getHistoryVisits } from "./services/history";
import type { HistoryVisit } from "./types";

function App() {
  const [visits, setVisits] = useState<HistoryVisit[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);

    try {
      const data = await getHistoryVisits();

      setVisits(data);

      console.table(data);
    } catch (error) {
      console.error("History retrieval failed:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const repeatedUrls = Object.entries(
    visits.reduce<Record<string, number>>((acc, visit) => {
      acc[visit.url] = (acc[visit.url] || 0) + 1;
      return acc;
    }, {}),
  ).filter(([, count]) => count > 1);

  return (
    <main style={{ padding: 24 }}>
      <h1>History Debugger</h1>

      <button onClick={loadHistory}>Reload history</button>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <p>Total visits: {visits.length}</p>

          <p>Unique URLs: {new Set(visits.map((v) => v.url)).size}</p>

          <p>URLs visited multiple times: {repeatedUrls.length}</p>

          <h2>Repeated URLs</h2>

          {repeatedUrls.map(([url, count]) => (
            <p key={url}>
              {count} visits — {url}
            </p>
          ))}

          <h2>Latest visits</h2>

          {visits.slice(0, 30).map((visit) => (
            <div key={visit.id}>
              <strong>{visit.title}</strong>
              <p>{visit.url}</p>
              <small>
                {new Date(visit.visitTime).toLocaleString()}
                {" · "}
                {visit.transition}
              </small>
              <hr />
            </div>
          ))}
        </>
      )}
    </main>
  );
}

export default App;
