"use client";

import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Cloud,
  Download,
  Heart,
  ImagePlus,
  LayoutGrid,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState, useSyncExternalStore } from "react";

type Role = "admin" | "user";
type GalleryItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  createdAt: number;
};

const STORE_KEY = "dreamy-gallery.items.v1";
const FAVORITES_KEY = "dreamy-gallery.favorites.v1";

const starterArtwork: Omit<GalleryItem, "id" | "createdAt">[] = [
  { title: "The Lantern Garden", description: "A little moonlit stroll through a garden that never sleeps.", category: "Night garden", image: "/images/photo_2026-11-27_23-13-05.jpg" },
  { title: "A Seaside Daydream", description: "Warm sunset, soft waves, and nowhere else to be.", category: "Seaside", image: "/images/photo_2026-11-27_23-13-27.jpg" },
  { title: "The Secret Bookshop", description: "A quiet corner filled with stories and golden light.", category: "Little moments", image: "/images/photo_2026-11-27_23-13-03.jpg" },
  { title: "Stardust Wishes", description: "Make a wish and watch it float up to the stars.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-29.jpg" },
  { title: "Cherry Blossom Tea", description: "Spring has a way of making everything feel possible.", category: "Night garden", image: "/images/photo_2026-11-27_23-13-08.jpg" },
  { title: "The Blue Lagoon", description: "A secret hideaway where the water glows like glass.", category: "Seaside", image: "/images/photo_2026-11-27_23-13-10.jpg" },
  { title: "The Flower Path", description: "Follow the flowers and see where the afternoon goes.", category: "Night garden", image: "/images/photo_2026-11-27_23-13-13.jpg" },
  { title: "Rainy Day Café", description: "Rain tapping the windows, something sweet on the table.", category: "Little moments", image: "/images/photo_2026-11-27_23-13-15.jpg" },
  { title: "Midnight River", description: "A quiet river carrying little wishes beneath the stars.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-18.jpg" },
  { title: "A Walk in the Rain", description: "Every raindrop makes the city sparkle a little brighter.", category: "Little moments", image: "/images/photo_2026-11-27_23-13-20.jpg" },
  { title: "Cloudberry Cottage", description: "Somewhere between the clouds, a cozy little home.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-23.jpg" },
  { title: "Sleepy Moonbeam", description: "The gentlest goodnight, wrapped in a silver moonbeam.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-25.jpg" },
  { title: "Golden Hour", description: "A sunset worth taking the long way home for.", category: "Seaside", image: "/images/photo_2026-11-27_23-12-57.jpg" },
  { title: "The Wishing Well", description: "A tiny wish can make the biggest kind of magic.", category: "Night garden", image: "/images/photo_2026-11-27_23-12-46.jpg" },
  { title: "Moonlit Carousel", description: "One more ride before the stars say goodnight.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-32.jpg" },
  { title: "The Starlight Market", description: "A little night market tucked between the stars.", category: "Little moments", image: "/images/photo_2026-11-27_23-13-34.jpg" },
  { title: "A Bridge to Somewhere", description: "Cross the old stone bridge and find a little wonder.", category: "Night garden", image: "/images/photo_2026-11-27_23-13-37.jpg" },
  { title: "Cloud Nine", description: "A soft place to land after a long, lovely day.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-39.jpg" },
  { title: "The Floating Garden", description: "A whole tiny world, drifting gently above the clouds.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-41.jpg" },
  { title: "Petal-Topped House", description: "A little home with a garden full of happy surprises.", category: "Night garden", image: "/images/photo_2026-11-27_23-13-44.jpg" },
  { title: "The Moon's Hideaway", description: "A faraway place to dream a little bigger.", category: "Dreamscapes", image: "/images/photo_2026-11-27_23-13-46.jpg" },
];

const categories = ["All stories", "Night garden", "Seaside", "Dreamscapes", "Little moments"];
const cardMotion = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

function subscribeHydration(onChange: () => void) {
  window.addEventListener("pageshow", onChange);
  return () => window.removeEventListener("pageshow", onChange);
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function starterItems(): GalleryItem[] {
  const now = Date.now();
  return starterArtwork.map((item, index) => ({ ...item, id: `art-${index + 1}`, createdAt: now - index * 1000 }));
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function GalleryApp({ role }: { role: Role }) {
  const hydrated = useSyncExternalStore(subscribeHydration, getClientSnapshot, getServerSnapshot);
  const [items, setItems] = useState<GalleryItem[]>(() =>
    typeof window === "undefined" ? starterItems() : safeRead<GalleryItem[] | null>(STORE_KEY, null) ?? starterItems(),
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : safeRead<string[]>(FAVORITES_KEY, []),
  );
  const [category, setCategory] = useState("All stories");
  const [activeTab, setActiveTab] = useState<"gallery" | "favorites">("gallery");
  const [query, setQuery] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        setNotice("Offline mode couldn't be enabled. Your browser may block service workers.");
      });
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => category === "All stories" || item.category === category)
      .filter((item) => activeTab !== "favorites" || favorites.includes(item.id))
      .filter((item) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => sortNewest ? b.createdAt - a.createdAt : a.title.localeCompare(b.title));
  }, [activeTab, category, favorites, items, query, sortNewest]);

  function persistItems(next: GalleryItem[]) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setItems(next);
      return true;
    } catch {
      setNotice("Couldn't save this artwork. Your browser storage may be full.");
      return false;
    }
  }

  function updateFavorites(next: string[]) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setFavorites(next);
    } catch {
      setNotice("Couldn't save favorites. Check your browser's available storage.");
    }
  }

  function toggleFavorite(id: string) {
    updateFavorites(favorites.includes(id) ? favorites.filter((itemId) => itemId !== id) : [...favorites, id]);
  }

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);
    setModalOpen(true);
  }

  function deleteItem(item: GalleryItem) {
    if (!window.confirm(`Remove “${item.title}” from your gallery?`)) return;
    if (persistItems(items.filter((entry) => entry.id !== item.id))) {
      updateFavorites(favorites.filter((id) => id !== item.id));
      setNotice("Artwork removed from your gallery.");
    }
  }

  if (!hydrated) return <main className="loading-screen"><span className="loader-heart"><Heart size={20} fill="currentColor" /></span></main>;

  return (
    <main className="app-shell">
      <div className="top-glow" aria-hidden="true" />
      <header className="topbar">
        <Link className="brand" href={role === "admin" ? "/admin" : "/"}>
          <span className="brand-mark"><Sparkles size={17} /></span>
          <span className="brand-name">dreamy<span>.</span></span>
          <span className="brand-divider" />
          <span className="brand-sub">{role === "admin" ? "admin studio" : "little gallery"}</span>
        </Link>
        <div className="topbar-right">
          <span className="local-badge"><span /> Saved on this device</span>
          <div className="role-menu-wrap">
            <button className="profile-button" onClick={() => setMobileMenu(!mobileMenu)} aria-expanded={mobileMenu} aria-label="Account options">
              <span className="avatar">{role === "admin" ? <ShieldCheck size={16} /> : "J"}</span>
              <span className="profile-copy"><strong>{role === "admin" ? "Gallery Admin" : "Just visiting"}</strong><small>{role === "admin" ? "Administrator" : "Guest account"}</small></span>
              <ChevronDown size={15} />
            </button>
            <AnimatePresence>
              {mobileMenu && <motion.div className="profile-dropdown" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}>
                {role === "admin" && <Link href="/" onClick={() => setMobileMenu(false)}><ArrowLeft size={15} /> View user gallery</Link>}
                {role === "user" && <span className="profile-hint">Browse and save favorites</span>}
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> A LITTLE ESCAPE, JUST FOR YOU</div>
          <h1>Collect moments.<br /><em>Keep the magic.</em></h1>
          <p>A tiny corner of the world for stories that make you smile.</p>
          <div className="hero-notes"><span><Sparkles size={14} /> {items.length} little stories</span><i /><span><Heart size={14} /> {favorites.length} saved favorites</span></div>
        </div>
        <div className="hero-feature">
          <Image src="/images/photo_2026-11-27_23-13-41.jpg" alt="A magical floating garden among the clouds" fill priority sizes="(max-width: 700px) 100vw, 430px" />
          <div className="hero-image-overlay" />
          <span className="feature-star"><Star size={15} fill="currentColor" /></span>
          <div className="feature-label"><span>✦ &nbsp; A FAVORITE LITTLE WORLD</span><strong>Somewhere over the clouds</strong></div>
        </div>
        <Sparkles className="hero-sparkle sparkle-one" size={19} />
        <Sparkles className="hero-sparkle sparkle-two" size={13} />
      </section>

      <section className="collection-bar">
        <div className="collection-heading">
          <span className="collection-icon"><LayoutGrid size={18} /></span>
          <div><h2>The collection</h2><p>A hand-picked world of wonder</p></div>
        </div>
        {role === "admin" && <button className="primary-button add-button" onClick={openCreate}><Plus size={17} /> Add artwork</button>}
      </section>

      <section className="gallery-tools" aria-label="Gallery filters">
        <div className="gallery-tabs">
          <button className={activeTab === "gallery" ? "tab active" : "tab"} onClick={() => setActiveTab("gallery")}>All stories <span>{items.length}</span></button>
          <button className={activeTab === "favorites" ? "tab active" : "tab"} onClick={() => setActiveTab("favorites")}><Heart size={14} /> Favorites <span>{favorites.length}</span></button>
        </div>
        <div className="filter-actions">
          <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a little magic..." aria-label="Search artwork" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}</label>
          <button className="sort-button" onClick={() => setSortNewest(!sortNewest)}><ArrowDownWideNarrow size={15} /><span>{sortNewest ? "Recently added" : "A to Z"}</span><ChevronDown size={13} /></button>
        </div>
      </section>

      <nav className="category-list" aria-label="Filter by category">
        {categories.map((entry) => <button key={entry} onClick={() => setCategory(entry)} className={category === entry ? "category-chip selected" : "category-chip"}>{entry === "All stories" && <Sparkles size={13} />}{entry}</button>)}
      </nav>

      {filteredItems.length ? (
        <motion.section className="art-grid" layout>
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => <motion.article className="art-card" key={item.id} variants={cardMotion} initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.94 }} layout transition={{ duration: 0.35, delay: Math.min(index * 0.035, 0.28) }}>
              <div className="art-image-wrap">
                <Image src={item.image} alt={item.title} fill sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 25vw" className="art-image" unoptimized />
                <span className="art-category">{item.category}</span>
                <button className={favorites.includes(item.id) ? "favorite-button is-favorite" : "favorite-button"} aria-label={favorites.includes(item.id) ? "Remove from favorites" : "Add to favorites"} onClick={() => toggleFavorite(item.id)}><Heart size={16} fill={favorites.includes(item.id) ? "currentColor" : "none"} /></button>
                <a className="download-button" href={item.image} download={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`} aria-label={`Download ${item.title}`} title="Download photo"><Download size={15} /></a>
                {role === "admin" && <div className="card-admin-actions"><button onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}><MoreHorizontal size={17} /></button><button onClick={() => deleteItem(item)} aria-label={`Delete ${item.title}`}><Trash2 size={15} /></button></div>}
              </div>
              <div className="art-caption"><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="caption-arrow"><ArrowRight size={16} /></span></div>
            </motion.article>)}
          </AnimatePresence>
        </motion.section>
      ) : (
        <motion.div className="empty-state" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <span className="empty-icon"><ImagePlus size={24} /></span>
          <h3>{activeTab === "favorites" ? "Your favorites are waiting" : "No little stories found"}</h3>
          <p>{activeTab === "favorites" ? "Tap the heart on any artwork to keep it close." : "Try another search or choose a different category."}</p>
          {role === "admin" && activeTab === "gallery" && <button className="text-button" onClick={openCreate}><Plus size={15} /> Add your first artwork</button>}
        </motion.div>
      )}

      <footer className="footer"><span>Made for little moments of wonder <span className="footer-heart">♥</span></span><span><Cloud size={14} /> Works offline, saves on this device</span></footer>

      <AnimatePresence>
        {modalOpen && <ArtworkModal item={editing} onClose={() => setModalOpen(false)} onSave={(item) => {
          const next = editing ? items.map((entry) => entry.id === editing.id ? item : entry) : [{ ...item, id: `art-${crypto.randomUUID()}` }, ...items];
          if (persistItems(next)) {
            setModalOpen(false);
            setNotice(editing ? "Artwork details updated." : "A new little story was added.");
          }
        }} />}
      </AnimatePresence>

      <AnimatePresence>
        {notice && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CircleHelp size={17} /> {notice} <button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></motion.div>}
      </AnimatePresence>
    </main>
  );
}

function ArtworkModal({ item, onClose, onSave }: { item: GalleryItem | null; onClose: () => void; onSave: (item: GalleryItem) => void }) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [category, setCategory] = useState(item?.category ?? "Dreamscapes");
  const [image, setImage] = useState(item?.image ?? "");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to continue.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Choose an image smaller than 8 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      setImage(canvas.toDataURL("image/jpeg", 0.78));
      setFileName(file.name);
    } catch {
      setError("This image couldn't be opened. Try another file.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!image) {
      setError("Add a picture before saving.");
      return;
    }
    onSave({ id: item?.id ?? "", title: title.trim(), description: description.trim(), category, image, createdAt: item?.createdAt ?? Date.now() });
  }

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="art-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={{ opacity: 0, y: 22, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.22 }}>
        <header className="modal-header"><div><span className="eyebrow"><span /> THE GALLERY COLLECTION</span><h2 id="modal-title">{item ? "A little edit" : "Add a little magic"}</h2></div><button className="close-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header>
        <form onSubmit={submit}>
          <label className="field-label">Story title<input required maxLength={70} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give this little moment a name" /></label>
          <label className="field-label">A short description<textarea maxLength={180} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What makes this picture special?" rows={3} /></label>
          <label className="field-label">Collection<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.slice(1).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
          <label className={image ? "upload-zone has-image" : "upload-zone"}>
            {image ? <Image src={image} alt="Selected artwork preview" fill sizes="300px" unoptimized /> : <><span className="upload-icon"><Upload size={19} /></span><strong>{busy ? "Preparing your image..." : "Choose a picture"}</strong><small>JPG, PNG or WebP · up to 8 MB</small></>}
            {image && <span className="upload-change"><Upload size={14} /> Change picture</span>}
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>
          {fileName && <span className="selected-file">{fileName}</span>}
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={busy}><Check size={16} /> {item ? "Save changes" : "Add to collection"}</button></div>
        </form>
      </motion.section>
    </motion.div>
  );
}
