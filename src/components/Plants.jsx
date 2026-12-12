import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

const emptyForm = {
    name: "",
    type: "SOLAR",
    location: "",
    capacityMw: "",
    alertThresholdPercent: 10,
};

export default function Plants() {
    const [plants, setPlants] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [editId, setEditId] = useState(null);

    const load = () => {
        api
            .get("/plants")
            .then((res) => setPlants(res.data))
            .catch((e) => setError(errMsg(e)));
    };

    useEffect(() => {
        load();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        const url = editId ? `/plants/${editId}` : "/plants";
        api[editId ? "put" : "post"](url, {
                ...form,
                capacityMw: Number(form.capacityMw),
                alertThresholdPercent: Number(form.alertThresholdPercent),
            })
            .then(() => {
                setForm(emptyForm);
                setEditId(null);
                load();
            })
            .catch((err) => setError(errMsg(err)));
    };

    const handleDelete = (id) => {
        if (!window.confirm("Delete this plant?")) return;
        setError("");
        api
            .delete(`/plants/${id}`)
            .then(load)
            .catch((err) => setError(errMsg(err)));
    };

    return (
        <div>
            <h2>{editId ? "Edit Plant" : "Add Plant"}</h2>
            {error && <p className="error">{error}</p>}
            <form className="form" onSubmit={handleSubmit}>
                <input name="name" placeholder="Plant name" value={form.name} onChange={handleChange} required />
                <select name="type" value={form.type} onChange={handleChange}>
                    <option value="SOLAR">SOLAR</option>
                    <option value="WIND">WIND</option>
                </select>
                <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
                <input name="capacityMw" type="number" step="0.1" min="0.1" placeholder="Capacity (MW)" value={form.capacityMw} onChange={handleChange} required />
                <input name="alertThresholdPercent" type="number" step="0.1" min="0.1" placeholder="Alert threshold %" value={form.alertThresholdPercent} onChange={handleChange} required />
                <button className="btn" type="submit">{editId ? "Save" : "Add"}</button>
                {editId && <button className="btn" type="button" onClick={() => { setEditId(null); setForm(emptyForm); }}>Cancel</button>}
            </form>

            <h2>Plants</h2>
            <table>
                <thead>
                <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Capacity (MW)</th>
                    <th>Alert threshold %</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                {plants.map((p) => (
                    <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.type}</td>
                        <td>{p.location}</td>
                        <td>{p.capacityMw}</td>
                        <td>{p.alertThresholdPercent}</td>
                        <td>
                            <button className="btn" onClick={() => { setEditId(p.id); setForm(p); }}>Edit</button>{" "}
                            <button className="btn danger" onClick={() => handleDelete(p.id)}>Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}