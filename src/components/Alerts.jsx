import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function Alerts() {
    const [alerts, setAlerts] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        api
            .get("/records/alerts")
            .then((res) => setAlerts(res.data))
            .catch((e) => setError(errMsg(e)));
    }, []);

    if (error) return <p className="error">{error}</p>;

    return (
        <div>
            <h2>Threshold Alerts ({alerts.length})</h2>
            <p>Records where the deviation from forecast is above the plant's alert threshold.</p>
            <table>
                <thead>
                <tr>
                    <th>Date</th>
                    <th>Plant</th>
                    <th>Actual</th>
                    <th>Forecast</th>
                    <th>Deviation</th>
                </tr>
                </thead>
                <tbody>
                {alerts.map((r) => (
                    <tr key={r.id}>
                        <td>{r.recordDate}</td>
                        <td>{r.plantName}</td>
                        <td>{r.actualMwh}</td>
                        <td>{r.forecastMwh}</td>
                        <td className="bad-text">
                            {r.deviationPercent}% ({r.deviationMwh} MWh)
                        </td>
                    </tr>
                ))}
                {alerts.length === 0 && (
                    <tr>
                        <td colSpan="5">No alerts.</td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}