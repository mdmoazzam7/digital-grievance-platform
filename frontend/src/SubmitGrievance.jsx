import { useState } from "react";
import {
  FilePlus2,
  UserRound,
  MapPin,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "civicflow_grievances";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  title: "",
  category: "",
  department: "",
  location: "",
  priority: "Medium",
  description: "",
};

const categories = [
  "Roads and Infrastructure",
  "Water Supply",
  "Electricity",
  "Sanitation and Waste Management",
  "Public Transportation",
  "Healthcare",
  "Education",
  "Public Safety",
  "Other",
];

const departments = [
  "Public Works",
  "Water Services",
  "Electricity Department",
  "Sanitation Department",
  "Transport Department",
  "Healthcare Department",
  "Education Department",
  "Public Safety Department",
  "Other",
];

function getSavedGrievances() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function SubmitGrievance({ onGrievanceSaved }) {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");

  const inputClass =
    "mt-2 w-full rounded-lg border border-[#2B405E] bg-[#111F34] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#71849F] focus:border-[#568BFF]";

  const labelClass = "text-xs font-semibold text-[#C5D2C8]";

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  function validate() {
    const newErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!/^\d{10}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }

    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.category) newErrors.category = "Select a category";
    if (!form.department) newErrors.department = "Select a department";
    if (!form.location.trim()) newErrors.location = "Location is required";

    if (form.description.trim().length < 20) {
      newErrors.description = "Enter at least 20 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) return;

    try {
      const existingGrievances = getSavedGrievances();

      const newReference =
        "CIV-DEMO-" + Date.now().toString().slice(-6);

      const newGrievance = {
        id: newReference,
        referenceId: newReference,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        category: form.category,
        department: form.department,
        location: form.location.trim(),
        priority: form.priority,
        description: form.description.trim(),
        attachmentName: file ? file.name : "",
        status: "Submitted",
        createdAt: new Date().toISOString(),
      };

      const updatedGrievances = [
        newGrievance,
        ...existingGrievances,
      ];

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedGrievances)
      );

      setReference(newReference);
      setSubmitted(true);

      if (onGrievanceSaved) {
        onGrievanceSaved();
      }
    } catch (error) {
      console.error("Grievance saving failed:", error);
      alert("Unable to save grievance. Please check your browser storage.");
    }
  }

  function resetForm() {
    setForm(initialForm);
    setFile(null);
    setErrors({});
    setSubmitted(false);
    setReference("");
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-[1000px] p-5 md:p-9">
        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] px-6 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#174453] text-[#43C6DB]">
            <CheckCircle2 size={34} />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-white">
            Grievance submitted successfully!
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#91A3BC]">
            Your grievance has been saved in this browser. You can now track
            its progress using your reference number.
          </p>

          <div className="mx-auto mt-7 max-w-sm rounded-xl border border-[#2B405E] bg-[#111F34] p-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#91A3BC]">
              Your reference number
            </p>

            <p className="mt-2 text-xl font-bold tracking-wide text-[#568BFF]">
              {reference}
            </p>
          </div>

          <button
            onClick={resetForm}
            className="mt-8 rounded-lg bg-[#568BFF] px-6 py-3 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Submit another grievance
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1100px] space-y-6 p-5 md:p-8">
      <div>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#568BFF]">
          CITIZEN SERVICES
        </p>

        <h1 className="text-3xl font-semibold text-white">
          Submit a Grievance
        </h1>

        <p className="mt-3 text-sm text-[#91A3BC]">
          Share your concern with the relevant public service department.
        </p>
      </div>

      <div className="flex gap-3 rounded-xl border border-[#685535] bg-[#342D20] p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-[#E5C27D]" />
        <p className="text-xs leading-5 text-[#D8C69D]">
          Demonstration mode: grievance records are currently stored in your
          browser. Server integration is pending.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3 border-b border-[#2B405E] pb-5">
            <UserRound size={19} className="text-[#8CB1FF]" />
            <h2 className="text-sm font-semibold text-white">
              Personal Information
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["fullName", "Full Name", "Enter your full name"],
              ["email", "Email Address", "example@email.com"],
              ["phone", "Mobile Number", "10-digit mobile number"],
            ].map(([name, label, placeholder]) => (
              <div key={name}>
                <label className={labelClass}>{label} *</label>
                <input
                  name={name}
                  type={name === "email" ? "email" : "text"}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  maxLength={name === "phone" ? 10 : 100}
                  className={inputClass}
                />
                {errors[name] && (
                  <p className="mt-1 text-xs text-red-400">{errors[name]}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3 border-b border-[#2B405E] pb-5">
            <FileText size={19} className="text-[#8CB1FF]" />
            <h2 className="text-sm font-semibold text-white">
              Grievance Information
            </h2>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Grievance Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={120}
                placeholder="Briefly describe your issue"
                className={inputClass}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-400">{errors.title}</p>
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-400">{errors.category}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Department *</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select a department</option>
                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-1 text-xs text-red-400">{errors.department}</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Location *</label>
              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A3BC]"
                />
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter area, street or landmark"
                  className={`${inputClass} pl-11`}
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-xs text-red-400">{errors.location}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                maxLength={2000}
                placeholder="Explain the issue and provide relevant details..."
                className={`${inputClass} resize-y`}
              />
              <div className="mt-2 flex justify-between">
                {errors.description ? (
                  <p className="text-xs text-red-400">{errors.description}</p>
                ) : (
                  <p className="text-[10px] text-[#91A3BC]">
                    Minimum 20 characters
                  </p>
                )}
                <p className="text-[10px] text-[#91A3BC]">
                  {form.description.length}/2000
                </p>
              </div>
            </div>

            <div>
              <label className={labelClass}>Priority Level</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-5 flex items-center gap-3">
            <Upload size={19} className="text-[#8CB1FF]" />
            <h2 className="text-sm font-semibold text-white">
              Supporting Document
            </h2>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#354C6D] bg-[#111F34] px-5 py-9 text-center hover:border-[#568BFF]">
            <Upload size={24} className="text-[#568BFF]" />
            <p className="mt-3 text-xs font-semibold text-white">
              Choose a supporting file
            </p>
            <p className="mt-2 text-[10px] text-[#91A3BC]">
              PDF, JPG or PNG · Maximum 5 MB
            </p>

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (!selected) return;

                const allowed = [
                  "application/pdf",
                  "image/jpeg",
                  "image/png",
                ];

                if (!allowed.includes(selected.type)) {
                  alert("Please select a PDF, JPG or PNG file.");
                  e.target.value = "";
                  setFile(null);
                  return;
                }

                if (selected.size > 5 * 1024 * 1024) {
                  alert("File size must not exceed 5 MB.");
                  e.target.value = "";
                  setFile(null);
                  return;
                }

                setFile(selected);
              }}
            />
          </label>

          {file && (
            <p className="mt-3 text-xs text-[#43C6DB]">
              Selected: {file.name}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#2B405E] bg-[#162740] p-5 sm:flex-row sm:items-center">
          <p className="text-[11px] text-[#91A3BC]">
            Fields marked with * are mandatory.
          </p>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#568BFF] px-7 py-3.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <FilePlus2 size={17} />
            Submit Grievance
          </button>
        </div>
      </form>
    </section>
  );
}