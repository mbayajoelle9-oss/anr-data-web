import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

const EMPTY = {
  nom: "", postnom: "", prenom: "", sexe: "M", etatCivil: "celibataire",
  dateNaissance: "", lieuNaissance: "", telephone: "", pseudo: "", email: "",
  matricule: "", numeroCarte: "", origine: "", origineProvince: "", commune: "",
  avenue: "", numero: "", nomPere: "", nomMere: "", nombreEnfants: 0,
  groupeSanguin: "", departement: "", service: "", fonction: "", grade: "",
  etat: "actif",
};

export default function AgentForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [refs, setRefs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    async function boot() {
      try {
        const [prov, comm, dep, serv, fon, gra] = await Promise.all([
          api.get("/configuration/provinces"),
          api.get("/configuration/communes"),
          api.get("/configuration/departements"),
          api.get("/configuration/services"),
          api.get("/configuration/fonctions"),
          api.get("/configuration/grades"),
        ]);
        setRefs({
          provinces: prov.data.data,
          communes: comm.data.data,
          departements: dep.data.data,
          services: serv.data.data,
          fonctions: fon.data.data,
          grades: gra.data.data,
        });
        if (editing) {
          const { data } = await api.get(`/personnel/agents/${id}`);
          const a = data.data;
          setForm({
            ...EMPTY,
            ...a,
            dateNaissance: a.dateNaissance ? a.dateNaissance.slice(0, 10) : "",
            lieuNaissance: a.lieuNaissance?._id || a.lieuNaissance || "",
            origineProvince: a.origineProvince?._id || a.origineProvince || "",
            commune: a.commune?._id || a.commune || "",
            departement: a.departement?._id || a.departement || "",
            service: a.service?._id || a.service || "",
            fonction: a.fonction?._id || a.fonction || "",
            grade: a.grade?._id || a.grade || "",
          });
        }
      } catch (err) {
        setError(apiError(err));
      } finally {
        setLoading(false);
      }
    }
    boot();
  }, [id, editing]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (editing) await api.put(`/personnel/agents/${id}`, form);
      else await api.post("/personnel/agents", form);
      navigate("/agents");
    } catch (err) {
      setError(apiError(err));
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;

  const opt = (list) =>
    (list || []).map((r) => (
      <option key={r._id} value={r._id}>
        {r.nom}
      </option>
    ));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">{editing ? "Modifier l'agent" : "Enregistrer un agent"}</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <form onSubmit={submit} className="card card-pad">
        <div className="form-grid">
          <div className="section-legend">Identité</div>
          <div className="field">
            <label>Nom</label>
            <input className="input" value={form.nom} onChange={set("nom")} required />
          </div>
          <div className="field">
            <label>Post-nom</label>
            <input className="input" value={form.postnom} onChange={set("postnom")} required />
          </div>
          <div className="field">
            <label>Prénom</label>
            <input className="input" value={form.prenom} onChange={set("prenom")} required />
          </div>
          <div className="field">
            <label>Sexe</label>
            <select className="select" value={form.sexe} onChange={set("sexe")}>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </select>
          </div>
          <div className="field">
            <label>État civil</label>
            <select className="select" value={form.etatCivil} onChange={set("etatCivil")}>
              <option value="celibataire">Célibataire</option>
              <option value="marie">Marié(e)</option>
              <option value="autres">Autres</option>
            </select>
          </div>
          <div className="field">
            <label>Date de naissance</label>
            <input className="input" type="date" value={form.dateNaissance} onChange={set("dateNaissance")} required />
          </div>
          <div className="field">
            <label>Lieu de naissance (province)</label>
            <select className="select" value={form.lieuNaissance} onChange={set("lieuNaissance")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.provinces)}
            </select>
          </div>
          <div className="field">
            <label>Groupe sanguin</label>
            <input className="input" value={form.groupeSanguin} onChange={set("groupeSanguin")} placeholder="O+, A-…" required />
          </div>

          <div className="section-legend">Contacts & identification</div>
          <div className="field">
            <label>Téléphone</label>
            <input className="input" value={form.telephone} onChange={set("telephone")} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={set("email")} />
          </div>
          <div className="field">
            <label>Matricule</label>
            <input className="input mono" value={form.matricule} onChange={set("matricule")} required />
          </div>
          <div className="field">
            <label>Numéro de carte</label>
            <input className="input mono" value={form.numeroCarte} onChange={set("numeroCarte")} required />
          </div>

          <div className="section-legend">Origine & adresse</div>
          <div className="field">
            <label>Origine (territoire / ville)</label>
            <input className="input" value={form.origine} onChange={set("origine")} required />
          </div>
          <div className="field">
            <label>Province d'origine</label>
            <select className="select" value={form.origineProvince} onChange={set("origineProvince")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.provinces)}
            </select>
          </div>
          <div className="field">
            <label>Commune de résidence</label>
            <select className="select" value={form.commune} onChange={set("commune")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.communes)}
            </select>
          </div>
          <div className="field">
            <label>Avenue</label>
            <input className="input" value={form.avenue} onChange={set("avenue")} required />
          </div>
          <div className="field">
            <label>N°</label>
            <input className="input" value={form.numero} onChange={set("numero")} required />
          </div>

          <div className="section-legend">Filiation</div>
          <div className="field">
            <label>Nom du père</label>
            <input className="input" value={form.nomPere} onChange={set("nomPere")} required />
          </div>
          <div className="field">
            <label>Nom de la mère</label>
            <input className="input" value={form.nomMere} onChange={set("nomMere")} required />
          </div>
          <div className="field">
            <label>Nombre d'enfants</label>
            <input className="input" type="number" min="0" value={form.nombreEnfants} onChange={set("nombreEnfants")} />
          </div>

          <div className="section-legend">Organisation</div>
          <div className="field">
            <label>Département</label>
            <select className="select" value={form.departement} onChange={set("departement")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.departements)}
            </select>
          </div>
          <div className="field">
            <label>Service</label>
            <select className="select" value={form.service} onChange={set("service")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.services)}
            </select>
          </div>
          <div className="field">
            <label>Fonction</label>
            <select className="select" value={form.fonction} onChange={set("fonction")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.fonctions)}
            </select>
          </div>
          <div className="field">
            <label>Grade</label>
            <select className="select" value={form.grade} onChange={set("grade")} required>
              <option value="">— Sélectionner —</option>
              {opt(refs.grades)}
            </select>
          </div>
          <div className="field">
            <label>État de l'agent</label>
            <select className="select" value={form.etat} onChange={set("etat")}>
              {["actif","inactif","conge","decede","mission","suspendu","indisponible","malade"].map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 26 }}>
          <button className="btn btn-accent" disabled={busy}>
            {busy ? "Enregistrement…" : editing ? "Enregistrer les modifications" : "Enregistrer l'agent"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate("/agents")}>
            Annuler
          </button>
        </div>
      </form>
    </>
  );
}
