"use client";

import { useEffect, useState } from "react";

type Shoe = {
  id: number;
  name: string;
  category: "Running" | "Sneakers" | "Casual";
  price: number;
  tag: string;
  image: string;
  description?: string;
  color?: string;
  material?: string;
};

type CartItem = Shoe & {
  quantity: number;
  size: number;
 };
type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  size?: string | number;
};

type OrderRecord = {
  orderId: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    payment: string;
  };
  items: OrderItem[];
  total: number;
};
const SHOES: Shoe[] = [
  {
    id: 1,
    name: "AeroStride Pro",
    category: "Running",
    price: 4499,
    tag: "Bestseller",
    image: "/shoes/aero-stride.jpg",
    description: "Lightweight mesh upper with coushioned sole for daily running.",
    color: "Black / white",
    material: "Breathable Mesh & EVA Sole",
  },
  {
    id: 2,
    name: "StreetCourt Low",
    category: "Sneakers",
    price: 3299,
    tag: "New",
    image: "/shoes/street-court.jpg",
  },
  {
    id: 3,
    name: "CloudWalk Knit",
    category: "Casual",
    price: 2499,
    tag: "Comfort",
    image: "/shoes/cloud-walk.jpg",
  },
  {
    id: 4,
    name: "TurboPace Carbon",
    category: "Running",
    price: 6999,
    tag: "Limited",
    image: "/shoes/turbo-pace.jpg",
  },
];
export default function HomePage() {
  const [shoeBrand, setShoeBrand] = useState("");
const [shoeSizes, setShoeSizes] = useState("UK 7, UK 8, UK 9, UK 10");
const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");
const SIZES = [7, 8, 9, 10];
  const [selectedSizes, setSelectedSizes] = useState<Record<number, number>>({});
const [showCheckoutForm, setShowCheckoutForm] = useState(false);
const [selectedProduct, setSelectedProduct] = useState<Shoe | null>(null);
const [uploading, setUploading] = useState(false);
const [photoUrl, setPhotoUrl] = useState("");
const [shoeName, setShoeName] = useState("");
const [shoePrice, setShoePrice] = useState("");
const [shoeCategory, setShoeCategory] = useState<"Casual" | "Running" |"Sneakers">("Running");

const [uploadedShoes, setUploadedShoes] = useState<Shoe[]>([]);
const [orders, setOrders] = useState<OrderRecord[]>([]);
const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
const [editingShoeId, setEditingShoeId] = useState<number | null>(null)
const [searchQuery, setSearchQuery] = useState("");
const [sortBy, setSortBy] = useState("newest");
useEffect(() => {
  try {
    const saved = localStorage.getItem("shoehub_uploaded_shoes");
    if (saved) {
      setUploadedShoes(JSON.parse(saved));
    }
  } catch {}
}, []);

useEffect(() => {
  try {
    localStorage.setItem("shoehub_uploaded_shoes", JSON.stringify(uploadedShoes));
  } catch {}
}, [uploadedShoes]);

const handleAddUploadedShoe = (e: React.FormEvent) => {
  const handleDeleteUploadedShoe = (id: number) => {
  setUploadedShoes((prev) => prev.filter((shoe) => shoe.id !== id));
  if (editingShoeId === id) {
    setEditingShoeId(null);
    setShoeName("");
    setShoePrice("");
    setPhotoUrl("");
  }
};

const handleEditUploadedShoe = (shoe: Shoe) => {
  setEditingShoeId(shoe.id);
  setShoeName(shoe.name);
  setShoePrice(String(shoe.price));
  setShoeCategory(shoe.category);
  setPhotoUrl(shoe.image);
};
  e.preventDefault();
  if (!shoeName.trim() || !shoePrice.trim() || !photoUrl) return;

 const newShoe: Shoe = {
  id: Date.now(),
  name: shoeName.trim(),
  price: Number(shoePrice),
  category: shoeCategory,
  image: photoUrl,
  tag: "New",

  
  };

  setUploadedShoes((prev) => [newShoe, ...prev]);
  setShoeName("");
  setShoePrice("");
  setPhotoUrl("");
};
const handleDeleteUploadedShoe = (id: number) => {
  setUploadedShoes((prev) => prev.filter((shoe) => shoe.id !== id));
  if (editingShoeId === id) {
    setEditingShoeId(null);
    setShoeName("");
    setShoePrice("");
    setPhotoUrl("");
  }
};

const handleEditUploadedShoe = (shoe: Shoe) => {
  setEditingShoeId(shoe.id);
  setShoeName(shoe.name);
  setShoePrice(String(shoe.price));
  setShoeCategory(shoe.category);
  setPhotoUrl(shoe.image);
};
const handlePhonePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setUploading(true);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "shoehub_unsigned");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/wdbekmgy/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();
    if (data.secure_url) {
      setPhotoUrl(data.secure_url);
      setShowUploadModal (true);
    }
  } finally {
    setUploading(false);
  }
};
const [customer, setCustomer] = useState({
  name: "",
  phone: "",
  address: "",
  city: "",
  pincode: "",
  payment: "COD",
});
  const handleSizeSelect = (shoeId: number, size: number) => {
    setSelectedSizes((prev) => ({ ...prev, [shoeId]: size }));
  };
  const categories = ["All", "Running", "Sneakers", "Casual"];

 const allShoes = [...uploadedShoes, ...SHOES];

const filteredShoes = allShoes
  .filter((shoe) => {
    const matchesSearch = shoe.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || shoe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  })
  .sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    return b.id - a.id; // newest first
  });
 const addToCart = (shoe: Shoe) => {
    const size = selectedSizes[shoe.id] ?? 8;
    setCheckoutMessage("");
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === shoe.id && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.id === shoe.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...shoe, size, quantity: 1 }];
    });
  };
  const updateQuantity = (id: number, delta: number) => {
    setCheckoutMessage("");
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setCheckoutMessage("");
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

 const handleCheckout = (e: React.FormEvent) => {
  e.preventDefault();
  if (!customer.name || !customer.phone || !customer.address || !customer.pincode) {
    setCheckoutMessage("Please fill all required details.");
    return;
  }
  
setCheckoutMessage(
    "Order placed for " +
      customer.name +
      "! Total: ₹" +
      totalAmount.toLocaleString("en-IN") +
      " (" +
      customer.payment +
      ")."
);
 const newOrder: OrderRecord = {
  orderId: "SH-" + Date.now().toString().slice(-6),
  createdAt: new Date().toLocaleString("en-IN"),
  customer: { ...customer },
  items: cart.map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    size: item.size,
  })),
  total: totalAmount,
};

setOrders((prev) => [newOrder, ...prev]);
setLastOrder(newOrder);
setCart([]);
  setShowCheckoutForm(false);
  setCustomer({ name: "", phone: "", address: "", city: "", pincode: "", payment: "COD" });
};

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">ShoeHub</h1>
            <p className="text-xs text-neutral-400">Everyday &amp; performance footwear</p>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
          >
            Cart ({totalItems})
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  selectedCategory === cat
                    ? "bg-white text-neutral-950"
                    : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shoes..."
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:border-neutral-500 focus:outline-none sm:w-64"
          />
        </div>
<div className="mb-6 flex flex-wrap items-center gap-4">
  <label className="inline-flex cursor-pointer items-center rounded-lg bg-white px-4 py-2 text-sm font-medium text-black">
    {uploading ? "Uploading..." : "upload shoes photo"}
    <input
      type="file"
      accept="image/*"
      capture="environment"
      onChange={handlePhonePhotoUpload}
      className="hidden"
    />
  </label>

  {photoUrl && (
    <img
      src={photoUrl}
      alt="Uploaded shoe"
      className="h-20 w-20 rounded-lg object-cover"
    />
  )}
  {photoUrl && (
  <button
    type="button"
    onClick={() => setShowUploadModal(true)}
    className="rounded bg-zinc-800 px-3 py-2 text-sm text-white"
  >
    Add shoe details
  </button>
)}
  {showUploadModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <form
      onSubmit={handleAddUploadedShoe}
      className="w-full max-w-md rounded-xl bg-zinc-900 p-5 text-white space-y-3"
    >
      {photoUrl && (
        <img
          src={photoUrl}
          alt="Uploaded shoe preview"
          className="h-36 w-full rounded-lg object-cover"
        />
      )}
      <input
        value={shoeBrand}
        onChange={(e) => setShoeBrand(e.target.value)}
        placeholder="Brand (e.g. Nike)"
        className="w-full rounded bg-zinc-800 px-3 py-2"
      />
      <input
        required
        value={shoeName}
        onChange={(e) => setShoeName(e.target.value)}
        placeholder="Shoe name"
        className="w-full rounded bg-zinc-800 px-3 py-2"
      />
      <input
        required
        type="number"
        value={shoePrice}
        onChange={(e) => setShoePrice(e.target.value)}
        placeholder="Price"
        className="w-full rounded bg-zinc-800 px-3 py-2"
      />
      <input
        value={shoeSizes}
        onChange={(e) => setShoeSizes(e.target.value)}
        placeholder="Sizes (UK 7, UK 8, UK 9, UK 10)"
        className="w-full rounded bg-zinc-800 px-3 py-2"
      />
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={() => setShowUploadModal(false)}
          className="rounded bg-zinc-700 px-4 py-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded bg-white px-4 py-2 text-black font-medium"
        >
          Add Shoe
        </button>
      </div>
    </form>
  </div>
)}
</div>
<div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  {/* Search Box */}
  <input
    type="text"
    placeholder="Search shoes by name..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-400 outline-none focus:border-white sm:max-w-xs"
  />

  <div className="flex gap-3">
    {/* Category Filter */}
    <select
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value)}
      className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none focus:border-white"
    >
      <option value="All">All Categories</option>
      <option value="Running">Running</option>
      <option value="Sneakers">Sneakers</option>
      <option value="Casual">Casual</option>
      <option value="Sports">Sports</option>
    </select>

    {/* Sort Dropdown */}
    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value)}
      className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none focus:border-white"
    >
      <option value="newest">Newest</option>
      <option value="price-low">Price: Low to High</option>
      <option value="price-high">Price: High to Low</option>
    </select>
  </div>
</div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredShoes.map((shoe) => (
            <article
              key={shoe.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900"
            >
              <div>
                <div
  onClick={() => setSelectedProduct(shoe)}
  className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-neutral-800"
>        
  <img src={shoe.image} alt={shoe.name} className="w-full h-48 object-cover rounded-xl" />

  <div className="absolute top-2 right-2 flex gap-2">
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleEditUploadedShoe(shoe);
      }}
      className="bg-white/90 text-black text-xs font-semibold px-2.5 py-1 rounded-lg shadow hover:bg-white"
    >
      Edit
    </button>
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleDeleteUploadedShoe(shoe.id);
      }}
      className="bg-red-600/90 text-white text-xs font-semibold px-2.5 py-1 rounded-lg shadow hover:bg-red-700"
    >
      Delete
    </button>
  </div>
</div>
                <div className="p-5 pb-0">
                  <span className="inline-block rounded bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-300">
                    {shoe.tag}
                  </span>
                  <h2 onClick={() => setSelectedProduct(shoe)}
  className="mt-3 cursor-pointer text-lg font-semibold hover:underline"
>
  {shoe.name}</h2>
                  <p className="text-sm text-neutral-400">{shoe.category}</p>
                </div>
              </div>
<div className="mt-3 flex gap-2">
  {SIZES.map((size) => {
    const isSelected = (selectedSizes[shoe.id] ?? 8) === size;
    return (
      <button
        key={size}
        type="button"
        onClick={() => handleSizeSelect(shoe.id, size)}
        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
          isSelected
            ? "border-white bg-white text-neutral-950"
            : "border-neutral-700 text-neutral-300 hover:border-neutral-400"
        }`}
      >
        UK {size}
      </button>
    );
  })}
</div>
              <div className="mt-6 flex items-center justify-between p-5 pt-0">
                <span className="text-lg font-bold">
                  ₹{shoe.price.toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => addToCart(shoe)}
                  className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-neutral-800 bg-neutral-950 p-5">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <h2 className="text-lg font-bold">Your Cart</h2>
                <p className="text-xs text-neutral-400">{totalItems} item(s)</p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 hover:bg-neutral-900"
              >
                Close
              </button>
            </div>

            <div className="my-4 flex-1 space-y-3 overflow-y-auto">
              {checkoutMessage && (
                <div className="rounded-lg border border-emerald-700/60 bg-emerald-950/40 p-3 text-sm text-emerald-300">
                  {checkoutMessage}
                </div>
              )}
              {lastOrder && (
        <div className="rounded-xl border border-neutral-700 bg-neutral-900 p-4 text-sm text-neutral-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Order #{lastOrder.orderId}</span>
            <span className="text-xs text-neutral-400">{lastOrder.createdAt}</span>
          </div>
          <p>
            <span className="text-neutral-400">Customer:</span> {lastOrder.customer.name} ({lastOrder.customer.phone})
          </p>
          <p>
            <span className="text-neutral-400">Address:</span> {lastOrder.customer.address}, {lastOrder.customer.city} - {lastOrder.customer.pincode}
          </p>
          <p>
            <span className="text-neutral-400">Payment:</span> {lastOrder.customer.payment}
          </p>
          <div className="border-t border-neutral-800 pt-2 space-y-1">
            {lastOrder.items.map((item: OrderItem, idx: number) => (
              <div key={String(item.id) + "-" + String(idx)} className="flex justify-between">
                <span>
                  {item.name}
                  {item.size ? " (" + String(item.size) + ")" : ""} x {item.quantity}
                </span>
                <span>Rs. {(item.price * item.quantity).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-semibold pt-1">
            <span>Total</span>
            <span>Rs. {lastOrder.total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      )}
              {cart.length === 0 ? (
                <p className="py-10 text-center text-sm text-neutral-400">
                  Cart khali hai. Kisi shoe par Add dabao.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover bg-neutral-800"
                        />
                        <div>
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-xs text-neutral-400">
                            ₹{item.price.toLocaleString("en-IN")} each
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-neutral-400 hover:text-white"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="h-7 w-7 rounded border border-neutral-700 text-sm hover:bg-neutral-800"
                        >
                          -
                        </button>
                        <span className="min-w-6 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="h-7 w-7 rounded border border-neutral-700 text-sm hover:bg-neutral-800"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-bold">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-neutral-800 pt-4">
              <div className="mb-4 flex items-center justify-between text-base font-bold">
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString("en-IN")}</span>
              </div>
             {!showCheckoutForm ? (
  <button
    type="button"
    disabled={cart.length === 0}
    onClick={() => setShowCheckoutForm(true)}
    className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
  >
    Checkout
  </button>
) : (
  <form onSubmit={handleCheckout} className="mt-3 space-y-2.5">
    <input
      type="text"
      required
      placeholder="Full Name *"
      value={customer.name}
      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
      className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
    />
    <input
      type="tel"
      required
      placeholder="Phone Number *"
      value={customer.phone}
      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
      className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
    />
    <input
      type="text"
      required
      placeholder="Address *"
      value={customer.address}
      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
      className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
    />
    <div className="grid grid-cols-2 gap-2">
      <input
        type="text"
        placeholder="City"
        value={customer.city}
        onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
        className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
      />
      <input
        type="text"
        required
        placeholder="Pincode *"
        value={customer.pincode}
        onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
        className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
      />
    </div>
    <select
      value={customer.payment}
      onChange={(e) => setCustomer({ ...customer, payment: e.target.value })}
      className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
    >
      <option value="COD">Cash on Delivery (COD)</option>
      <option value="UPI">UPI</option>
      <option value="Card">Debit / Credit Card</option>
    </select>
    <div className="flex gap-2 pt-1">
      <button
        type="button"
        onClick={() => setShowCheckoutForm(false)}
        className="w-1/3 rounded-lg border border-neutral-700 py-2 text-sm text-neutral-300 hover:text-white"
      >
        Back
      </button>
      <button
        type="submit"
        className="w-2/3 rounded-lg bg-white py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
      >
        Place Order
      </button>
    </div>
  </form>
)}
            </div>
          </div>
        </div>
      )}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-950 p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-neutral-400">
                  {selectedProduct.category} · {selectedProduct.tag}
                </span>
                <h2 className="mt-1 text-xl font-bold">{selectedProduct.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg border border-neutral-700 px-2.5 py-1 text-xs text-neutral-300 hover:text-white"
              >
                Close
              </button>
            </div>

            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="mt-4 h-56 w-full rounded-xl bg-neutral-900 object-cover"
            />

            <p className="mt-4 text-sm text-neutral-300">
              {selectedProduct.description || "Daily comfort footwear from ShoeHub."}
            </p>

            <div className="mt-3 space-y-1 text-xs text-neutral-400">
              <p>
                <span className="text-neutral-200">Color:</span>{" "}
                {selectedProduct.color || "Standard"}
              </p>
              <p>
                <span className="text-neutral-200">Material:</span>{" "}
                {selectedProduct.material || "Synthetic & Mesh"}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SIZES.map((sz) => {
                const activeSize = selectedSizes[selectedProduct.id] ?? 8;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeSelect(selectedProduct.id, sz)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                      activeSize === sz
                        ? "border-white bg-white text-neutral-950"
                        : "border-neutral-700 text-neutral-300 hover:border-neutral-500"
                    }`}
                  >
                    UK {sz}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-neutral-800 pt-4">
              <span className="text-lg font-bold">
                ₹{selectedProduct.price.toLocaleString("en-IN")}
              </span>
              <button
                type="button"
                onClick={() => {
                  const sz = selectedSizes[selectedProduct.id] ?? 8;
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}