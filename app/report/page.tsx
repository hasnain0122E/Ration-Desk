"use client";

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
import { Icon } from "../components/icons";
import { PageHead } from "../components/page-head";
import { CnicPlate } from "../components/plate";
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
  const busiest = Math.max(1, ...AREAS.map((area) => report.byArea[area]));
  return (
    <>
      <p className="kv" aria-live="polite">
        <span className="unit">Families served in {month}</span>
        <strong style={{ fontSize: "var(--t-2xl)" }}>{report.familiesServed}</strong>
      </p>

      <div className="pair">
        <section className="panel flush" aria-labelledby="area-title">
          <h2 id="area-title">By area</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col" className="num">
                    Families served
                  </th>
                  <th scope="col" className="bar-cell">
                    <span className="visually-hidden">Share</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <th scope="row">{area}</th>
                    <td className="num">{report.byArea[area]}</td>
                    <td className="bar-cell" aria-hidden="true">
                      <span className="bar-track">
                        <span className="bar" style={{ width: `${(report.byArea[area] / busiest) * 100}%` }} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel flush" aria-labelledby="items-title">
          <h2 id="items-title">Items used</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col" className="num">
                    Used
                  </th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <th scope="row">{ITEM_TEXT[item].name}</th>
                    <td className="num">
                      {report.stockUsed[item]} <span className="unit">{ITEM_TEXT[item].unit}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel flush" aria-labelledby="missed-title">
        <h2 id="missed-title">Eligible families not served</h2>
        {report.notServed.length === 0 ? (
          <div className="alert alert-ok" style={{ border: 0, borderRadius: 0 }}>
            <Icon name="check" />
            <p className="alert-text">No eligible family was missed.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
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
                      <th scope="row">{name}</th>
                      <td>
                        <CnicPlate masked={maskCnic(cnic)} />
                      </td>
                      <td>{area}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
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
    <main className="page" id="main">
      <PageHead title="Monthly report" lede="Who got ration, what was used and who was missed, for one month.">
        {desk && month && (
          <button type="button" className="btn btn-secondary" onClick={() => download(desk, month)}>
            <Icon name="download" size={20} />
            Download CSV
          </button>
        )}
      </PageHead>

      {desk ? (
        <>
          <div className="field" style={{ maxWidth: 240 }}>
            <label htmlFor="month">Month</label>
            <input
              id="month"
              className="input"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            />
          </div>
          {month ? (
            <Report desk={desk} month={month} />
          ) : (
            <div className="alert alert-info" role="status">
              <Icon name="info" />
              <p className="alert-text">Choose a month.</p>
            </div>
          )}
        </>
      ) : (
        <div className="panel" role="status" aria-label="Loading report">
          <div className="skeleton-rows">
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton" />
          </div>
        </div>
      )}
    </main>
  );
}
