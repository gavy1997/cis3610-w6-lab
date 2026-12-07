"use client";

import { useState, useEffect, FormEvent } from "react";

interface ResourceItem {
  id: string;
  title: string;
  category: string;
  url: string;
}

export default function ResourceDirectoryPage() {
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("documentation");
  const [url, setUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function initResources() {
      const res = await fetch("/api/resources");
      if (res.ok && !cancelled) {
        const json = await res.json();
        setItems(json.items || []);
      }
    }

    initResources();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg("Submitting...");

    const res = await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, url }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(`Error (${res.status}): ${data.error}`);
      return;
    }

    const createdItem = data.item ?? data.data ?? data;
    if (!createdItem || !createdItem.category) {
      setStatusMsg("Saved, but response item format was unexpected.");
      const refreshRes = await fetch("/api/resources");
      if (refreshRes.ok) {
        const refreshJson = await refreshRes.json();
        setItems(refreshJson.items || []);
      }
      return;
    }

    setItems((prev) => [createdItem, ...prev.filter(Boolean)]);
    setTitle("");
    setUrl("");
    setStatusMsg("Resource added.");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">CIS 3610 Developer Resource Directory</h1>
          <p className="text-slate-300 text-sm">Semantic HTML5 + Schema Validation + Parameterized CRUD</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="form-heading" className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 id="form-heading" className="text-lg font-semibold mb-4">Add New Resource</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium">Resource Title</label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded border p-2"
                placeholder="MDN Web Docs: Semantic HTML"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded border p-2"
              >
                <option value="documentation">Documentation</option>
                <option value="tutorial">Tutorial</option>
                <option value="tool">Tool</option>
              </select>
            </div>

            <div>
              <label htmlFor="url" className="block text-sm font-medium">URL</label>
              <input
                id="url"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="mt-1 w-full rounded border p-2"
                placeholder="https://developer.mozilla.org"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded font-medium hover:bg-blue-700"
            >
              Save Resource
            </button>
            {statusMsg && (
              <p role="status" className="text-sm text-slate-700 mt-2">{statusMsg}</p>
            )}
          </form>
        </section>

        <section aria-labelledby="list-heading" className="space-y-3">
          <h2 id="list-heading" className="text-lg font-semibold">Saved Resources ({items.length})</h2>
          {items.filter(Boolean).map((item, idx) => (
            <article key={item.id ?? idx} className="bg-white p-4 rounded-lg shadow-sm border">
              <span className="text-xs uppercase font-semibold text-blue-600">
                {item?.category ?? "resource"}
              </span>
              <h3 className="font-medium text-base mt-1">
                <a
                  href={item?.url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {item?.title ?? "Untitled Resource"}
                </a>
              </h3>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}