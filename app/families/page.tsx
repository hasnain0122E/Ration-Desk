"use client";

import { useState, type FormEvent } from "react";
import { AREAS, createRationDesk, maskCnic, type Status } from "@/lib/ration-desk";
import { Icon } from "../components/icons";
import { PageHead } from "../components/page-head";
import { CnicPlate } from "../components/plate";
import { loadData, saveData } from "../desk-storage";

const EMPTY_FORM = { name: "", cnic: "", phone: "", area: "", members: "", income: "" };

const STATUS_TEXT: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review: supervisor must check. No ration yet.",
  not_eligible: "Not eligible",
};

type Message =
  | { ok: false; text: string }
  | { ok: true; cnic: string; status: Status };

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
    setMessage({ ok: true, cnic: maskCnic(form.cnic.trim()), status: result.status });
    setForm(EMPTY_FORM);
  }

  function textBox(field: keyof typeof EMPTY_FORM, label: string, hint?: string, numeric = false) {
    return (
      <div className="field">
        <label htmlFor={`f-${field}`}>{label}</label>
        {hint && (
          <span className="hint" id={`h-${field}`}>
            {hint}
          </span>
        )}
        <input
          id={`f-${field}`}
          className="input"
          value={form[field]}
          onChange={(event) => change(field, event.target.value)}
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          aria-describedby={hint ? `h-${field}` : undefined}
        />
      </div>
    );
  }

  return (
    <main className="page" id="main">
      <PageHead
        title="Register a family"
        lede="Fill in every box. The desk tells you at once if the family is eligible."
      />

      {message?.ok === false && (
        <div className="alert alert-bad result" role="alert">
          <Icon name="ban" />
          <div className="alert-body">
            <p className="alert-title">Not saved</p>
            <p className="alert-text">{message.text}</p>
          </div>
        </div>
      )}
      {message?.ok && (
        <div
          className={`alert result ${
            message.status === "eligible" ? "alert-ok" : message.status === "review" ? "alert-warn" : "alert-info"
          }`}
          role="status"
        >
          <Icon name={message.status === "eligible" ? "check" : message.status === "review" ? "warning" : "info"} />
          <div className="alert-body">
            <p className="alert-title">Saved.</p>
            <p className="kv alert-text">
              <CnicPlate masked={message.cnic} />
              <strong>{STATUS_TEXT[message.status]}</strong>
            </p>
          </div>
        </div>
      )}

      <form className="panel" onSubmit={register} noValidate>
        <div className="form-grid">
          <div className="wide">{textBox("name", "Name of the head of the family")}</div>
          {textBox("cnic", "CNIC", "Like 12345-1234567-1")}
          {textBox("phone", "Phone", "11 digits, starts with 03", true)}
          <div className="field">
            <label htmlFor="f-area">Area</label>
            <select
              id="f-area"
              className="select"
              value={form.area}
              onChange={(event) => change("area", event.target.value)}
            >
              <option value="">Choose an area</option>
              {AREAS.map((area) => (
                <option key={area}>{area}</option>
              ))}
            </select>
          </div>
          {textBox("members", "Family members", "1 to 20", true)}
          <div className="wide">
            {textBox("income", "Monthly income of the whole family", "In rupees, for the whole family together", true)}
          </div>
        </div>
        <div className="actions">
          <button type="submit" className="btn btn-primary">
            Register
          </button>
        </div>
      </form>
    </main>
  );
}
