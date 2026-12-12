import { useEffect, useState } from "react";
import api, { errMsg } from "../api";
import PlantDetail from "./PlantDetail";

const emptyForm = {
    name: "",
    type: "SOLAR",
    location: "",
    capacityMw: "",
    alertThresholdPercent: 10,
    commissioningDate: "",
    latitude: "",
    longitude: "",
};

export default function Plants() {
    const [plants, setPlants] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [editId, setEditId] = useState(null);
    const [viewing, setViewing] = useState(null);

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
                commissioningDate: form.commissioningDate || null,
                latitude: form.latitude === "" ? null : Number(form.latitude),
                longitude: form.longitude === "" ? null : Number(form.longitude),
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

    if (viewing) return <PlantDetail plant={viewing} onBack={() => setViewing(null)} />;

    return (
        <div>
            <h2>{editId ? "Edit Plant" : "Add Plant"}</h2>
            {error && <p className="error">{error}</p>}
            <form className="form" onSubmit={handleSubmit}>
                <input name="name" placeholder="Plant name" value={form.name} onChange={handleChange} required />
                <select name="type" value={form.type} onChange={handleChange}>
                    <option value="SOLAR">SOLAR</option>
                    <option value="WIND">WIND</option>
                    <option value="HYDRO">HYDRO</option>
                    <option value="BIOMASS">BIOMASS</option>
                    <option value="GEOTHERMAL">GEOTHERMAL</option>
                    <option value="OTHER">OTHER</option>
                </select>
                <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
                <input name="capacityMw" type="number" step="0.1" min="0.1" placeholder="Capacity (MW)" value={form.capacityMw} onChange={handleChange} required />
                <input name="alertThresholdPercent" type="number" step="0.1" min="0.1" placeholder="Alert threshold %" value={form.alertThresholdPercent} onChange={handleChange} required />
                <label>Commissioned <input name="commissioningDate" type="date" value={form.commissioningDate} onChange={handleChange} /></label>
                <input name="latitude" type="number" step="any" min="-90" max="90" placeholder="Latitude" value={form.latitude} onChange={handleChange} />
                <input name="longitude" type="number" step="any" min="-180" max="180" placeholder="Longitude" value={form.longitude} onChange={handleChange} />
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
                            <button className="btn" onClick={() => { setEditId(p.id); setForm({ ...p, commissioningDate: p.commissioningDate ?? "", latitude: p.latitude ?? "", longitude: p.longitude ?? "" }); }}>Edit</button>{" "}
                            <button className="btn" onClick={() => setViewing(p)}>View</button>{" "}
                            <button className="btn danger" onClick={() => handleDelete(p.id)}>Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}