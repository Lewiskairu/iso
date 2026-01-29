"use client"

import React, { useState } from "react";

export interface ClauseFormProps {
  initialValues?: {
    number?: string;
    title?: string;
    description?: string;
  };
  onSubmit: (values: { number: string; title: string; description: string }) => void;
  loading?: boolean;
  error?: string;
}

export const ClauseForm: React.FC<ClauseFormProps> = ({ initialValues, onSubmit, loading, error }) => {
  const [number, setNumber] = useState(initialValues?.number || "");
  const [title, setTitle] = useState(initialValues?.title || "");
  const [description, setDescription] = useState(initialValues?.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ number, title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-medium">Clause Number</label>
        <input
          type="text"
          value={number}
          onChange={e => setNumber(e.target.value)}
          className="input input-bordered w-full"
          required
        />
      </div>
      <div>
        <label className="block font-medium">Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="input input-bordered w-full"
          required
        />
      </div>
      <div>
        <label className="block font-medium">Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="textarea textarea-bordered w-full"
        />
      </div>
      {error && <div className="text-red-600">{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Saving..." : "Save Clause"}
      </button>
    </form>
  );
};
