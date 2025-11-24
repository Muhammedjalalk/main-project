export default function PickerTasks() {
  const tasks = [
    { id: 1, area: "City Center", status: "Pending" },
    { id: 2, area: "Green Street", status: "Completed" },
  ];

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>🚛 Assigned Pickups</h2>
      <table style={{ margin: "20px auto", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#ddd" }}>
            <th style={{ padding: "8px 20px", border: "1px solid #ccc" }}>Area</th>
            <th style={{ padding: "8px 20px", border: "1px solid #ccc" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td style={{ border: "1px solid #ccc", padding: "8px 20px" }}>{t.area}</td>
              <td style={{ border: "1px solid #ccc", padding: "8px 20px" }}>{t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
