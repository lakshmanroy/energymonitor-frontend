import { useEffect, useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import api, { API_BASE, errMsg } from "../api";

export default function Dashboard() {
    const [summary, setSummary] = useState(null);
    const [trend, setTrend] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            api.get("/dashboard/summary"),
            api.get("/dashboard/trend?days=14"),
        ])
            .then(([s, t]) => {
                setSummary(s.data);
                setTrend(t.data);
            })
            .catch((e) => setError(errMsg(e)));
    }, []);

    if (error) return <p className="error">{error}</p>;
    if (!summary) return <p>Loading...</p>;

    return (
        <div>
            <div className="cards">
                <div className="card">
                    <span>Plants</span>
                    <strong>{summary.totalPlants}</strong>
                </div>
                <div className="card">
                    <span>Actual (MWh)</span>
                    <strong>{summary.totalActualMwh}</strong>
                </div>
                <div className="card">
                    <span>Forecast (MWh)</span>
                    <strong>{summary.totalForecastMwh}</strong>
                </div>
                <div className="card">
                    <span>Deviation</span>
                    <strong>{summary.overallDeviationPercent}%</strong>
                </div>
                <div className="card alert-card">
                    <span>Alerts</span>
                    <strong>{summary.alertCount}</strong>
                </div>
            </div>

            <h2>Actual vs Forecast (all plants, daily)</h2>
            <div className="chart-box">
                <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={trend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="actualMwh" name="Actual MWh" stroke="#16a34a" strokeWidth={2} />
                        <Line type="monotone" dataKey="forecastMwh" name="Forecast MWh" stroke="#2563eb" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <p>
                <a className="btn" href={`${API_BASE}/reports/generation.csv`}>
                    Download CSV report
                </a>
            </p>
        </div>
    );
}