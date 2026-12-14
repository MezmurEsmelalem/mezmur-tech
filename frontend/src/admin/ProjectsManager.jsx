import { useEffect, useState } from "react";
import api from "../api/axios";
import ProjectCarousel from "../components/ProjectCarousel";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Button, Card, Input, Label, Textarea } from "../components/ui";

function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "",
    status: "",
    description: "",
    images: [],
    github_link: "",
    demo_link: "",
  });

  // ================= FETCH PROJECTS =================
  const fetchProjects = async () => {
    try {
      const res = await api.get("/api/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  const loadProjects = async () => {
    try {
      const res = await api.get("/api/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  loadProjects();
}, []);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  
  // ================= IMAGE UPLOAD =================

  const handleImageChange = (e) => {
  setForm({
    ...form,
    images: Array.from(e.target.files),
  });
};

  // ================= RESET FORM =================
  const resetForm = () => {
    setForm({
      name: "",
      type: "",
      status: "",
      description: "",
      images: [],
      github_link: "",
      demo_link: "",
    });
    setEditingId(null);
  };

  // ================= CREATE PROJECT =================
  const createProject = async () => {
  const formData = new FormData();

  formData.append("name", form.name);
  formData.append("type", form.type);
  formData.append("status", form.status);
  formData.append("description", form.description);
  formData.append("github_link", form.github_link);
  formData.append("demo_link", form.demo_link);

  form.images.forEach((image) => {
  formData.append("images[]", image);
});

  await api.post("/api/projects", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

  // ================= UPDATE PROJECT =================
  const updateProject = async () => {
  const formData = new FormData();

  formData.append("name", form.name);
  formData.append("type", form.type);
  formData.append("status", form.status);
  formData.append("description", form.description);
  formData.append("github_link", form.github_link);
  formData.append("demo_link", form.demo_link);

  form.images.forEach((image) => {
  formData.append("images[]", image);
});

  formData.append("_method", "PUT");

  await api.post(`/api/projects/${editingId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateProject();
      } else {
        await createProject();
      }

      resetForm();
      fetchProjects();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/projects/${id}`);
      setPendingDeleteId(null);
      fetchProjects();
    } catch (err) {
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };

  //================= EDIT =================
  const handleEdit = (project) => {
    setEditingId(project.id);

    setForm({
      name: project.name,
      type: project.type,
      status: project.status,
      description: project.description,
      images: [],
      github_link: project.github_link || "",
      demo_link: project.demo_link || "",
    });
  };

  if (loading) {
    return <AdminLoading label="Loading projects" />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">

      <AdminPageHeading title="Projects" description="Create, update, and organize portfolio projects." />

      {/* FORM */}
      <Card
        as="form"
        onSubmit={handleSubmit}
        className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >

        <div>
          <Label htmlFor="project-name">Project name</Label>
          <Input
          id="project-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Project Name"
          />
        </div>

        <div>
          <Label htmlFor="project-type">Project type</Label>
          <Input
          id="project-type"
          name="type"
          value={form.type}
          onChange={handleChange}
          placeholder="Type"
          />
        </div>

        <div>
          <Label htmlFor="project-status">Project status</Label>
          <Input
          id="project-status"
          name="status"
          value={form.status}
          onChange={handleChange}
          placeholder="Status"
          />
        </div>

        {/* IMAGE UPLOAD */}
        <div>
          <Label htmlFor="project-images">Project images</Label>
          <Input
            id="project-images"
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>

        <div>
          <Label htmlFor="project-github">GitHub link</Label>
          <Input
          id="project-github"
          name="github_link"
          value={form.github_link}
          onChange={handleChange}
          placeholder="GitHub Link"
          />
        </div>

        <div>
          <Label htmlFor="project-demo">Demo link</Label>
          <Input
          id="project-demo"
          name="demo_link"
          value={form.demo_link}
          onChange={handleChange}
          placeholder="Demo Link"
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="project-description">Description</Label>
          <Textarea
          id="project-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="h-40"
          />
        </div>

        <div className="md:col-span-2 flex gap-3">
          <Button
            type="submit"
            variant={editingId ? "secondary" : "primary"}
          >
            {editingId ? "Update Project" : "Add Project"}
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

      {/* PROJECT LIST */}
      <div className="grid md:grid-cols-2 lg:grid-cols-1 gap-4">

        {projects.map((project) => (
          <Card
            key={project.id}
            interactive
            className="admin-spotlight"
          >

            {/* Image */}
            <ProjectCarousel images={project.images} projectName={project.name} />

            <h2 className="text-xl font-bold">
              {project.name}
            </h2>

            <p className="text-caption text-text-secondary">
              {project.type} | {project.status}
            </p>

            <p className="mt-2 text-small text-text-secondary">
              {project.description}
            </p>

            <div className="flex gap-3 mt-4">

              <Button
                onClick={() => handleEdit(project)}
                variant="secondary"
                size="sm"
              >
                Edit
              </Button>

              <Button
                onClick={() => setPendingDeleteId(project.id)}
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
        title="Delete project?"
        description="This project will be permanently removed."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => handleDelete(pendingDeleteId)}
        loading={deleting}
      />
    </div>
  );
}

export default ProjectsManager;