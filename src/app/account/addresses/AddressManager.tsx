"use client";

import { useState, useTransition } from "react";
import { createAddress, updateAddress, deleteAddress } from "@/app/actions/addresses";
import { MapPin, Plus, Pencil, Trash2, X, Loader2 } from "lucide-react";

export interface AddressRecord {
  id: string;
  label: string | null;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string | null;
  isDefault: boolean;
}

type AddressForm = {
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
};

const emptyForm: AddressForm = {
  label: "",
  firstName: "",
  lastName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  isDefault: false,
};

export default function AddressManager({
  initialAddresses,
}: {
  initialAddresses: AddressRecord[];
}) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function openNewForm() {
    setEditingId(null);
    setForm({ ...emptyForm, isDefault: addresses.length === 0 });
    setError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function openEditForm(address: AddressRecord) {
    setEditingId(address.id);
    setForm({
      label: address.label || "",
      firstName: address.firstName,
      lastName: address.lastName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode || "",
      isDefault: address.isDefault,
    });
    setError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function updateField<K extends keyof AddressForm>(key: K, value: AddressForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    startTransition(async () => {
      const result = editingId
        ? await updateAddress(editingId, form)
        : await createAddress(form);

      if (result.error) {
        setError(result.error);
        return;
      }

      window.location.reload();
    });
  }

  function handleDelete(addressId: string) {
    if (!window.confirm("Delete this saved address?")) return;

    setError(null);
    setNotice(null);

    startTransition(async () => {
      const result = await deleteAddress(addressId);

      if (result.error) {
        setError(result.error);
        return;
      }

      setAddresses((current) => {
        const remaining = current.filter((address) => address.id !== addressId);
        if (!remaining.some((address) => address.isDefault) && remaining.length > 0) {
          remaining[0] = { ...remaining[0], isDefault: true };
        }
        return remaining;
      });

      setNotice("Address deleted.");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-charcoal">My Addresses</h1>
          <p className="text-sm text-muted">Manage your delivery locations.</p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-hover"
        >
          <Plus size={16} /> Add Address
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-border bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              {editingId ? "Edit Address" : "Add New Address"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-md p-2 text-muted hover:bg-slate-100"
              aria-label="Close address form"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Address label (optional)" value={form.label} onChange={(v) => updateField("label", v)} placeholder="Home, Office..." />
            <Field label="Phone number" value={form.phone} onChange={(v) => updateField("phone", v)} required type="tel" />
            <Field label="First name" value={form.firstName} onChange={(v) => updateField("firstName", v)} required />
            <Field label="Last name" value={form.lastName} onChange={(v) => updateField("lastName", v)} required />
            <div className="sm:col-span-2">
              <Field label="Street address" value={form.street} onChange={(v) => updateField("street", v)} required />
            </div>
            <Field label="City / Town" value={form.city} onChange={(v) => updateField("city", v)} required />
            <Field label="State" value={form.state} onChange={(v) => updateField("state", v)} required placeholder="e.g. Lagos" />
            <Field label="Postal code (optional)" value={form.postalCode} onChange={(v) => updateField("postalCode", v)} />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => updateField("isDefault", e.target.checked)}
              className="h-4 w-4"
            />
            Set as my default delivery address
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {isPending && <Loader2 size={16} className="animate-spin" />}
              {isPending ? "Saving..." : editingId ? "Save Changes" : "Save Address"}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              disabled={isPending}
              className="rounded-md border border-border px-5 py-2.5 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <MapPin size={40} className="mx-auto mb-4 text-muted" />
          <h2 className="mb-2 text-lg font-bold text-charcoal">No addresses saved</h2>
          <p className="mb-4 text-sm text-muted">Add a delivery address to make checkout easier.</p>
          <button
            type="button"
            onClick={openNewForm}
            className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-white"
          >
            Add your first address
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="relative rounded-xl border border-border bg-white p-5">
              {address.isDefault && (
                <span className="absolute right-4 top-4 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  Default
                </span>
              )}

              {address.label && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  {address.label}
                </p>
              )}
              <h3 className="mb-2 font-bold text-charcoal">
                {address.firstName} {address.lastName}
              </h3>
              <p className="mb-1 text-sm text-muted">{address.street}</p>
              <p className="mb-3 text-sm text-muted">
                {address.city}, {address.state} {address.postalCode || ""}
              </p>
              <p className="mb-4 text-sm font-medium text-charcoal">{address.phone}</p>

              <div className="flex gap-4 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => openEditForm(address)}
                  className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(address.id)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1 text-sm font-bold text-danger hover:underline disabled:opacity-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required = false,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-charcoal">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-border px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}
