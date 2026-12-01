"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "attracta-cart-v1";

function normaliseItem(item) {
  if (!item || typeof item !== "object") return null;
  const qty = Math.max(1, Math.min(9, Number(item.qty) || 1));
  if (!item.key || !item.id || !item.name || !item.price) return null;
  return { ...item, qty };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed.map(normaliseItem).filter(Boolean));
        }
      }
    } catch {
      setItems([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      return;
    }
  }, [items, ready]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    []
  );

  const notify = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const addItem = useCallback(
    (product, options = {}) => {
      if (!product) return;
      const size =
        options.size ||
        (product.sizes && product.sizes.length
          ? product.sizes[Math.floor(product.sizes.length / 2)]
          : "One size");
      const color =
        options.color ||
        (product.colors && product.colors[0] ? product.colors[0].name : "Signature");
      const qty = Math.max(1, Math.min(9, Number(options.qty) || 1));
      const key = `${product.id}-${size}-${color}`;

      setItems((previous) => {
        const existing = previous.find((item) => item.key === key);
        if (existing) {
          return previous.map((item) =>
            item.key === key
              ? { ...item, qty: Math.min(9, item.qty + qty) }
              : item
          );
        }
        return [
          ...previous,
          {
            key,
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images ? product.images[0] : "",
            size,
            color,
            qty
          }
        ];
      });

      setIsOpen(true);
      notify(`${product.name} added to your bag`);
    },
    [notify]
  );

  const removeItem = useCallback((key) => {
    setItems((previous) => previous.filter((item) => item.key !== key));
  }, []);

  const updateQty = useCallback((key, qty) => {
    const next = Math.max(1, Math.min(9, Number(qty) || 1));
    setItems((previous) =>
      previous.map((item) => (item.key === key ? { ...item, qty: next } : item))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) => total + Number(item.price) * Number(item.qty),
        0
      ),
    [items]
  );

  const count = useMemo(
    () => items.reduce((total, item) => total + Number(item.qty), 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      ready,
      toast,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      openCart,
      closeCart,
      notify
    }),
    [
      items,
      count,
      subtotal,
      isOpen,
      ready,
      toast,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      openCart,
      closeCart,
      notify
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__dot" aria-hidden="true" />
          {toast}
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
