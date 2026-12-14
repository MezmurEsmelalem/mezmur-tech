import { useEffect, useState, useRef } from "react";
import api from "../api/axios";
import * as FaIcons from "react-icons/fa";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Button, Card, Input, Label, Textarea } from "../components/ui";

function ServicesManager() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    icon: "",
    price: "",
    is_active: true,
  });

  // ICON MODAL STATES
  const [iconModalOpen, setIconModalOpen] = useState(false);
  const [iconSearch, setIconSearch] = useState("");
  const modalRef = useRef(null);

  const iconKeys = Object.keys(FaIcons).filter((key) =>
    key.toLowerCase().includes(iconSearch.toLowerCase())
  );

  // ================= FETCH SERVICES =================
  const fetchServices = async () => {
    try {
      const res = await api.get("/api/services");
      setServices(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
   const loadServices = async () => {
    try {
      const res = await api.get("/api/services");
      setServices(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  loadServices();
}, []);
  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // ================= RESET =================
  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      icon: "",
      price: "",
      is_active: true,
    });

    setEditingId(null);
  };

  // ================= CREATE =================
  const createService = async () => {
    await api.post("/api/services", form);
  };

  // ================= UPDATE =================
  const updateService = async () => {
    await api.put(`/api/services/${editingId}`, form);
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateService();
      } else {
        await createService();
      }

      resetForm();
      fetchServices();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/api/services/${id}`);
      setPendingDeleteId(null);
      fetchServices();
    } catch (err) {
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };

  // ================= EDIT =================
  const handleEdit = (service) => {
    setEditingId(service.id);

    setForm({
      title: service.title || "",
      description: service.description || "",
      icon: service.icon || "",
      price: service.price || "",
      is_active: service.is_active,
    });
  };

  // ================= SELECT ICON =================
  const selectIcon = (iconName) => {
    setForm({ ...form, icon: iconName });
    setIconModalOpen(false);
    setIconSearch("");
  };

  // CLOSE MODAL OUTSIDE CLICK
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setIconModalOpen(false);
        setIconSearch("");
      }
    };

    if (iconModalOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [iconModalOpen]);

  if (loading) {
    return <AdminLoading label="Loading services" />;
  }

  const SelectedIcon = form.icon ? FaIcons[form.icon] : null;

  return (
    <div className="max-w-6xl mx-auto p-6">

      <AdminPageHeading title="Services" description="Configure the services presented to visitors." />

      {/* FORM */}
      <Card
        as="form"
        onSubmit={handleSubmit}
        className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div>
          <Label htmlFor="service-title">Service title</Label>
          <Input
          id="service-title"
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Service Title"
          />
        </div>

        {/* ICON PICKER BUTTON */}
        <Button
          type="button"
          onClick={() => setIconModalOpen(true)}
          variant="secondary"
          className="justify-start"
          aria-label="Choose service icon"
        >
          {SelectedIcon ? <SelectedIcon /> : null}
          {form.icon || "Choose Icon"}
        </Button>

        <div className="md:col-span-2">
          <Label htmlFor="service-price">Price</Label>
          <Input
          id="service-price"
          type="text"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Price (Negotiable, Contact Me, etc.)"
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="service-description">Description</Label>
          <Textarea
          id="service-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Service Description"
          rows="4"
          />
        </div>

        <Label htmlFor="service-active" className="flex items-center gap-2">
          <input
            id="service-active"
            type="checkbox"
            name="is_active"
            checked={form.is_active}
            onChange={handleChange}
          />
          Active Service
        </Label>

        <Button
          type="submit"
          className="md:col-span-2"
        >
          {editingId ? "Update" : "Create"} Service
        </Button>
      </Card>

      {/* SERVICES LIST */}
      <div className="grid md:grid-cols-2 gap-4">
        {services.map((service) => {
          const Icon = FaIcons[service.icon];

          return (
            <Card key={service.id} interactive className="admin-spotlight">

              {Icon && <Icon className="text-3xl mb-2" />}

              <h2 className="text-xl font-bold">{service.title}</h2>
              <p className="text-small text-text-secondary">{service.description}</p>
              <p className="font-semibold text-text-primary">{service.price}</p>

              <div className="flex gap-2 mt-3">
                <Button
                  onClick={() => handleEdit(service)}
                  variant="secondary"
                  size="sm"
                >
                  Edit
                </Button>

                <Button
                  onClick={() => setPendingDeleteId(service.id)}
                  variant="ghost"
                  size="sm"
                >
                  Delete
                </Button>

              </div>
              </Card>
          );
        })}
      </div>

      {/* ICON PICKER MODAL */}
      {iconModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-background-base/90 p-4 backdrop-blur-sm">
          <div
            ref={modalRef}
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-card border border-border-subtle bg-surface-card p-5 shadow-top"
          >
            <h2 className="text-lg font-bold mb-2">Select Icon</h2>

            <Label htmlFor="service-icon-search">Search icons</Label>
            <Input
              id="service-icon-search"
              value={iconSearch}
              onChange={(e) => setIconSearch(e.target.value)}
              placeholder="Search icon..."
              className="mb-3"
            />

            <div className="grid grid-cols-8 gap-2">
              {iconKeys.map((key) => {
                const IconComp = FaIcons[key];
                return (
                  <Button
                    type="button"
                    variant="ghost"
                    key={key}
                    onClick={() => selectIcon(key)}
                    className="h-10 min-w-10 border border-border-subtle"
                    aria-label={`Select ${key}`}
                  >
                    <IconComp />
                  </Button>
                );
              })}
            </div>

            <Button
              onClick={() => setIconModalOpen(false)}
              className="mt-3"
              variant="secondary"
            >
              Close
            </Button>
          </div>
        </div>
      )}

      <AdminConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete service?"
        description="This service will be permanently removed."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => handleDelete(pendingDeleteId)}
        loading={deleting}
      />
    </div>
  );
}

export default ServicesManager;