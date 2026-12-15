"use client";

import { useEffect, useState } from "react";
import { createRationDesk, maskCnic, type Family } from "@/lib/ration-desk";
import { Icon } from "../components/icons";
import { PageHead } from "../components/page-head";
import { CnicPlate } from "../components/plate";
import { loadData, saveData } from "../desk-storage";

type Decision = "approve" | "decline";
type Message = { ok: true; text: string } | { ok: false; text: string };

function waitingFamilies(): Family[] {
  return createRationDesk(loadData()).getReviewFamilies();
}

export default function ApprovalsPage() {
  const [families, setFamilies] = useState<Family[]>();
  const [message, setMessage] = useState<Message>();

  // Saved data is read after the page opens.
  useEffect(() => {
    setFamilies(waitingFamilies());
  }, []);

  function decide(family: Family, decision: Decision) {
    // A fresh desk from the saved data, in case another tab already decided this family.
    const desk = createRationDesk(loadData());
    const result = decision === "approve" ? desk.approveFamily(family.cnic) : desk.declineFamily(family.cnic);
    if (result.ok) {
      saveData(desk.getData());
      const verb = decision === "approve" ? "approved. It can now get ration" : "declined. It will not get ration";
      setMessage({ ok: true, text: `${family.name} ${verb}.` });
    } else {
      setMessage({ ok: false, text: result.error });
    }
    setFamilies(desk.getReviewFamilies());
  }

  return (
    <main className="page" id="main">
      <PageHead
        title="Supervisor Approval"
        lede="Families with income of more than Rs 8,000 and up to Rs 12,000 per person wait here. A decision cannot be undone."
      />

      {message && (
        <div className={message.ok ? "alert alert-ok result" : "alert alert-bad result"} role={message.ok ? "status" : "alert"}>
          <Icon name={message.ok ? "check" : "ban"} />
          <p className="alert-text">{message.text}</p>
        </div>
      )}

      {families ? (
        <section className="panel flush" aria-labelledby="waiting-title">
          <h2 id="waiting-title">Waiting for a decision ({families.length})</h2>
          {families.length === 0 ? (
            <div className="alert alert-ok" style={{ border: 0, borderRadius: 0 }}>
              <Icon name="check" />
              <p className="alert-text">No family is waiting for a decision.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Head of family</th>
                    <th scope="col">CNIC</th>
                    <th scope="col">Area</th>
                    <th scope="col" className="num">
                      Members
                    </th>
                    <th scope="col" className="num">
                      Monthly income
                    </th>
                    <th scope="col">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {families.map((family) => (
                    <tr key={family.cnic}>
                      <th scope="row">{family.name}</th>
                      <td>
                        <CnicPlate masked={maskCnic(family.cnic)} />
                      </td>
                      <td>{family.area}</td>
                      <td className="num">{family.members}</td>
                      <td className="num">Rs {family.income.toLocaleString("en-US")}</td>
                      <td>
                        <div className="actions">
                          <button type="button" className="btn btn-primary" onClick={() => decide(family, "approve")}>
                            Approve<span className="visually-hidden"> {family.name}</span>
                          </button>
                          <button type="button" className="btn btn-secondary" onClick={() => decide(family, "decline")}>
                            Decline<span className="visually-hidden"> {family.name}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <div className="panel" role="status" aria-label="Loading families">
          <div className="skeleton-rows">
            <span className="skeleton" />
            <span className="skeleton" />
          </div>
        </div>
      )}
    </main>
  );
}
