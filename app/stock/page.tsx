"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createRationDesk, ITEMS, type Item, type RationDesk } from "@/lib/ration-desk";
import { loadData, saveData } from "../desk-storage";

const ITEM_TEXT: Record<Item, { name: string; unit: string }> = {
  flour: { name: "Flour", unit: "kg" },
  rice: { name: "Rice", unit: "kg" },
  sugar: { name: "Sugar", unit: "kg" },
  oil: { name: "Oil", unit: "litres" },
  daal: { name: "Daal", unit: "kg" },
};

const EMPTY_FORM = { item: "", quantity: "" };

type Message = { ok: boolean; text: string };

// An empty box is "not a number", never 0.
function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

/** What the table shows. */
function stockView(desk: RationDesk) {
  return { stock: desk.getStock(), low: desk.getLowStockItems() };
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
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Stock</h1>
      {view ? (
        <table>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Quantity</th>
              <th scope="col">Warning</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item}>
                <th scope="row">{ITEM_TEXT[item].name}</th>
                <td>
                  {view.stock[item]} {ITEM_TEXT[item].unit}
                </td>
                <td>{view.low.includes(item) && <strong>Running low</strong>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Loading stock...</p>
      )}
      <h2>Add stock</h2>
      <form onSubmit={add}>
        <p>
          <label>
            Item
            <br />
            <select value={form.item} onChange={(event) => change("item", event.target.value)}>
              <option value="">Choose an item</option>
              {ITEMS.map((item) => (
                <option key={item} value={item}>
                  {ITEM_TEXT[item].name} ({ITEM_TEXT[item].unit})
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Quantity (a whole number above 0)
            <br />
            <input
              value={form.quantity}
              onChange={(event) => change("quantity", event.target.value)}
              inputMode="numeric"
              autoComplete="off"
            />
          </label>
        </p>
        <button type="submit">Add stock</button>
      </form>
      {message && (
        <p role={message.ok ? "status" : "alert"}>
          <strong>{message.text}</strong>
        </p>
      )}
    </main>
  );
}
