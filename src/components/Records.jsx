import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function Records() {
    const [plants, setPlants] = useState([]);
    const [records, setRecords] = useState([]);
    const [form, setForm] = useState({
        plantId: "",
        recordDate: "",
        actualMwh: "",
        forecastMwh: "",
    });
    const [error, setError] = useState("");

    const loadRecords = () => {
        api
            .get("/records")
            .then((res) => setRecords(res.data))
            .catch((e) => setError(errMsg(e)));
    };

    useEffect(() => {
        api
            .get("/plants")
            .then((res) => {
                setPlants(res.data);
                if (res.data.length > 0) {
                    setForm((f) => ({ ...f, plantId: String(res.data[0].id) }));
                }
            })
            .catch((e) => setError(errMsg(e)));
        loadRecords();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        api
            .post("/records", {
                plantId: Number(form.plantId),
                recordDate: form.recordDate,
                actualMwh: Number(form.actualMwh),
                forecastMwh: Number(form.forecastMwh),
            })
            .then(() => {
                setForm({ ...form, recordDate: "", actualMwh: "", forecastMwh: "" });
                loadRecords();
            })
            .catch((err) => setError(errMsg(err)));
    };

    const handleDelete = (id) => {
        if (!window.confirm("Delete this record?")) return;
        api
            .delete(`/records/${id}`)
            .then(loadRecords)
            .catch((err) => setError(errMsg(err)));
    };

    return (
        <div>
            <h2>Add Generation Record</h2>
            {error && <p className="error">{error}</p>}
            <form className="form" onSubmit={handleSubmit}>
                <select name="plantId" value={form.plantId} onChange={handleChange} required>
                    {plants.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
                <input name="recordDate" type="date" value={form.recordDate} onChange={handleChange} required />
                <input name="actualMwh" type="number" step="0.01" min="0" placeholder="Actual MWh" value={form.actualMwh} onChange={handleChange} required />
                <input name="forecastMwh" type="number" step="0.01" min="0" placeholder="Forecast MWh" value={form.forecastMwh} onChange={handleChange} required />
                <button className="btn" type="submit">Add</button>
            </form>

            <h2>Generation Records</h2>
            <table>
                <thead>
                <tr>
                    <th>Date</th>
                    <th>Plant</th>
                    <th>Actual</th>
                    <th>Forecast</th>
                    <th>Deviation %</th>
                    <th>Status</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                {records.map((r) => (
                    <tr key={r.id}>
                        <td>{r.recordDate}</td>
                        <td>{r.plantName}</td>
                        <td>{r.actualMwh}</td>
                        <td>{r.forecastMwh}</td>
                        <td>{r.deviationPercent}%</td>
                        <td>
                <span className={r.alert ? "badge bad" : "badge ok"}>
                  {r.alert ? "ALERT" : "OK"}
                </span>
                        </td>
                        <td>
                            <button className="btn danger" onClick={() => handleDelete(r.id)}>Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}