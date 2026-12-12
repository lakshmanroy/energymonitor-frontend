import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import api, { errMsg } from "../api";

export default function PlantDetail({ plant, onBack }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([api.get(`/analytics/plants/${plant.id}`), api.get(`/records?plantId=${plant.id}`)])
            .then(([s, r]) => setData({ stats: s.data, records: r.data }))
            .catch((e) => setError(errMsg(e)));
    }, [plant.id]);

    const info = [
        ["Type", plant.type], ["Location", plant.location], ["Capacity (MW)", plant.capacityMw],
        ["Commissioned", plant.commissioningDate || "–"],
        ["Coordinates", plant.latitude != null && plant.longitude != null ? `${plant.latitude}, ${plant.longitude}` : "–"],
        ["Alert threshold", `${plant.alertThresholdPercent}%`],
    ];
    const stats = data && [
        ["Health", data.stats.health], ["Actual MWh", data.stats.actual], ["Forecast MWh", data.stats.forecast],
        ["Performance", data.stats.performance == null ? "–" : `${data.stats.performance}%`],
        ["Utilization", data.stats.utilization == null ? "–" : `${data.stats.utilization}%`],
        ["Alerts", data.stats.alerts],
    ];
    const cards = (items) => (
        <div className="cards">
            {items.map(([label, value]) => (
                <div className="card" key={label}><span>{label}</span><strong>{value}</strong></div>
            ))}
        </div>
    );

    return (
        <div>
            <button className="btn" onClick={onBack}>Back to plants</button>
            <h2>{plant.name}</h2>
            {cards(info)}
            {error && <p className="error">{error}</p>}
            {!data && !error && <p>Loading...</p>}
            {data && (
                <>
                    <h3>Last 30 days</h3>
                    {cards(stats)}
                    <h3>Generation history</h3>
                    {data.records.length === 0 ? <p>No records yet.</p> : (
                        <>
                            <div className="chart-box">
                                <ResponsiveContainer width="100%" height={280}>
                                    <LineChart data={[...data.records].reverse()}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="recordDate" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line dataKey="actualMwh" name="Actual MWh" stroke="#16a34a" />
                                        <Line dataKey="forecastMwh" name="Forecast MWh" stroke="#14213d" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <table>
                                <thead><tr><th>Date</th><th>Actual</th><th>Forecast</th><th>Deviation %</th></tr></thead>
                                <tbody>
                                    {data.records.map((r) => (
                                        <tr key={r.id}>
                                            <td>{r.recordDate}</td><td>{r.actualMwh}</td><td>{r.forecastMwh}</td><td>{r.deviationPercent}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}
                </>
            )}
        </div>
    );
}
