import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from "recharts"

const COLORS = {
  completed: "#10b981",
  pending: "#f59e0b",
  missed: "#ef4444",
};
function PieChart({ completed, pending, missed }) {
  const data = [
    { name: "completed", value: completed },
    { name: "pending", value: pending },
    { name: "missed", value: missed }
  ].filter(item => item.value > 0);

  if (data.length === 0) {
    return <p style={{ color: 'var(--text-secondary)' }}>No data to display</p>
  }
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
      <RechartsPieChart width={300} height={300}>
        <Pie data={data} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
          {data.map((entry, index) => (
            <Cell key={index} fill={COLORS[entry.name]} stroke="rgba(255,255,255,0.1)" />
          ))}
        </Pie>


        <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }} />
        <Legend />
      </RechartsPieChart>
    </div>
  );
}
export default PieChart;