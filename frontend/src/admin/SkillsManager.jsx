import { useEffect, useState } from "react";
import api from "../api/axios";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Button, Card, Input, Label, Textarea } from "../components/ui";

function SkillsManager() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "",
    description: "",
  });

  // ================= FETCH SKILLS =================
  const fetchSkills = async () => {
    try {
      const res = await api.get("/api/skills");
      setSkills(res.data);
    } catch (err) {
      console.log("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const loadSkills = async () => {
    try {
      const res = await api.get("/api/skills");
      setSkills(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  loadSkills();
}, []);

  // ================= INPUT =================
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ================= RESET =================
  const resetForm = () => {
    setForm({
      name: "",
      type: "",
      description: "",
    });
    setEditingId(null);
  };

  // ================= CREATE =================
  const createSkill = async () => {
    await api.post("/api/skills", form);
  };

  // ================= UPDATE =================
  const updateSkill = async () => {
    await api.put(`/api/skills/${editingId}`, form);
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateSkill();
      } else {
        await createSkill();
      }

      resetForm();
      fetchSkills();
    } catch (err) {
      console.log("SUBMIT ERROR:", err);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/skills/${id}`);
      setPendingDeleteId(null);
      fetchSkills();
    } catch (err) {
      console.log("DELETE ERROR:", err);
    } finally {
      setDeleting(false);
    }
  };

  // ================= EDIT =================
  const handleEdit = (skill) => {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      type: skill.type,
      description: skill.description || "",
    });
  };

  if (loading) {
    return <AdminLoading label="Loading skills" />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">

      <AdminPageHeading title="Skills" description="Maintain the skills and categories shown in your portfolio." />

      {/* FORM */}
      <Card
        as="form"
        onSubmit={handleSubmit}
        className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >

        <div>
          <Label htmlFor="skill-name">Skill name</Label>
          <Input
          id="skill-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Skill Name"
          />
        </div>

        <div>
          <Label htmlFor="skill-category">Category</Label>
          <Input
          id="skill-category"
          name="type"
          value={form.type}
          onChange={handleChange}
          placeholder="Type (Frontend, Backend...)"
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="skill-description">Description</Label>
          <Textarea
          id="skill-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          />
        </div>

        <div className="md:col-span-2 flex gap-3">
          <Button
            type="submit"
            variant={editingId ? "secondary" : "primary"}
          >
            {editingId ? "Update Skill" : "Add Skill"}
          </Button>

          {editingId && (
            <Button
              type="button"
              onClick={resetForm}
              variant="ghost"
            >
              Cancel
            </Button>
          )}
        </div>
      </Card>

      {/* LIST */}
      <div className="grid md:grid-cols-2 gap-4">

        {skills.map((skill) => (
          <Card
            key={skill.id}
            interactive
            className="admin-spotlight"
          >
            <h2 className="text-xl font-bold">
              {skill.name}
            </h2>

            <p className="text-caption text-text-secondary">
              {skill.type}
            </p>

            <p className="mt-2 text-small text-text-secondary">
              {skill.description}
            </p>

            <div className="flex gap-3 mt-4">

              <Button
                onClick={() => handleEdit(skill)}
                variant="secondary"
                size="sm"
              >
                Edit
              </Button>

              <Button
                onClick={() => setPendingDeleteId(skill.id)}
                variant="ghost"
                size="sm"
              >
                Delete
              </Button>

            </div>
            </Card>
        ))}

      </div>

      <AdminConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete skill?"
        description="This skill will be permanently removed."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => handleDelete(pendingDeleteId)}
        loading={deleting}
      />
    </div>
  );
}

export default SkillsManager;