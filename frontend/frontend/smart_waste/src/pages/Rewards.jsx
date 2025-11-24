export default function Rewards() {
  const rewards = [
    { id: 1, reason: "Timely Waste Pickup", points: 10 },
    { id: 2, reason: "Complaint Resolution", points: 5 },
  ];

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>🏆 My Rewards</h2>
      <table style={{ margin: "20px auto", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#ddd" }}>
            <th style={{ padding: "8px 20px", border: "1px solid #ccc" }}>Reason</th>
            <th style={{ padding: "8px 20px", border: "1px solid #ccc" }}>Points</th>
          </tr>
        </thead>
        <tbody>
          {rewards.map((r) => (
            <tr key={r.id}>
              <td style={{ border: "1px solid #ccc", padding: "8px 20px" }}>{r.reason}</td>
              <td style={{ border: "1px solid #ccc", padding: "8px 20px" }}>{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
