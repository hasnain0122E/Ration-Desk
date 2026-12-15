"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createRationDesk, ITEMS, packageFor, type Item, type RationDesk } from "@/lib/ration-desk";
import { Icon } from "../components/icons";
import { PageHead } from "../components/page-head";
import { loadData, saveData } from "../desk-storage";

const ITEM_TEXT: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};

const EMPTY_FORM = { item: "", quantity: "" };
const GAUGE_SEGMENTS = 10;
const LARGE_PACKAGE = packageFor(5);

type Message = { ok: boolean; text: string };

// An empty box is "not a number", never 0.
function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

/** What the table shows. */
function stockView(desk: RationDesk) {
  return { stock: desk.getStock(), low: desk.getLowStockItems() };
}

/** A bar of segments, one for each large package the item still covers. */
function Gauge({ item, amount, low }: { item: Item; amount: number; low: boolean }) {
  const packages = Math.floor(amount / LARGE_PACKAGE[item]);
  const filled = Math.min(packages, GAUGE_SEGMENTS);
  const label = `Enough for ${packages} large ${packages === 1 ? "package" : "packages"}`;
  return (
    <span className="kv" style={{ flexWrap: "nowrap" }}>
      <span className={low ? "gauge low" : "gauge"} role="img" aria-label={label}>
        {Array.from({ length: GAUGE_SEGMENTS }, (_, n) => (
          <i key={n} className={n < filled ? "on" : undefined} />
        ))}
      </span>
      <span className="gauge-note">
        {packages} large
      </span>
    </span>
  );
}

export default function StockPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState<Message>();
  const [view, setView] = useState<ReturnType<typeof stockView>>();

  // Saved data exists only in the browser, so it is read after the page opens.
  useEffect(() => {
    setView(stockView(createRationDesk(loadData())));
  }, []);

  function change(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const desk = createRationDesk(loadData());
    const quantity = toNumber(form.quantity);
    const result = desk.addStock(form.item, quantity);

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }
    saveData(desk.getData());
    setView(stockView(desk));
    const { name, unit } = ITEM_TEXT[form.item as Item];
    setMessage({ ok: true, text: `Added ${quantity} ${unit} of ${name.toLowerCase()}.` });
    setForm((current) => ({ ...current, quantity: "" }));
  }

  return (
    <main className="page" id="main">
      <PageHead
        title="Stock"
        lede="What is left of each item. The bar shows how many large packages it covers."
      />

      <div className="split">
        <section className="panel flush" aria-label="Stock levels">
          {view ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col" className="num">
                      Quantity
                    </th>
                    <th scope="col">Covers</th>
                    <th scope="col" className="col-warning">
                      Warning
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((item) => {
                    const low = view.low.includes(item);
                    return (
                      <tr key={item}>
                        <th scope="row">
                          {ITEM_TEXT[item].name}
                          {low && (
                            <span className="badge badge-bad warn-inline">
                              <Icon name="warning" size={16} />
                              Running low
                            </span>
                          )}
                        </th>
                        <td className="num">
                          {view.stock[item]} <span className="unit">{ITEM_TEXT[item].unit}</span>
                        </td>
                        <td>
                          <Gauge item={item} amount={view.stock[item]} low={low} />
                        </td>
                        <td className="col-warning">
                          {low && (
                            <span className="badge badge-bad">
                              <Icon name="warning" size={16} />
                              Running low
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="skeleton-rows" role="status" aria-label="Loading stock">
              {ITEMS.map((item) => (
                <span key={item} className="skeleton" />
              ))}
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="add-title">
          <h2 id="add-title">Add stock</h2>
          <form onSubmit={add} noValidate>
            <div className="form-grid" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
              <div className="field">
                <label htmlFor="s-item">Item</label>
                <select
                  id="s-item"
                  className="select"
                  value={form.item}
                  onChange={(event) => change("item", event.target.value)}
                >
                  <option value="">Choose an item</option>
                  {ITEMS.map((item) => (
                    <option key={item} value={item}>
                      {ITEM_TEXT[item].name} ({ITEM_TEXT[item].unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="s-quantity">Quantity</label>
                <span className="hint" id="s-hint">
                  A whole number above 0
                </span>
                <input
                  id="s-quantity"
                  className="input"
                  value={form.quantity}
                  onChange={(event) => change("quantity", event.target.value)}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-describedby="s-hint"
                />
              </div>
            </div>
            <div className="actions">
              <button type="submit" className="btn btn-primary">
                Add stock
              </button>
            </div>
          </form>
          {message && (
            <div
              className={`alert result ${message.ok ? "alert-ok" : "alert-bad"}`}
              role={message.ok ? "status" : "alert"}
              style={{ marginTop: "var(--s4)" }}
            >
              <Icon name={message.ok ? "check" : "ban"} />
              <p className="alert-text">{message.text}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
