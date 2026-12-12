import { useEffect, useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import api, { API_BASE, errMsg } from "../api";

const RANGES = { daily: "Last 30 days", weekly: "Last 12 weeks", monthly: "Last 12 months", yearly: "Last 5 years" };
const pct = (v) => (v == null ? "–" : `${v}%`);

export default function Dashboard() {
    const [range, setRange] = useState("daily");
    const [result, setResult] = useState({});

    useEffect(() => {
        let active = true;
        api.get("/analytics", { params: { range } })
            .then((res) => active && setResult({ range, data: res.data }))
            .catch((e) => active && setResult({ range, error: errMsg(e) }));
        return () => { active = false; };
    }, [range]);

    const { data, error } = result;

    const chart = (title, Chart, children) => (
        <div className="chart-box">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={280}>
                <Chart data={data.periods}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {children}
                </Chart>
            </ResponsiveContainer>
        </div>
    );

    return (
        <div>
            <div className="tabs">
                {Object.entries(RANGES).map(([key, label]) => (
                    <button key={key} className={key === range ? "tab active" : "tab"} onClick={() => setRange(key)}>
                        {label}
                    </button>
                ))}
            </div>

            {result.range !== range && <p>Loading...</p>}
            {result.range === range && error && <p className="error">{error}</p>}
            {result.range === range && data && (
                <>
                    <div className="cards">
                        {[
                            ["Total plants", data.totalPlants],
                            ["Installed capacity (MW)", data.capacityMw],
                            ["Actual (MWh)", data.actual],
                            ["Forecast (MWh)", data.forecast],
                            ["Performance", pct(data.performance)],
                            ["Capacity utilization", pct(data.utilization)],
                            ["Alerts in period", data.alerts],
                        ].map(([label, value]) => (
                            <div className="card" key={label}>
                                <span>{label}</span>
                                <strong>{value}</strong>
                            </div>
                        ))}
                    </div>

                    {data.periods.length === 0 ? (
                        <p className="chart-box">No records in this period.</p>
                    ) : (
                        <div className="chart-grid">
                            {chart("Actual vs forecast (MWh)", LineChart, [
                                <Line key="a" dataKey="actual" name="Actual" stroke="#16a34a" strokeWidth={2} />,
                                <Line key="f" dataKey="forecast" name="Forecast" stroke="#14213d" strokeWidth={2} />,
                            ])}
                            {chart("Solar vs wind (MWh)", BarChart, [
                                <Bar key="s" dataKey="solar" name="Solar" fill="#f59e0b" />,
                                <Bar key="w" dataKey="wind" name="Wind" fill="#14213d" />,
                            ])}
                        </div>
                    )}

                    <h2>Plant performance ranking</h2>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr><th>#</th><th>Plant</th><th>Type</th><th>Actual MWh</th><th>Performance</th><th>Utilization</th></tr>
                            </thead>
                            <tbody>
                                {data.ranking.map((p, i) => (
                                    <tr key={p.id}>
                                        <td>{i + 1}</td><td>{p.name}</td><td>{p.type}</td><td>{p.actual}</td>
                                        <td>{pct(p.performance)}</td><td>{pct(p.utilization)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            <p><a className="btn" href={`${API_BASE}/reports/generation.csv`}>Download CSV report</a></p>
        </div>
    );
}
