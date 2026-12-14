import { useEffect, useState } from "react";
import api from "../api/axios";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Badge, Button, Card, Input, Label, Textarea } from "../components/ui";

const API_URL = import.meta.env.VITE_API_URL;

function BlogsManager() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    image: null,
    status: "Draft",
  });

  // ================= FETCH BLOGS =================
  const fetchBlogs = async () => {
    try {
      const res = await api.get("/api/admin/blogs");
      setBlogs(res.data);
    } catch (err) {
      console.log("Error loading blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const loadBlogs = async () => {
    try {
      const res = await api.get("/api/admin/blogs");
      setBlogs(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  loadBlogs();
}, []);

  // ================= INPUT HANDLER =================
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ================= IMAGE UPLOAD =================

  const handleImageChange = (e) => {

    setForm({
      ...form,
      image: e.target.files[0],
    });

  };

  // ================= RESET =================
  const resetForm = () => {
    setForm({
      title: "",
      excerpt: "",
      content: "",
      image: null,
      status: "Draft",
    });
    setEditingId(null);
  };

  // ================= CREATE BLOG =================
  const createBlog = async () => {
    const formData = new FormData();
  
    formData.append("title", form.title);
    formData.append("excerpt", form.excerpt);
    formData.append("content", form.content);
    formData.append("status", form.status);
  
    if (form.image) {
      formData.append("image", form.image);
    }
  
    await api.post("/api/blogs", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  };

  // ================= UPDATE =================
  // ================= CREATE BLOG =================
  const updateBlog = async () => {
    const formData = new FormData();
  
    formData.append("title", form.title);
    formData.append("excerpt", form.excerpt);
    formData.append("content", form.content);
    formData.append("status", form.status);
  
    if (form.image) {
      formData.append("image", form.image);
    }
    
    formData.append("_method", "PUT");

    await api.post(`/api/blogs/${editingId}`, formData, {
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
        await updateBlog();
      } else {
        await createBlog();
      }

      resetForm();
      fetchBlogs();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/blogs/${id}`);
      setPendingDeleteId(null);
      fetchBlogs();
    } catch (err) {
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };

  // ================= EDIT =================
  const handleEdit = (blog) => {
    setEditingId(blog.id);

    setForm({
      title: blog.title,
      excerpt: blog.excerpt || "",
      content: blog.content,
      image: null,
      status: blog.status || "Draft",
    });
  };

  if (loading) {
    return <AdminLoading label="Loading blog posts" />;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">

      <AdminPageHeading title="Blogs" description="Write posts and manage publication status." />

      {/* FORM */}
      <Card
        as="form"
        onSubmit={handleSubmit}
        className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >

        <div>
          <Label htmlFor="blog-title">Title</Label>
          <Input
          id="blog-title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Title"
          />
        </div>

        <div>
          <Label htmlFor="blog-excerpt">Excerpt</Label>
          <Input
          id="blog-excerpt"
          name="excerpt"
          value={form.excerpt}
          onChange={handleChange}
          placeholder="Excerpt"
          />
        </div>

        {/* IMAGE UPLOAD */}
        <div>
          <Label htmlFor="blog-image">Blog image</Label>
          <Input
            id="blog-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>

        <div>
          <Label htmlFor="blog-status">Status</Label>
          <select
          id="blog-status"
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="blog-content">Content</Label>
          <Textarea
          id="blog-content"
          name="content"
          value={form.content}
          onChange={handleChange}
          placeholder="Content"
          />
        </div>

        <div className="md:col-span-2 flex gap-3">
          <Button
            type="submit"
            variant={editingId ? "secondary" : "primary"}
          >
            {editingId ? "Update Blog" : "Add Blog"}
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

      {/* BLOG LIST */}
      <div className="grid md:grid-cols-2 gap-4">

        {blogs.map((blog) => (
          <Card
            key={blog.id}
            interactive
            className="admin-spotlight"
          >

          {blog.image && (

        <img
        alt={blog.title || "Blog image"}

        src={`${API_URL}/storage/${blog.image}`}

        className="w-40 h-40 object-cover rounded mb-4"

        />

        )}

            <h2 className="text-xl font-bold">
              {blog.title}
            </h2>

            <p className="text-caption text-text-secondary">
              Status: <Badge>{blog.status}</Badge>
            </p>

            <p className="mt-2 text-small text-text-secondary">
              {blog.excerpt}
            </p>

            <div className="flex gap-3 mt-4">

              <Button
                onClick={() => handleEdit(blog)}
                variant="secondary"
                size="sm"
              >
                Edit
              </Button>

              <Button
                onClick={() => setPendingDeleteId(blog.id)}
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
        title="Delete blog post?"
        description="This blog post will be permanently removed."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => handleDelete(pendingDeleteId)}
        loading={deleting}
      />
    </div>
  );
}

export default BlogsManager;