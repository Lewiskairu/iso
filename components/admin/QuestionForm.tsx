"use client"

import React, { useState } from "react";

export interface QuestionFormProps {
  initialValues?: {
    text?: string;
    type?: string;
    helpText?: string;
  };
  onSubmit: (values: { text: string; type: string; helpText: string }) => void;
  loading?: boolean;
  error?: string;
}

export const QuestionForm: React.FC<QuestionFormProps> = ({ initialValues, onSubmit, loading, error }) => {
  const [text, setText] = useState(initialValues?.text || "");
  const [type, setType] = useState(initialValues?.type || "text");
  const [helpText, setHelpText] = useState(initialValues?.helpText || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ text, type, helpText });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-medium">Question Text</label>
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          className="input input-bordered w-full"
          required
        />
      </div>
      <div>
        <label className="block font-medium">Type</label>
        <select
          value={type}
          onChange={e => setType(e.target.value)}
          className="select select-bordered w-full"
        >
          <option value="text">Text</option>
          <option value="number">Number</option>
          <option value="choice">Choice</option>
          <option value="evidence">Evidence Upload</option>
        </select>
      </div>
      <div>
        <label className="block font-medium">Help Text</label>
        <input
          type="text"
          value={helpText}
          onChange={e => setHelpText(e.target.value)}
          className="input input-bordered w-full"
        />
      </div>
      {error && <div className="text-red-600">{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Saving..." : "Save Question"}
      </button>
    </form>
  );
};
