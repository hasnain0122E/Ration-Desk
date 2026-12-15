"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRationDesk, ITEMS, maskCnic, type Item } from "@/lib/ration-desk";
import { Icon } from "../components/icons";
import { PageHead } from "../components/page-head";
import { CnicPlate, SlipPlate } from "../components/plate";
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
  const box = useRef<HTMLInputElement>(null);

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
    box.current?.focus(); // ready for the next family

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
    <main className="page" id="main">
      <PageHead title="Give ration" lede="Type the CNIC of the family at the desk. A family gets ration once a month.">
        <p className="kv">
          <span className="unit">Today</span>
          <strong>{date}</strong>
        </p>
      </PageHead>

      <form className="panel" onSubmit={give} noValidate>
        <div className="field">
          <label htmlFor="cnic">CNIC of the family</label>
          <span className="hint" id="cnic-hint">
            Like 12345-1234567-1
          </span>
          <input
            id="cnic"
            ref={box}
            className="input big"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            autoComplete="off"
            autoFocus
            aria-describedby="cnic-hint"
            aria-invalid={error ? true : undefined}
          />
        </div>
        <div className="actions">
          <button type="submit" className="btn btn-primary big">
            Give ration
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-bad result" role="alert">
          <Icon name="ban" />
          <div className="alert-body">
            <p className="alert-title">Ration not given</p>
            <p className="alert-text">{error}</p>
          </div>
        </div>
      )}

      {given && (
        <section className="panel flush result" role="status" aria-label="Ration given">
          <div className="alert alert-ok" style={{ border: 0, borderRadius: 0 }}>
            <Icon name="check" size={28} />
            <div className="alert-body">
              <p className="alert-title">Ration given</p>
              <p className="kv alert-text">
                <SlipPlate slip={given.slip} large />
                <span>
                  <strong>{given.name}</strong>
                </span>
                <CnicPlate masked={given.cnic} />
                <span className="unit">{given.date}</span>
              </p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Hand over</th>
                  <th scope="col" className="num">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <th scope="row">{ITEM_TEXT[item].name}</th>
                    <td className="num">
                      {given.package[item]} <span className="unit">{ITEM_TEXT[item].unit}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
