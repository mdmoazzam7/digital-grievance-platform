
import { useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Pencil,
  Save,
  X,
  CheckCircle2,
  CalendarDays,
  Building2,
} from "lucide-react";

const STORAGE_KEY = "civicflow_profile";

const defaultProfile = {
  fullName: "Citizen User",
  email: "citizen@example.com",
  phone: "",
  address: "",
  city: "",
  state: "Tamil Nadu",
  pincode: "",
  occupation: "",
};

export default function Profile() {
  const [profile, setProfile] = useState(() => {
    try {
      return {
        ...defaultProfile,
        ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"),
      };
    } catch {
      return defaultProfile;
    }
  });

  const [form, setForm] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function handleSave(e) {
    e.preventDefault();

    if (!form.fullName.trim() || !form.email.trim()) {
      setMessage("Name and email are required.");
      return;
    }

    const updated = {
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    setProfile(updated);
    setForm(updated);
    setEditing(false);
    setMessage("Profile updated successfully!");

    // Notify App.jsx that the profile has changed.
    window.dispatchEvent(
      new CustomEvent("civicflow-profile-updated", {
        detail: updated,
      })
    );
  }

  function handleCancel() {
    setForm(profile);
    setEditing(false);
    setMessage("");
  }

  const fields = [
    { label: "Full name", name: "fullName", icon: UserRound, required: true },
    { label: "Email address", name: "email", icon: Mail, required: true },
    { label: "Phone number", name: "phone", icon: Phone },
    { label: "Residential address", name: "address", icon: MapPin },
    { label: "City", name: "city", icon: Building2 },
    { label: "State", name: "state", icon: MapPin },
    { label: "PIN code", name: "pincode", icon: MapPin },
    { label: "Occupation", name: "occupation", icon: Building2 },
  ];

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 p-5 md:p-8 xl:p-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#83AFFF]">
            CITIZEN SERVICES / MY PROFILE
          </p>

          <h1 className="text-3xl font-semibold text-white">
            My Profile
          </h1>

          <p className="mt-3 text-sm text-[#91A3BC]">
            Manage your personal information and contact details.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setForm(profile);
              setEditing(true);
              setMessage("");
            }}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#3978E8] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#568BFF]"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-[#2B405E] bg-[#162740] p-4 text-xs text-[#83AFFF]">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#2B405E] bg-[#162740]">
        <div className="bg-gradient-to-r from-[#19365E] to-[#111F34] p-7 md:p-9">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#568BFF]/40 bg-[#294A79] text-white">
              <UserRound size={38} />
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-white">
                {profile.fullName}
              </h2>

              <p className="mt-2 text-sm text-[#B2C0D4]">
                {profile.email}
              </p>

              <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#83AFFF]">
                <ShieldCheck size={14} />
                Citizen Account
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-9">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">
                Personal Information
              </h3>
              <p className="mt-1 text-xs text-[#91A3BC]">
                Your registered citizen details.
              </p>
            </div>

            <span className="rounded-md bg-[#1C3150] px-3 py-1.5 text-[10px] text-[#83AFFF]">
              {editing ? "Editing" : "View only"}
            </span>
          </div>

          <form onSubmit={handleSave}>
            <div className="grid gap-6 md:grid-cols-2">
              {fields.map((field) => {
                const Icon = field.icon;

                return (
                  <div key={field.name}>
                    <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#B2C0D4]">
                      <Icon size={15} className="text-[#83AFFF]" />
                      {field.label}
                      {field.required && (
                        <span className="text-red-400">*</span>
                      )}
                    </label>

                    <input
                      name={field.name}
                      value={form[field.name] || ""}
                      onChange={handleChange}
                      disabled={!editing}
                      required={field.required}
                      type={field.name === "email" ? "email" : "text"}
                      maxLength={field.name === "address" ? 200 : 100}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition ${
                        editing
                          ? "border-[#568BFF] bg-[#111F34] text-white focus:ring-2 focus:ring-[#568BFF]/20"
                          : "border-[#2B405E] bg-[#111F34]/60 text-[#B2C0D4]"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {editing && (
              <div className="mt-9 flex flex-col justify-end gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#2B405E] px-5 py-3 text-xs font-semibold text-[#B2C0D4] hover:bg-[#1C3150]"
                >
                  <X size={15} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#3978E8] px-6 py-3 text-xs font-semibold text-white hover:bg-[#568BFF]"
                >
                  <Save size={15} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-[#2B405E] bg-[#162740] p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#1C3150] p-3 text-[#83AFFF]">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Account Status
              </h3>
              <p className="mt-1 text-[11px] text-[#91A3BC]">
                Current account information
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#2B405E] pt-5">
            <span className="text-xs text-[#91A3BC]">Account type</span>
            <span className="text-xs font-semibold text-white">
              Citizen
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-[#91A3BC]">Portal access</span>
            <span className="rounded-md bg-[#174B3D] px-3 py-1.5 text-[10px] font-semibold text-emerald-300">
              Active (Demo)
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#2B405E] bg-[#162740] p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#1C3150] p-3 text-[#83AFFF]">
              <CalendarDays size={21} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                Profile Information
              </h3>
              <p className="mt-1 text-[11px] text-[#91A3BC]">
                Your profile management
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#2B405E] pt-5">
            <p className="text-xs text-[#91A3BC]">
              Profile details are stored locally in this browser for the
              current demo.
            </p>

            <p className="mt-3 text-[11px] leading-5 text-[#91A3BC]">
              Database synchronization and authentication will be connected
              during backend integration.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#2B405E] pt-5 text-[10px] text-[#91A3BC]">
        CivicFlow · Citizen Profile Management
      </footer>
    </div>
  );
}
