import { useEffect, useState } from "react";
import api from "../api/axios";
import AdminConfirmDialog from "../components/AdminConfirmDialog";
import { AdminLoading } from "../components/AdminLoading";
import AdminPageHeading from "../components/AdminPageHeading";
import { Button, Card, Input, Label, Textarea } from "../components/ui";

//const API_URL = import.meta.env.VITE_API_URL;

function AboutManager() {

  const [abouts, setAbouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [pendingDeleteId,setPendingDeleteId]=useState(null);
  const [deleting,setDeleting]=useState(false);

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    image: null,
    email: "",
    phone: "",
    location: "",
    cv_file: null,
  });


  // ================= FETCH =================

  const fetchAbouts = async () => {
    try {

      const res = await api.get("/api/abouts");

      setAbouts(res.data);

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {

     const loadAbouts = async () => {
    try {
      const res = await api.get("/api/abouts");
      setAbouts(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  loadAbouts();

  }, []);



  // ================= HANDLE TEXT INPUT =================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };



  // ================= IMAGE UPLOAD =================

  const handleImageChange = (e) => {

    setForm({
      ...form,
      image: e.target.files[0],
    });

  };

  // ================= CV UPLOAD =================

    const handleCvChange = (e) => {
    setForm({
      ...form,
      cv_file: e.target.files[0],
    });
  };



  // ================= RESET =================

  const resetForm = () => {

    setForm({
      title: "",
      subtitle: "",
      description: "",
      image: null,
      email: "",
      phone: "",
      location: "",
      cv_file: null,
    });

    setEditingId(null);

  };



  // ================= CREATE =================

  const createAbout = async () => {


    const data = new FormData();


    Object.keys(form).forEach((key)=>{

      if(form[key]){
        data.append(key, form[key]);
      }

    });



    await api.post(
      "/api/abouts",
      data,
      {
        headers:{
          "Content-Type":"multipart/form-data"
        }
      }
    );

  };




  // ================= UPDATE =================

  const updateAbout = async () => {


    const data = new FormData();


    Object.keys(form).forEach((key)=>{

      if(form[key]){
        data.append(key, form[key]);
      }

    });


    data.append("_method","PUT");


    await api.post(
      `/api/abouts/${editingId}`,
      data,
      {
        headers:{
          "Content-Type":"multipart/form-data"
        }
      }
    );


  };




  // ================= SUBMIT =================

  const handleSubmit = async(e)=>{

    e.preventDefault();


    try{


      if(editingId){

        await updateAbout();

      }else{

        await createAbout();

      }


      resetForm();

      fetchAbouts();


    }catch(err){

      console.log(err);

    }

  };




  // ================= DELETE =================

  const handleDelete = async(id)=>{
    setDeleting(true);
    try{
      await api.delete(`/api/abouts/${id}`);
      setPendingDeleteId(null);
      fetchAbouts();
    }catch(err){
      console.log(err);
    } finally {
      setDeleting(false);
    }
  };




  // ================= EDIT =================


  const handleEdit = (about)=>{


    setEditingId(about.id);


    setForm({

      title: about.title || "",
      subtitle: about.subtitle || "",
      description: about.description || "",
      image:null,
      email: about.email || "",
      phone: about.phone || "",
      location: about.location || "",
      cv_file: null,

    });


  };




  if(loading){
    return <AdminLoading label="Loading About information" />;

  }




return (

<div className="max-w-6xl mx-auto p-6">


<AdminPageHeading title="About" description="Update your profile, contact details, and CV." />



<Card
as="form"
onSubmit={handleSubmit}
className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2"
>

<div><Label htmlFor="about-title">
    Title
  </Label>
<Input
id="about-title"
name="title"
value={form.title}
onChange={handleChange}
placeholder="Title"
/>
</div > 


<div><Label htmlFor="about-subtitle">
    Subtitle
  </Label>
<Input
id="about-subtitle"
name="subtitle"
value={form.subtitle}
onChange={handleChange}
placeholder="Subtitle"
/>
</div>



{/* IMAGE UPLOAD */}
<div><Label htmlFor="about-image">
    Image
  </Label>
<Input
id="about-image"
type="file"
accept="image/*"
onChange={handleImageChange}
/>

{editingId && abouts.find(a => a.id === editingId)?.image && (

<p className="text-small mt-2 text-text-secondary">

Current Image:

<a
href={abouts.find(a => a.id === editingId).image}
target="_blank"
rel="noopener noreferrer"
className="text-text-secondary underline ml-2 hover:text-text-primary"
>
{
abouts.find(a => a.id === editingId).image.split("/").pop()
}
</a>

</p>

)}

</div>



<div><Label htmlFor="about-email">
    Email
  </Label>
<Input
id="about-email"
name="email"
value={form.email}
onChange={handleChange}
placeholder="Email"
/>
</div>


<div><Label htmlFor="about-phone">
    Phone
  </Label>
<Input
id="about-phone"
name="phone"
value={form.phone}
onChange={handleChange}
placeholder="Phone"
/>
</div>


<div><Label htmlFor="about-location">
    Location
  </Label>
<Input
id="about-location"
name="location"
value={form.location}
onChange={handleChange}
placeholder="Location"
/>
</div>



<div><Label htmlFor="about-cv">
    Upload CV
  </Label>
<Input
  id="about-cv"
  type="file"
  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
  onChange={handleCvChange}
  className="md:col-span-2"
/>

{editingId && abouts.find(a => a.id === editingId)?.cv_file && (

<p className="text-small mt-2 text-text-secondary">

Current CV:

<a
href={abouts.find(a => a.id === editingId).cv_file}
target="_blank"
rel="noopener noreferrer"
className="text-text-secondary underline ml-2 hover:text-text-primary"
>
{
abouts.find(a => a.id === editingId).cv_file.split("/").pop()
}
</a>

</p>

)}
</div>



<div><Label htmlFor="about-description">
    Description
  </Label>
<Textarea
id="about-description"
name="description"

value={form.description}

onChange={handleChange}

placeholder="Description"

rows="5"

className="md:col-span-2"
/>
</div>




<div className="md:col-span-2 flex gap-3">


<Button

type="submit"

variant={editingId ? "secondary" : "primary"}

>

{editingId ? "Update About":"Create About"}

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





<div className="grid gap-4">


{abouts.map((about)=>(


<Card
key={about.id}
interactive
className="admin-spotlight"
>



{about.image && (

<img

alt={about.title || "About image"}

className="w-40 h-40 object-cover rounded mb-4"

/>

)}





<h2 className="text-2xl font-bold">

{about.title}

</h2>



<p className="text-small text-text-secondary">

{about.subtitle}

</p>



<p className="mt-3 text-small text-text-secondary">

{about.description}

</p>



<div className="mt-3 text-small text-text-secondary">

<p>Email: {about.email}</p>

<p>Phone: {about.phone}</p>

<p>Location: {about.location}</p>

{about.cv_file && (
  <p className="mt-2">
    <strong>Current CV:</strong>{" "}

    <a
href={about.cv_file}
target="_blank"
rel="noopener noreferrer"
className="text-text-secondary underline hover:text-text-primary"
>
View File
</a>
  </p>
)}
</div>





<div className="mt-4 flex gap-3">


<Button

onClick={()=>handleEdit(about)}

variant="secondary"
size="sm"

>

Edit

</Button>

 

<Button

onClick={()=>setPendingDeleteId(about.id)}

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
  title="Delete About record?"
  description="This About record will be permanently removed."
  onCancel={() => setPendingDeleteId(null)}
  onConfirm={() => handleDelete(pendingDeleteId)}
  loading={deleting}
/>

</div>

);

}


export default AboutManager;