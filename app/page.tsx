"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createRationDesk, type Item } from "@/lib/ration-desk";
import { Icon, type IconName } from "./components/icons";
import { PageHead } from "./components/page-head";
import { loadData } from "./desk-storage";

const TASKS: { href: string; title: string; text: string; icon: IconName }[] = [
  { href: "/distribution", title: "Give ration", text: "Enter a CNIC and hand out this month's package.", icon: "give" },
  { href: "/families", title: "Register a family", text: "Add a new family and see if it is eligible.", icon: "register" },
  { href: "/stock", title: "Stock", text: "See what is left and add stock that arrived.", icon: "stock" },
  { href: "/approvals", title: "Supervisor Approval", text: "Approve or decline families waiting for review.", icon: "approval" },
  { href: "/report", title: "Monthly report", text: "Families served, items used and families missed.", icon: "report" },
];

const ITEM_NAMES: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

/** This month on this device's calendar, like 2026-12. */
function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function summaryOf(month: string) {
  const desk = createRationDesk(loadData());
  const { families } = desk.getData() as { families?: unknown[] };
  return {
    families: families?.length ?? 0,
    given: desk.getMonthlyReport(month).familiesServed,
    low: desk.getLowStockItems(),
  };
}

export default function Home() {
  const [summary, setSummary] = useState<ReturnType<typeof summaryOf>>();
  const [month, setMonth] = useState("");

  // Saved data and today's date are read after the page opens.
  useEffect(() => {
    const current = thisMonth();
    setMonth(current);
    setSummary(summaryOf(current));
  }, []);

  return (
    <main className="page" id="main">
      <PageHead title="Ration Desk" lede="What would you like to do?" />

      <ul className="tasks">
        {TASKS.map(({ href, title, text, icon }, index) => (
          <li key={href}>
            <Link href={href} className={index === 0 ? "task first" : "task"}>
              <Icon name={icon} size={28} />
              <span>
                <strong>{title}</strong>
                <span className="desc">{text}</span>
              </span>
              <Icon name="arrow" size={22} />
            </Link>
          </li>
        ))}
      </ul>

      <section className="panel" aria-labelledby="month-title">
        <h2 id="month-title">This month{month && ` (${month})`}</h2>
        {summary ? (
          <dl className="summary">
            <div>
              <dt>Families registered</dt>
              <dd>{summary.families}</dd>
            </div>
            <div>
              <dt>Families given ration</dt>
              <dd>{summary.given}</dd>
            </div>
            <div>
              <dt>Items running low</dt>
              <dd className={summary.low.length > 0 ? "small" : undefined}>
                {summary.low.length === 0
                  ? "None"
                  : summary.low.map((item) => ITEM_NAMES[item]).join(", ")}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="skeleton-rows" aria-label="Loading">
            <span className="skeleton" />
          </div>
        )}
      </section>
    </main>
  );
}
