import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
const VARIANTS: (keyof typeof VARIANT_COLORS)[] = [
  "success",
  "warning",
  "danger",
];

function App() {
  const [variantIndex, setVariantIndex] = useState(0);
  const currentVariant = VARIANTS[variantIndex];

  function cycleVariant() {
    setVariantIndex((prev) => (prev + 1) % VARIANTS.length);
  }

  return (
    <>
      <StatusPanel />
      <Counter />
      <Counter2 onClick={cycleVariant} />
      <Badge label="Dynamic" variant={currentVariant} />
    </>
  );
}

function Greeting({ name, isLoggedIn }: { name: string; isLoggedIn: boolean }) {
  return (
    <div>
      <h1>Hello, {name}</h1>
      {isLoggedIn && <p>Welcome back</p>}
    </div>
  );
}
function List({ items }: { items: { id: number; label: string }[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.label}</li>
      ))}
    </ul>
  );
}
function PriceTag({ price, currency }: { price: number; currency: string }) {
  return (
    <div>
      <span className="price">{price.toFixed(2)}</span>
      <span className="currency">{currency}</span>
      {price === 0 ? <span style={{ color: 'green' }}>Free</span> : <span style={{ color: 'red' }}>Paid</span>  }
    </div>
  );
}

const VARIANT_COLORS = {
  success: "#16a34a",
  warning: "#ca8a04",
  danger: "#dc2626",
};

function Badge({ label, variant }: { label: string; variant: keyof typeof VARIANT_COLORS }) {
  return (
    <span
      style={{
        background: VARIANT_COLORS[variant],
        color: "white",
        padding: "2px 8px",
        borderRadius: 4,
        marginRight: 4,
      }}
    >
      {label}
    </span>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
      <h4>{title}</h4>
      {children}
    </div>
  );
}

function StatusPanel() {
  return (
    <Panel title="Status">
      <Badge label="Live" variant="success" />
      <Badge label="Beta" variant="warning" />
      <Badge label="Deprecated" variant="danger" />
    </Panel>
  );
}
  function Counter() {
    const [count, setCount] = useState(0); // [currentValue, setterFunction]
    
    return (
      <div>
        <p>Count: {count}</p>
        <button onClick={() => setCount(count + 1)}>+1</button>
      </div>
    );
  }

 function Counter2({ onClick }: { onClick: () => void }) {
   const [count, setCount] = useState(0);

   function handleClick() {
     setCount((c) => c + 2);
     onClick(); // notify the parent too
   }

   return (
     <div>
       <p>Count: {count}</p>
       <button onClick={handleClick}>+2</button>
     </div>
   );
 }
export default App
