"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AREAS,
  createRationDesk,
  ITEMS,
  maskCnic,
  reportToCsv,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import { loadData } from "../desk-storage";

const ITEM_TEXT: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};

/** This month on this device's calendar, like 2026-12. */
function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function download(desk: RationDesk, month: string) {
  // The byte order mark tells spreadsheets the file is UTF-8.
  const file = new Blob(["﻿", reportToCsv(desk, month)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `ration-report-${month}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function Report({ desk, month }: { desk: RationDesk; month: string }) {
  const report = desk.getMonthlyReport(month);
  return (
    <>
      <p>
        <strong>Families served: {report.familiesServed}</strong>
      </p>

      <h2>By area</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Area</th>
            <th scope="col">Families served</th>
          </tr>
        </thead>
        <tbody>
          {AREAS.map((area) => (
            <tr key={area}>
              <th scope="row">{area}</th>
              <td>{report.byArea[area]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Items used</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Used</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <th scope="row">{ITEM_TEXT[item].name}</th>
              <td>
                {report.stockUsed[item]} {ITEM_TEXT[item].unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Eligible families not served</h2>
      {report.notServed.length === 0 ? (
        <p>No eligible family was missed.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">CNIC</th>
              <th scope="col">Area</th>
            </tr>
          </thead>
          <tbody>
            {report.notServed.map((cnic) => {
              const { name, area } = desk.getFamily(cnic)!;
              return (
                <tr key={cnic}>
                  <td>{name}</td>
                  <td>{maskCnic(cnic)}</td>
                  <td>{area}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <p>
        <button type="button" onClick={() => download(desk, month)}>
          Download CSV
        </button>
      </p>
    </>
  );
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk>();
  const [month, setMonth] = useState("");

  // Saved data and today's date are read after the page opens.
  useEffect(() => {
    setDesk(createRationDesk(loadData()));
    setMonth(thisMonth());
  }, []);

  return (
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Monthly report</h1>
      {desk ? (
        <>
          <p>
            <label>
              Month
              <br />
              <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
            </label>
          </p>
          {month ? <Report desk={desk} month={month} /> : <p>Choose a month.</p>}
        </>
      ) : (
        <p>Loading report...</p>
      )}
    </main>
  );
}
