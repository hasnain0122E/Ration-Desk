"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createRationDesk, ITEMS, maskCnic, type Item } from "@/lib/ration-desk";
import { loadData, saveData } from "../desk-storage";

const ITEM_TEXT: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};

type Given = {
  slip: string;
  name: string;
  cnic: string; // already masked
  date: string;
  package: Record<Item, number>;
};

/** Today on this device's calendar, like 2026-12-14. */
function today(): string {
  const now = new Date();
  const twoDigits = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}

export default function DistributionPage() {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [given, setGiven] = useState<Given>();
  const [error, setError] = useState<string>();

  // The page is prepared in advance, so today's date is read after it opens.
  useEffect(() => {
    setDate(today());
  }, []);

  function give(event: FormEvent) {
    event.preventDefault();
    const desk = createRationDesk(loadData());
    const date = today(); // read again, in case the page stayed open past midnight
    setDate(date);
    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setGiven(undefined);
      setError(result.error);
      return;
    }
    saveData(desk.getData());
    const { name, cnic: savedCnic } = desk.getFamily(cnic)!;
    const { slip, package: pack } = result;
    setGiven({ slip, name, cnic: maskCnic(savedCnic), date, package: pack });
    setError(undefined);
    setCnic("");
  }

  return (
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Give ration</h1>
      <p>Date: {date}</p>
      <form onSubmit={give}>
        <p>
          <label>
            CNIC (like 12345-1234567-1)
            <br />
            <input value={cnic} onChange={(event) => setCnic(event.target.value)} autoComplete="off" />
          </label>
        </p>
        <button type="submit">Give ration</button>
      </form>
      {error && (
        <p role="alert">
          <strong>{error}</strong>
        </p>
      )}
      {given && (
        <section role="status">
          <h2>Ration given: {given.slip}</h2>
          <p>
            {given.name}, CNIC {given.cnic}, {given.date}
          </p>
          <ul>
            {ITEMS.map((item) => (
              <li key={item}>
                {ITEM_TEXT[item].name}: {given.package[item]} {ITEM_TEXT[item].unit}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
