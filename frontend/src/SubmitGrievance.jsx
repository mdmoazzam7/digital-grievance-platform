

import { useState } from "react";
import {
  FilePlus2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { createGrievance } from "./api";

const initialForm = {
  title: "",
  category: "",
  priority: "Medium",
  description: "",
};

const categories = [
  "Education",
  "Healthcare",
  "Electricity",
  "Water Supply",
  "Roads and Transportation",
  "Municipal Services",
  "Public Safety",
];

export default function SubmitGrievance({ onGrievanceSaved }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const inputClass =
    "mt-2 w-full rounded-lg border border-[#2B405E] bg-[#111F34] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#71849F] focus:border-[#568BFF]";

  const labelClass = "text-xs font-semibold text-[#C5D2C8]";

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
  }

  function validate() {
    const newErrors = {};

    if (form.title.trim().length < 5) {
      newErrors.title = "Title must contain at least 5 characters.";
    }

    if (!form.category) {
      newErrors.category = "Select a category.";
    }

    if (form.description.trim().length < 10) {
      newErrors.description =
        "Description must contain at least 10 characters.";
    }

    if (form.description.trim().length > 3000) {
      newErrors.description =
        "Description cannot exceed 3000 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setApiError("");

    if (!validate()) return;

    setLoading(true);

    try {
      const grievance = await createGrievance({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
      });

      const actualReference =
        grievance.grievanceId ||
        grievance.referenceId ||
        grievance._id ||
        grievance.id;

      if (!actualReference) {
        throw new Error(
          "Grievance was submitted, but the server did not return a reference number."
        );
      }

      setReference(actualReference);
      setSubmitted(true);

      if (onGrievanceSaved) {
        onGrievanceSaved();
      }
    } catch (error) {
      console.error("Grievance submission failed:", error);

      setApiError(
        error.message ||
          "Unable to submit grievance. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setErrors({});
    setSubmitted(false);
    setReference("");
    setApiError("");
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
            Your grievance has been submitted to CivicFlow.
            You can use the reference number below to track
            its progress.
          </p>

          <div className="mx-auto mt-7 max-w-sm rounded-xl border border-[#2B405E] bg-[#111F34] p-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#91A3BC]">
              Your reference number
            </p>

            <p className="mt-2 break-all text-xl font-bold tracking-wide text-[#568BFF]">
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

      <div className="flex gap-3 rounded-xl border border-[#244575] bg-[#162740] p-4">
        <AlertCircle
          size={19}
          className="mt-0.5 shrink-0 text-[#43C6DB]"
        />

        <p className="text-xs leading-5 text-[#BBD0FF]">
          Your grievance will be submitted securely using your
          logged-in citizen account and stored by the CivicFlow server.
        </p>
      </div>

      {apiError && (
        <div className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <p className="text-sm leading-5 text-red-300">
            {apiError}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3 border-b border-[#2B405E] pb-5">
            <FileText size={19} className="text-[#8CB1FF]" />

            <h2 className="text-sm font-semibold text-white">
              Grievance Information
            </h2>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Grievance Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={150}
                placeholder="Briefly describe your issue"
                className={inputClass}
                disabled={loading}
              />

              {errors.title && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Category *
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
                disabled={loading}
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {errors.category && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                maxLength={3000}
                placeholder="Explain your issue and provide relevant details..."
                className={`${inputClass} resize-y`}
                disabled={loading}
              />

              <div className="mt-2 flex justify-between">
                {errors.description ? (
                  <p className="text-xs text-red-400">
                    {errors.description}
                  </p>
                ) : (
                  <p className="text-[10px] text-[#91A3BC]">
                    Minimum 10 characters
                  </p>
                )}

                <p className="text-[10px] text-[#91A3BC]">
                  {form.description.length}/3000
                </p>
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Priority Level
              </label>

              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className={inputClass}
                disabled={loading}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#2B405E] bg-[#162740] p-5 sm:flex-row sm:items-center">
          <p className="text-[11px] text-[#91A3BC]">
            Fields marked with * are mandatory.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#568BFF] px-7 py-3.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <FilePlus2 size={17} />
                Submit Grievance
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}