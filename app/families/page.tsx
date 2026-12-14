"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AREAS, createRationDesk, maskCnic, type Status } from "@/lib/ration-desk";
import { loadData, saveData } from "../desk-storage";

const EMPTY_FORM = { name: "", cnic: "", phone: "", area: "", members: "", income: "" };

const STATUS_TEXT: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review: supervisor must check. No ration yet.",
  not_eligible: "Not eligible",
};

type Message = { ok: boolean; text: string };

// An empty box is "not a number", never 0.
function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

export default function FamiliesPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState<Message>();

  function change(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function register(event: FormEvent) {
    event.preventDefault();
    const desk = createRationDesk(loadData());
    const result = desk.registerFamily({
      ...form,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }
    saveData(desk.getData());
    const cnic = maskCnic(form.cnic.trim());
    setMessage({ ok: true, text: `Saved. CNIC ${cnic}. ${STATUS_TEXT[result.status]}` });
    setForm(EMPTY_FORM);
  }

  function textBox(field: keyof typeof EMPTY_FORM, label: string, numeric = false) {
    return (
      <p>
        <label>
          {label}
          <br />
          <input
            value={form[field]}
            onChange={(event) => change(field, event.target.value)}
            inputMode={numeric ? "numeric" : undefined}
            autoComplete="off"
          />
        </label>
      </p>
    );
  }

  return (
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Register a family</h1>
      <form onSubmit={register}>
        {textBox("name", "Name of the head of the family")}
        {textBox("cnic", "CNIC (like 12345-1234567-1)")}
        {textBox("phone", "Phone (11 digits, starts with 03)", true)}
        <p>
          <label>
            Area
            <br />
            <select value={form.area} onChange={(event) => change("area", event.target.value)}>
              <option value="">Choose an area</option>
              {AREAS.map((area) => (
                <option key={area}>{area}</option>
              ))}
            </select>
          </label>
        </p>
        {textBox("members", "Family members (1 to 20)", true)}
        {textBox("income", "Monthly income of the whole family (rupees)", true)}
        <button type="submit">Register</button>
      </form>
      {message && (
        <p role={message.ok ? "status" : "alert"}>
          <strong>{message.text}</strong>
        </p>
      )}
    </main>
  );
}
