import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>
        <Link href="/families">Register a family</Link>
      </p>
      <p>
        <Link href="/stock">Stock</Link>
      </p>
      <p>
        <Link href="/distribution">Give ration</Link>
      </p>
      <p>
        <Link href="/report">Monthly report</Link>
      </p>
    </main>
  );
}
