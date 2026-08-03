# React Fundamentals for Angular Developers

A hands-on course to get you fluent in React before you touch Next.js 14, Drizzle, Auth.js, or dnd-kit. Every concept is introduced by comparing it to the Angular equivalent you already know, followed by runnable examples and tasks.

**How to use this doc:** read a section, type out the example yourself (don't copy-paste — typing builds muscle memory), then do the task before reading the solution.

---

## 0. The Mental Model Shift

| Angular | React |
|---|---|
| Framework (batteries included) | Library (just the view layer) |
| Templates (HTML + directives: `*ngIf`, `*ngFor`) | JSX (JavaScript that looks like HTML) |
| Components = class + decorator + template file(s) | Components = plain JavaScript functions |
| Dependency Injection (services via constructor) | Just import functions/hooks directly, or Context for shared state |
| Change detection (zones, `ChangeDetectorRef`) | Re-render on state change — you *return* new UI, you don't mutate the DOM |
| RxJS Observables for async | Plain Promises + `useEffect`, or libraries like React Query |
| `@Input()` / `@Output()` | Props (regular function arguments) + callback props |
| Services (singletons via DI) | Custom hooks, Context, or plain modules |
| `ngOnInit`, `ngOnDestroy`, etc. | `useEffect` (one hook handles mount/update/unmount) |
| Two-way binding `[(ngModel)]` | One-way data flow: you wire `value` + `onChange` yourself |
| RxJS `pipe`, `map`, `filter` | Plain JS `.map()`, `.filter()` on arrays in render |

**The single biggest idea in React:**

> UI = a function of state. `render(state) => UI`. You never manually touch the DOM. You change state, React re-runs your component function, and it figures out the DOM diff for you.

There is no "change detection cycle" to reason about. There's no zone.js magic. If a piece of state changes, the component function that owns it re-runs, top to bottom, like any JS function call.

---

## 1. JSX — Templates, but it's just JavaScript

Angular templates are a separate HTML-like syntax the compiler parses with directives like `*ngIf` and `*ngFor`. JSX is different: it's *syntactic sugar over `React.createElement()` calls* — meaning inside `{}` you can put literally any JavaScript expression.

```jsx
// Angular template equivalent:
// <h1>Hello, {{ name }}</h1>
// <p *ngIf="isLoggedIn">Welcome back</p>

function Greeting({ name, isLoggedIn }) {
  return (
    <div>
      <h1>Hello, {name}</h1>
      {isLoggedIn && <p>Welcome back</p>}
    </div>
  );
}
```

Key JSX rules that trip up Angular devs:

- `{expression}` embeds any JS expression (not statements — no `if`, no `for` loops directly).
- `class` → `className`. `for` (on labels) → `htmlFor`.
- Every component must return **one root element** (or a `<>...</>` Fragment).
- Conditionals aren't a directive — they're plain JS: ternaries or `&&`.
- Loops aren't a directive either — you `.map()` over an array.
- Attributes in JS-land use camelCase: `onClick`, `onChange`, `tabIndex`.

```jsx
function List({ items }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.label}</li>
      ))}
    </ul>
  );
}
```

That `key` prop is not optional garbage — React uses it to track which array item is which across re-renders (like Angular's `trackBy` in `*ngFor`, but mandatory and it's just a prop).

### 🔨 Task 1
Write a component `PriceTag({ price, currency })` that renders `$42.00` style output, but shows `"Free"` in red if `price === 0`. No `if` statements — use JSX expressions only.

<details>
<summary>Solution</summary>

```jsx
function PriceTag({ price, currency }) {
  return (
    <span>
      {price === 0 ? (
        <span style={{ color: "red" }}>Free</span>
      ) : (
        `${currency}${price.toFixed(2)}`
      )}
    </span>
  );
}
```
</details>

---

## 2. Components & Props — like `@Input()`, but simpler

An Angular component is a class with a decorator, a template, and `@Input()` properties. A React component is **a function that takes one argument (`props`) and returns JSX.** That's the entire API.

```jsx
// Angular:
// @Component({ selector: 'app-user-card', ... })
// export class UserCardComponent {
//   @Input() name: string;
//   @Input() role: string;
// }

// React:
function UserCard({ name, role }) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>{role}</p>
    </div>
  );
}

// usage — no "selector" string, just call it like a function tag
<UserCard name="Sara" role="Admin" />
```

Props are **read-only**. A component must never mutate its own props — that's the React equivalent of an Angular `@Input()` being reassigned from inside the child, which Angular doesn't stop you from doing but React actively will yell at you (in dev mode) for.

### Children (like Angular's `<ng-content>`)

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// usage:
<Card>
  <h2>Title</h2>
  <p>Body text</p>
</Card>
```

`children` is just a special prop containing whatever was nested between the opening/closing tags — directly analogous to Angular's content projection via `<ng-content>`.

### 🔨 Task 2
Build a `Badge({ label, variant })` component where `variant` can be `"success" | "warning" | "danger"`, mapping to different background colors. Then build a `Panel({ title, children })` that renders a bordered box with a header and renders `children` below it. Compose them: a `Panel` titled "Status" containing three `Badge`s.

<details>
<summary>Solution</summary>

```jsx
const VARIANT_COLORS = {
  success: "#16a34a",
  warning: "#ca8a04",
  danger: "#dc2626",
};

function Badge({ label, variant }) {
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

function Panel({ title, children }) {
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
```
</details>

---

## 3. State — `useState` (this replaces most of what you'd do with class fields + change detection)

In Angular, a component field like `this.count = 0` combined with change detection means the template updates automatically when you reassign it (`this.count++`). React has **no automatic detection of variable reassignment.** Instead, you must call a special setter function React gives you, which tells React "re-render this component."

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0); // [currentValue, setterFunction]

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}
```

Critical rules:

1. **Never mutate state directly** (`count++` does nothing useful — React doesn't know you changed it). Always call the setter.
2. State updates can be **asynchronous/batched**. If your new value depends on the old one, pass a function: `setCount(prev => prev + 1)`.
3. State is **local to the component instance** — like an instance field, not a global. Two `<Counter />` on the same page have independent counts.
4. Objects/arrays in state must be replaced with **new** objects/arrays, never mutated in place (`.push()` won't trigger a re-render; spread into a new array instead).

```jsx
function TodoList() {
  const [todos, setTodos] = useState([]);

  function addTodo(text) {
    // ❌ todos.push({ text }) -- won't re-render
    // ✅ create a new array:
    setTodos([...todos, { id: Date.now(), text, done: false }]);
  }

  function toggleTodo(id) {
    setTodos(
      todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  return (
    <ul>
      {todos.map((t) => (
        <li
          key={t.id}
          onClick={() => toggleTodo(t.id)}
          style={{ textDecoration: t.done ? "line-through" : "none" }}
        >
          {t.text}
        </li>
      ))}
    </ul>
  );
}
```

### Hooks rule (important, unlike anything in Angular)

`useState`, `useEffect`, and all other hooks **must be called unconditionally, at the top level of the component, in the same order every render.** Never inside `if`, loops, or nested functions. This is because React tracks hook state by *call order*, not by name.

```jsx
// ❌ ILLEGAL
if (someCondition) {
  const [x, setX] = useState(0);
}

// ✅ Always call the hook, branch inside/after
const [x, setX] = useState(0);
if (someCondition) {
  // use x here
}
```

### 🔨 Task 3
Build a `LoginForm` with two pieces of state, `email` and `password` (both strings), and a `showPassword` boolean toggle. Render a submit button that's `disabled` unless both fields are non-empty. Don't wire up real submission yet — just `console.log` the values.

<details>
<summary>Solution</summary>

```jsx
function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const canSubmit = email.length > 0 && password.length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    console.log({ email, password });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <label>
        <input
          type="checkbox"
          checked={showPassword}
          onChange={(e) => setShowPassword(e.target.checked)}
        />
        Show password
      </label>
      <button type="submit" disabled={!canSubmit}>
        Log in
      </button>
    </form>
  );
}
```
</details>

---

## 4. Events — no `(click)` syntax, just props

Angular: `<button (click)="onClick()">`. React: events are just camelCased props that take a function.

```jsx
<button onClick={() => console.log("clicked")}>Click me</button>

// Passing the event object (like Angular's $event):
<input onChange={(e) => console.log(e.target.value)} />
```

Common mistake coming from Angular: **don't call the function, pass a reference.**

```jsx
// ❌ this runs handleClick immediately during render, not on click
<button onClick={handleClick()}>Click</button>

// ✅ pass the function itself
<button onClick={handleClick}>Click</button>

// ✅ or wrap in an arrow fn if you need to pass arguments
<button onClick={() => handleClick(item.id)}>Click</button>
```

---

## 5. Conditional Rendering & Lists — no directives, just JS

You already saw the basics above; here's the full toolbox.

```jsx
function Status({ user }) {
  // Guard clause style (like *ngIf="user")
  if (!user) return <p>Loading...</p>;

  return (
    <div>
      {/* && for "render or nothing" */}
      {user.isAdmin && <span>Admin</span>}

      {/* ternary for "render A or B" */}
      {user.isOnline ? <span>🟢 Online</span> : <span>⚪ Offline</span>}

      {/* switch-like: object lookup instead of *ngSwitch */}
      {{ pending: <Spinner />, done: <Checkmark />, error: <ErrorIcon /> }[
        user.status
      ]}
    </div>
  );
}
```

⚠️ Common footgun: `{count && <p>{count} items</p>}` — if `count` is `0`, React renders the literal `0` on screen (because `0` is falsy but still a renderable value, unlike `false`/`null`/`undefined`). Fix: `{count > 0 && ...}` or `{Boolean(count) && ...}`.

### 🔨 Task 4
Build `OrderStatus({ status })` where `status` is `"pending" | "shipped" | "delivered" | "cancelled"`, rendering a different colored pill for each, and `"Unknown status"` for anything else — using an object lookup, not `if/else`.

<details>
<summary>Solution</summary>

```jsx
const STATUS_MAP = {
  pending: { label: "Pending", color: "#eab308" },
  shipped: { label: "Shipped", color: "#3b82f6" },
  delivered: { label: "Delivered", color: "#22c55e" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
};

function OrderStatus({ status }) {
  const info = STATUS_MAP[status];
  if (!info) return <span>Unknown status</span>;
  return <span style={{ color: info.color }}>{info.label}</span>;
}
```
</details>

---

## 6. `useEffect` — replaces `ngOnInit`, `ngOnChanges`, `ngOnDestroy`, and RxJS subscriptions

Angular gives you separate lifecycle hooks. React gives you **one hook, `useEffect`, that covers "run this side effect after render," and you control *when* it re-runs via a dependency array.**

```jsx
import { useEffect, useState } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setUser(data);
      });

    // cleanup function — runs before the next effect, and on unmount
    // (this is your ngOnDestroy / RxJS unsubscribe equivalent)
    return () => {
      cancelled = true;
    };
  }, [userId]); // <- dependency array: re-run only when userId changes

  if (!user) return <p>Loading...</p>;
  return <h2>{user.name}</h2>;
}
```

The dependency array is the whole mental model:

| Dependency array | Behavior | Angular analogy |
|---|---|---|
| *omitted* | Runs after **every** render | (rarely what you want — like a change-detection hook running on every tick) |
| `[]` | Runs **once**, after first mount | `ngOnInit` |
| `[userId]` | Runs on mount, and again whenever `userId` changes | `ngOnChanges` filtered to one input |
| cleanup function returned | Runs before re-running the effect, and on unmount | `ngOnDestroy` / RxJS `.unsubscribe()` |

**The rule that matters most:** if you use a variable inside `useEffect`, put it in the dependency array (ESLint's `react-hooks/exhaustive-deps` rule will nag you — listen to it, don't disable it). Forgetting this causes "stale closure" bugs, the #1 React beginner bug.

### 🔨 Task 5
Build `DocumentTitleUpdater({ title })` that sets `document.title = title` whenever `title` changes, and resets it to `"My App"` when the component unmounts.

<details>
<summary>Solution</summary>

```jsx
function DocumentTitleUpdater({ title }) {
  useEffect(() => {
    document.title = title;
    return () => {
      document.title = "My App";
    };
  }, [title]);

  return null; // this component renders nothing, it's pure side-effect
}
```
</details>

---

## 7. Lifting State Up & Composition — React's answer to "shared services"

Angular devs' first instinct for shared state is "make a service, inject it." React's default answer for *closely related* components is simpler: **move the state to the nearest common parent, and pass it down via props** ("lifting state up"). Only reach for global state (Context, Zustand, Redux) when prop-passing gets painful.

```jsx
function Parent() {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <div>
      <Sidebar selectedId={selectedId} onSelect={setSelectedId} />
      <Detail selectedId={selectedId} />
    </div>
  );
}

function Sidebar({ selectedId, onSelect }) {
  const items = ["a", "b", "c"];
  return (
    <ul>
      {items.map((id) => (
        <li
          key={id}
          onClick={() => onSelect(id)}
          style={{ fontWeight: id === selectedId ? "bold" : "normal" }}
        >
          {id}
        </li>
      ))}
    </ul>
  );
}

function Detail({ selectedId }) {
  if (!selectedId) return <p>Select an item</p>;
  return <p>Showing details for {selectedId}</p>;
}
```

Notice: `Sidebar` doesn't own the state — it just reports events upward (`onSelect(id)`), and receives data downward (`selectedId`). This "data down, events up" pattern is the React equivalent of Angular's `@Input()`/`@Output()` pair, minus the decorators.

### 🔨 Task 6
Build a `Tabs` component: a `Parent` holds `activeTab` state. `TabBar` renders buttons for each tab and calls back up when clicked. `TabContent` renders different text depending on `activeTab`. Tabs: `"profile" | "settings" | "billing"`.

<details>
<summary>Solution</summary>

```jsx
function TabsDemo() {
  const [activeTab, setActiveTab] = useState("profile");
  return (
    <div>
      <TabBar active={activeTab} onChange={setActiveTab} />
      <TabContent tab={activeTab} />
    </div>
  );
}

function TabBar({ active, onChange }) {
  const tabs = ["profile", "settings", "billing"];
  return (
    <div>
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          style={{ fontWeight: tab === active ? "bold" : "normal" }}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

function TabContent({ tab }) {
  const content = {
    profile: "Your profile info here.",
    settings: "App settings here.",
    billing: "Billing details here.",
  };
  return <p>{content[tab]}</p>;
}
```
</details>

---

## 8. Context — React's version of a "provided" DI singleton

When prop-drilling gets too deep (passing a prop through 5 layers of components that don't care about it), Angular would use DI to inject a service anywhere. React's equivalent is **Context**: create it once, wrap a subtree in a `Provider`, and any descendant can read it with `useContext` — no prop drilling.

```jsx
import { createContext, useContext, useState } from "react";

// 1. Create the context (like defining an injectable service's shape)
const ThemeContext = createContext(null);

// 2. Provide it near the top of the tree (like a module 'providers' array)
function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <Toolbar />
    </ThemeContext.Provider>
  );
}

// 3. Consume it anywhere below, however deep (like constructor injection)
function Toolbar() {
  return <ThemeButton />; // doesn't need to know about theme at all
}

function ThemeButton() {
  const { theme, setTheme } = useContext(ThemeContext);
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      Current theme: {theme}
    </button>
  );
}
```

Important distinction from Angular DI: Context is **not automatically a singleton across your whole app** — its value is scoped to whatever `Provider` wraps it, and you can nest multiple providers with different values for different subtrees. There's also no "injection token hierarchy" resolution — it's a straightforward tree lookup: "find the nearest `Provider` above me in the JSX tree."

You'll use this pattern directly later for Auth.js session data, and for a "current board" or "current user" context in your Next.js app.

### 🔨 Task 7
Create a `LocaleContext` (string, e.g. `"en" | "fr"`) with a provider at the `App` level, and a `useLocale()` custom hook that wraps `useContext` so consumers don't need to import `LocaleContext` directly. Build a `Greeting` component that reads the locale and shows `"Hello"` or `"Bonjour"`.

<details>
<summary>Solution</summary>

```jsx
const LocaleContext = createContext("en");

function useLocale() {
  return useContext(LocaleContext);
}

function App() {
  const [locale, setLocale] = useState("en");
  return (
    <LocaleContext.Provider value={locale}>
      <button onClick={() => setLocale(locale === "en" ? "fr" : "en")}>
        Switch language
      </button>
      <Greeting />
    </LocaleContext.Provider>
  );
}

function Greeting() {
  const locale = useLocale();
  return <h1>{locale === "fr" ? "Bonjour" : "Hello"}</h1>;
}
```
</details>

---

## 9. Custom Hooks — your equivalent of reusable Angular services / pipes

A custom hook is just a plain function whose name starts with `use` and that calls other hooks inside it. This is how you extract reusable *stateful logic* (not just reusable UI, which is what components are for).

```jsx
// A hook to manage a boolean toggle — reusable anywhere
function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = () => setValue((v) => !v);
  return [value, toggle];
}

function Sidebar() {
  const [isOpen, toggleOpen] = useToggle(false);
  return (
    <div>
      <button onClick={toggleOpen}>{isOpen ? "Close" : "Open"}</button>
      {isOpen && <nav>...menu...</nav>}
    </div>
  );
}
```

A more realistic one — replacing a "data service" pattern:

```jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}

// Usage — clean, like injecting a service and calling a method
function UserList() {
  const { data: users, loading, error } = useFetch("/api/users");

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;
  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>{u.name}</li>
      ))}
    </ul>
  );
}
```

### 🔨 Task 8
Write `useLocalStorage(key, initialValue)`: behaves like `useState` but persists the value to `localStorage`, and reads the initial value from `localStorage` if present.

<details>
<summary>Solution</summary>

```jsx
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// usage:
function App() {
  const [name, setName] = useLocalStorage("username", "");
  return <input value={name} onChange={(e) => setName(e.target.value)} />;
}
```
</details>

---

## 10. `useRef` — direct DOM access (like Angular's `@ViewChild`)

Sometimes you need to reach into the actual DOM node — focusing an input, measuring size, integrating a non-React library. That's `useRef`. It's also a "box" that holds a mutable value **without triggering a re-render when changed** — useful for timers, previous values, etc.

```jsx
import { useRef, useEffect } from "react";

function AutoFocusInput() {
  const inputRef = useRef(null); // like @ViewChild('input') in Angular

  useEffect(() => {
    inputRef.current.focus(); // .current is the actual DOM node
  }, []);

  return <input ref={inputRef} />;
}
```

```jsx
// useRef as a mutable box that survives re-renders without causing them
function StopwatchLogger() {
  const renderCount = useRef(0);
  renderCount.current += 1; // does NOT trigger a re-render

  return <p>This component has rendered {renderCount.current} times</p>;
}
```

### 🔨 Task 9
Build a `Stopwatch` component with `start`/`stop` buttons using `setInterval`. Store the interval ID in a `useRef` (not `useState`, since it's not something you render) and elapsed seconds in `useState` (since it *is* rendered). Clean up the interval on unmount.

<details>
<summary>Solution</summary>

```jsx
function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  return (
    <div>
      <p>{seconds}s</p>
      <button onClick={() => setRunning(true)}>Start</button>
      <button onClick={() => setRunning(false)}>Stop</button>
      <button
        onClick={() => {
          setRunning(false);
          setSeconds(0);
        }}
      >
        Reset
      </button>
    </div>
  );
}
```
</details>

---

## 11. `useMemo` & `useCallback` — performance escape hatches (not defaults)

Angular's change detection can re-check bindings often, so you're used to thinking about `OnPush` and pure pipes for performance. In React, **every state update re-runs the whole component function** by default, including recalculating any values and recreating any inline functions inside it. Usually this is fine (fast). Sometimes (expensive calculations, or passing callbacks to heavily-memoized children) you want to skip recomputation — that's what these two hooks do.

```jsx
import { useMemo, useCallback, useState } from "react";

function ProductList({ products, searchTerm }) {
  // useMemo: only recompute the filtered list when products or searchTerm change
  const filtered = useMemo(
    () => products.filter((p) => p.name.includes(searchTerm)),
    [products, searchTerm]
  );

  // useCallback: keep the same function reference across renders
  // unless its dependencies change (useful when passing to React.memo children)
  const handleSelect = useCallback((id) => {
    console.log("selected", id);
  }, []);

  return (
    <ul>
      {filtered.map((p) => (
        <ProductRow key={p.id} product={p} onSelect={handleSelect} />
      ))}
    </ul>
  );
}
```

**Rule of thumb:** don't reach for these by default — they add complexity and only pay off for genuinely expensive computations or when working with `React.memo`-wrapped children. Premature `useMemo` everywhere is a very common "ex-Angular dev overengineers React" mistake. Write plain code first; optimize when you actually see a performance problem.

---

## 12. Putting it together: a small Todo app (mirrors what you'll build on the Kanban board later)

```jsx
import { useState } from "react";

function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn React", done: true },
    { id: 2, text: "Learn Next.js", done: false },
  ]);
  const [draft, setDraft] = useState("");

  function addTodo(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setTodos([...todos, { id: Date.now(), text: draft, done: false }]);
    setDraft("");
  }

  function toggleTodo(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTodo(id) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div>
      <form onSubmit={addTodo}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="New todo..."
        />
        <button type="submit">Add</button>
      </form>

      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => toggleTodo(todo.id)}
            />
            <span
              style={{ textDecoration: todo.done ? "line-through" : "none" }}
            >
              {todo.text}
            </span>
            <button onClick={() => removeTodo(todo.id)}>✕</button>
          </li>
        ))}
      </ul>

      <p>{remaining} items left</p>
    </div>
  );
}
```

Notice this app already contains every fundamental you've learned: state, controlled inputs, list rendering with keys, event handlers, conditional styling, and derived values computed during render (`remaining` — no separate "computed" decorator needed, just a plain variable calculated each render, similar in spirit to an Angular getter but re-evaluated for free on every render).

### 🔨 Task 10 (capstone)
Extend `TodoApp` above:
1. Add a filter: `"all" | "active" | "completed"` (three buttons, active one bolded).
2. Add an `"Clear completed"` button that removes all done todos.
3. Extract the filtering logic into a custom hook `useFilteredTodos(todos, filter)`.

<details>
<summary>Solution</summary>

```jsx
function useFilteredTodos(todos, filter) {
  return useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.done);
    if (filter === "completed") return todos.filter((t) => t.done);
    return todos;
  }, [todos, filter]);
}

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all");

  const visibleTodos = useFilteredTodos(todos, filter);

  function addTodo(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setTodos([...todos, { id: Date.now(), text: draft, done: false }]);
    setDraft("");
  }

  function toggleTodo(id) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function clearCompleted() {
    setTodos(todos.filter((t) => !t.done));
  }

  return (
    <div>
      <form onSubmit={addTodo}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <div>
        {["all", "active", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{ fontWeight: filter === f ? "bold" : "normal" }}
          >
            {f}
          </button>
        ))}
      </div>

      <ul>
        {visibleTodos.map((todo) => (
          <li key={todo.id}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={() => toggleTodo(todo.id)}
            />
            {todo.text}
          </li>
        ))}
      </ul>

      <button onClick={clearCompleted}>Clear completed</button>
    </div>
  );
}
```
</details>

---

## 13. Cheat Sheet — Angular → React Terminology

| Angular | React |
|---|---|
| `@Component` class | Function component |
| Template file (`.html`) | JSX returned inline |
| `@Input()` | Prop |
| `@Output()` + `EventEmitter` | Prop that is a callback function |
| `ngOnInit` | `useEffect(() => {...}, [])` |
| `ngOnChanges` | `useEffect(() => {...}, [dep])` |
| `ngOnDestroy` | Cleanup function returned from `useEffect` |
| Service + DI | Custom hook, and/or Context |
| `*ngIf` | `condition && <X/>` or ternary |
| `*ngFor` + `trackBy` | `.map()` + `key` prop |
| `[(ngModel)]` | `value={x} onChange={e => setX(e.target.value)}` |
| Pipes (`| date`) | Plain JS functions called inline in JSX |
| RxJS Observable subscription | `useEffect` + `fetch`/`useState`, or a library like React Query |
| Zone.js change detection | Component function re-execution on state change |
| `ChangeDetectorRef.markForCheck()` | (not needed — calling a state setter *is* the trigger) |
| Angular Modules (`NgModule`) | Just JS/ES modules — plain `import`/`export` |
| `@ViewChild` | `useRef` |
| Angular Router | Next.js App Router (file-based, you'll learn this next) |

---

## 14. Where This Is Going Next (bridge to your stack)

Once these are second nature, the jump to Next.js 14 App Router will mostly be layering on:
- **Server Components** (components that run only on the server, no `useState`/`useEffect` allowed — data fetching directly in the component body) vs. **Client Components** (`"use client"` — everything you just learned).
- **File-based routing** replacing Angular Router config.
- **Server Actions** as a replacement for a lot of manual `fetch` + API route boilerplate.
- **Drizzle** for typed DB queries (feels like a lightweight, code-first alternative to something like TypeORM/Prisma).
- **Auth.js** session data delivered via a Context-like pattern (`useSession` / server-side `auth()`).
- **@dnd-kit** for the Kanban board — built entirely on top of the state + event patterns from Section 3, 6, and 7 above (drag events just become more state updates).

**Suggested order of practice:** do all 10 tasks above without looking at solutions first, then tell me when you're ready and I'll walk you through Next.js App Router fundamentals (Server vs Client Components, routing, layouts, data fetching) using this same comparison-driven approach.
