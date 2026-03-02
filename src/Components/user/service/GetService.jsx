// GetService.jsx  – mobile-responsive; all business logic unchanged
import { useEffect, useState } from "react";
import axiosInstance from "@src/providers/axiosInstance";
import {
  X, Phone, Search, Clock, FileText, Shield, CheckCircle,
  ArrowRight, Calendar, BadgeCheck, Loader2, Package, Layers, Star,
} from "lucide-react";

export default function GetService() {
  const [services,        setServices]        = useState([]);
  const [bundles,         setBundles]         = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBundle,  setSelectedBundle]  = useState(null);
  const [loading,         setLoading]         = useState(false);
  const [categories,      setCategories]      = useState([]);
  const [subCategories,   setSubCategories]   = useState([]);
  const [selectedCategory,    setSelectedCategory]    = useState("all");
  const [selectedSubCategory, setSelectedSubCategory] = useState("all");
  const [searchQuery,     setSearchQuery]     = useState("");
  const [filteredServices,setFilteredServices]= useState([]);
  const [filteredBundles, setFilteredBundles] = useState([]);
  const [viewMode,        setViewMode]        = useState("services");
  const [showPayment,     setShowPayment]     = useState(false);
  const [isProcessing,    setIsProcessing]    = useState(false);
  const [payError,        setPayError]        = useState(null);
  const [paySuccess,      setPaySuccess]      = useState(false);
  const [payData,         setPayData]         = useState(null);

  const userId = localStorage.getItem("userId");

  /* ── Fetch ── */
  useEffect(() => {
    const run = async () => {
      try {
        const [cats, subs, svcs, bnds] = await Promise.all([
          axiosInstance.get("https://insightsconsult-backend.onrender.com/category"),
          axiosInstance.get("https://insightsconsult-backend.onrender.com/subcategory"),
          axiosInstance.get("https://insightsconsult-backend.onrender.com/service?limit=100&page=1"),
          axiosInstance.get("https://insightsconsult-backend.onrender.com/bundle"),
        ]);
        setCategories(cats.data.categories);
        setSubCategories(subs.data.subcategories);
        setServices(svcs.data.data);
        setFilteredServices(svcs.data.data);
        setBundles(bnds.data.bundles);
        setFilteredBundles(bnds.data.bundles);
      } catch (e) { console.error(e); }
    };
    run();
  }, []);

  /* ── Filters ── */
  useEffect(() => {
    let r = viewMode === "services" ? services : bundles;
    if (searchQuery) {
      r = r.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.services || []).some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (selectedCategory !== "all") {
      const ids = subCategories.filter(s => s.categoryId === selectedCategory).map(s => s.subCategoryId);
      r = viewMode === "services"
        ? r.filter(s => ids.includes(s.subCategoryId))
        : r.filter(b => (b.services||[]).some(s => ids.includes(s.subCategoryId)));
    }
    if (selectedSubCategory !== "all") {
      r = viewMode === "services"
        ? r.filter(s => s.subCategoryId === selectedSubCategory)
        : r.filter(b => (b.services||[]).some(s => s.subCategoryId === selectedSubCategory));
    }
    if (viewMode === "services") setFilteredServices(r);
    else setFilteredBundles(r);
  }, [searchQuery, selectedCategory, selectedSubCategory, services, bundles, subCategories, viewMode]);

  /* ── Open ── */
  const openService = async (id) => {
    setLoading(true);
    try {
      const r = await axiosInstance.get(`https://insightsconsult-backend.onrender.com/service/${id}`);
      setSelectedService(r.data.service); setSelectedBundle(null);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const openBundle = async (id) => {
    setLoading(true);
    try {
      const r = await axiosInstance.get(`https://insightsconsult-backend.onrender.com/bundle/${id}/details`);
      setSelectedBundle(r.data.bundle); setSelectedService(null);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  /* ── Payment ── */
  const handlePayment = async () => {
    if (!selectedService && !selectedBundle) return;
    setIsProcessing(true); setPayError(null);
    try {
      const payload = { userId };
      if (selectedService) payload.serviceId = selectedService.serviceId;
      else payload.bundleId = selectedBundle.bundleId;
      const res = await axiosInstance.post("https://insightsconsult-backend.onrender.com/buy/service", payload);
      if (!res.data.paymentRequired) { alert("Service activated!"); return; }
      const rzp = new Razorpay({
        key: res.data.key, amount: res.data.amount, currency: "INR", order_id: res.data.orderId,
        handler: (r) => {
          setPayData(r); setPaySuccess(true);
          setTimeout(() => { setShowPayment(false); setPaySuccess(false); setPayData(null); setSelectedService(null); setSelectedBundle(null); }, 3000);
        },
        prefill: { name: "User", email: "", contact: "" },
      });
      rzp.open();
    } catch (e) {
      setPayError(e.response?.data?.message || "Payment failed. Please try again.");
    } finally { setIsProcessing(false); }
  };

  /* ── Helpers ── */
  const fmt  = p => parseInt(p || 0).toLocaleString("en-IN");
  const cat  = id => categories.find(c => c.categoryId === id)?.categoryName || "";
  const sub  = id => subCategories.find(s => s.subCategoryId === id)?.subCategoryName || "";
  const img  = (url, name) => url || `https://ui-avatars.com/api/?name=${encodeURIComponent((name||'S').slice(0,20))}&background=E8ECF4&color=4A5168&size=600`;
  const catSubs = (cid) => subCategories.filter(s => s.categoryId === cid);
  const savings = (b) => (b.services||[]).reduce((a,s) => a + parseInt(s.offerPrice||0), 0) - (b.bundleOfferPrice||0);

  const TypeBadge = ({ type }) => (
    <span className={`badge ${type === 'RECURRING' ? 'badge-green' : 'badge-violet'}`}>
      {type === 'RECURRING' ? 'Subscription' : 'One-Time'}
    </span>
  );

  const displayed = viewMode === "services" ? filteredServices : filteredBundles;
  const total     = viewMode === "services" ? services.length : bundles.length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)" }}>

      {/* Payment Modal */}
      {showPayment && (
        <div className="modal-wrap animate-fade-in" onClick={() => setShowPayment(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 0" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>Confirm Payment</h3>
              <button className="btn btn-ghost" onClick={() => setShowPayment(false)} style={{ padding: 6 }}><X size={16} /></button>
            </div>
            <div style={{ padding: 20 }}>
              {paySuccess ? (
                <div style={{ textAlign: "center", padding: "16px 0" }}>
                  <div className="stat-icon stat-icon-green" style={{ margin: "0 auto 12px", width: 52, height: 52 }}>
                    <CheckCircle size={24} />
                  </div>
                  <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 6 }}>Payment Successful!</h4>
                  <p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>Your purchase has been processed.</p>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", gap: 12, padding: 14, background: "var(--surface-2)", borderRadius: "var(--r-md)", marginBottom: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: "var(--r-sm)", overflow: "hidden", flexShrink: 0, background: "var(--border)" }}>
                      {selectedService && <img src={img(selectedService.photoUrl, selectedService.name)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                      {selectedBundle && <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--violet-bg)" }}><Package size={20} style={{ color: "var(--violet)" }} /></div>}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "0.875rem" }}>{selectedService?.name || selectedBundle?.name}</p>
                      <p style={{ color: "var(--text-3)", fontSize: "0.8125rem", marginTop: 2 }}>
                        {selectedService ? sub(selectedService.subCategoryId) : `${selectedBundle?.services?.length || 0} services`}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                    {selectedService && (
                      <>
                        <PriceRow label="Offer Price" val={`₹${fmt(selectedService.offerPrice)}`} />
                        {selectedService.isGstApplicable === "true" && <PriceRow label={`GST (${selectedService.gstPercentage}%)`} val={`₹${fmt((selectedService.offerPrice * selectedService.gstPercentage) / 100)}`} />}
                      </>
                    )}
                    {selectedBundle && (
                      <>
                        <PriceRow label="Bundle Price" val={`₹${fmt(selectedBundle.bundleOfferPrice)}`} />
                        {selectedBundle.isGstApplicable && <PriceRow label={`GST (${selectedBundle.gstPercentage}%)`} val={`₹${fmt((selectedBundle.bundleOfferPrice * selectedBundle.gstPercentage) / 100)}`} />}
                      </>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>Total</span>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.25rem", color: "var(--primary)" }}>
                      ₹{fmt(selectedService?.finalIndividualPrice || selectedBundle?.finalBundlePrice || 0)}
                    </span>
                  </div>
                  {payError && <div className="alert alert-red" style={{ marginBottom: 14, fontSize: "0.8125rem" }}>{payError}</div>}
                  <button
                    className="btn btn-primary btn-block"
                    style={{ padding: "0.875rem", fontSize: "0.9375rem", borderRadius: "var(--r-md)" }}
                    onClick={handlePayment}
                    disabled={isProcessing}
                  >
                    {isProcessing ? <><Loader2 size={16} className="animate-spin" /> Processing…</> : `Pay ₹${fmt(selectedService?.finalIndividualPrice || selectedBundle?.finalBundlePrice || 0)}`}
                  </button>
                  <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-3)", marginTop: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <Shield size={12} /> Secured · 256-bit encryption
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Page Header ────────────────────────────────────────────────── */}
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "clamp(16px,4vw,28px) clamp(16px,4vw,32px) 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>

          {/* Title + Search — stack on mobile */}
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div>
              <h1 className="page-title">Services</h1>
              <p className="page-subtitle">Browse professional services and bundles</p>
            </div>
            <div className="search-wrap" style={{ width: "min(280px, 100%)" }}>
              <Search size={15} className="search-icon" />
              <input
                className="input"
                placeholder="Search services…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: "100%" }}
              />
            </div>
          </div>

          {/* View toggle */}
          <div style={{ display: "flex", gap: 4, background: "var(--surface-3)", padding: 4, borderRadius: "var(--r-sm)", width: "fit-content", marginBottom: 16 }}>
            {[
              { id: "services", label: `Services (${services.length})` },
              { id: "bundles",  label: <><Package size={13} style={{ display: "inline", marginRight: 4 }} />Bundles ({bundles.length})</> },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setViewMode(id)}
                className="btn btn-sm"
                style={{
                  background: viewMode === id ? "var(--surface)" : "transparent",
                  color: viewMode === id ? "var(--text-1)" : "var(--text-2)",
                  boxShadow: viewMode === id ? "var(--shadow-xs)" : "none",
                  border: "none", borderRadius: "var(--r-xs)",
                }}
              >{label}</button>
            ))}
          </div>

          {/* Categories — horizontal scroll on mobile */}
          <div className="no-scrollbar" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 16, WebkitOverflowScrolling: "touch" }}>
            <button
              className="btn btn-sm"
              style={{
                flexShrink: 0,
                background: selectedCategory === "all" ? "var(--primary)" : "var(--surface)",
                color: selectedCategory === "all" ? "#fff" : "var(--text-2)",
                border: `1px solid ${selectedCategory === "all" ? "var(--primary)" : "var(--border)"}`,
              }}
              onClick={() => { setSelectedCategory("all"); setSelectedSubCategory("all"); }}
            >All</button>
            {categories.map(c => (
              <button
                key={c.categoryId}
                className="btn btn-sm"
                style={{
                  flexShrink: 0,
                  background: selectedCategory === c.categoryId ? "var(--primary)" : "var(--surface)",
                  color: selectedCategory === c.categoryId ? "#fff" : "var(--text-2)",
                  border: `1px solid ${selectedCategory === c.categoryId ? "var(--primary)" : "var(--border)"}`,
                }}
                onClick={() => { setSelectedCategory(c.categoryId); setSelectedSubCategory("all"); }}
              >{c.categoryName}</button>
            ))}
          </div>

          {/* Subcategories */}
          {selectedCategory !== "all" && catSubs(selectedCategory).length > 0 && (
            <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 14, WebkitOverflowScrolling: "touch" }}>
              <button
                className="chip"
                style={{ cursor: "pointer", flexShrink: 0, background: selectedSubCategory === "all" ? "var(--primary-light)" : undefined, color: selectedSubCategory === "all" ? "var(--primary)" : undefined }}
                onClick={() => setSelectedSubCategory("all")}
              >All</button>
              {catSubs(selectedCategory).map(s => (
                <button
                  key={s.subCategoryId}
                  className="chip"
                  style={{ cursor: "pointer", flexShrink: 0, background: selectedSubCategory === s.subCategoryId ? "var(--primary-light)" : undefined, color: selectedSubCategory === s.subCategoryId ? "var(--primary)" : undefined }}
                  onClick={() => setSelectedSubCategory(s.subCategoryId)}
                >{s.subCategoryName}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Grid ─────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "clamp(16px,4vw,28px) clamp(16px,4vw,32px)" }}>
        <p style={{ fontSize: "0.875rem", color: "var(--text-3)", marginBottom: 16 }}>
          Showing <strong style={{ color: "var(--text-2)" }}>{displayed.length}</strong> of {total} {viewMode}
        </p>

        {displayed.length === 0 ? (
          <div style={{ textAlign: "center", background: "var(--surface)", borderRadius: "var(--r-xl)", padding: "48px 24px", border: "1px solid var(--border)" }}>
            <Search size={28} style={{ color: "var(--border-2)", marginBottom: 12 }} />
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 6 }}>Nothing found</h3>
            <p style={{ color: "var(--text-3)", fontSize: "0.875rem", marginBottom: 16 }}>Try different keywords or clear filters</p>
            <button className="btn btn-primary btn-sm" onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setSelectedSubCategory("all"); }}>Clear Filters</button>
          </div>
        ) : (
          /* Responsive grid: 1 col on mobile, 2 on tablet, 3+ on desktop */
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 16 }}>
            {viewMode === "services"
              ? filteredServices.map(s => (
                <ServiceCard key={s.serviceId} service={s} onOpen={openService} fmt={fmt} TypeBadge={TypeBadge} img={img} cat={cat} sub={sub} subCategories={subCategories} />
              ))
              : filteredBundles.map(b => (
                <BundleCard key={b.bundleId} bundle={b} onOpen={openBundle} fmt={fmt} savings={savings} img={img} />
              ))
            }
          </div>
        )}
      </div>

      {/* ── Service Drawer ─────────────────────────────────────────────── */}
      {selectedService && (
        <>
          <div className="overlay" onClick={() => setSelectedService(null)} />
          {/* Full-width on mobile, 480px on desktop */}
          <div className="drawer" style={{ width: "min(480px, 100%)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.875rem" }} onClick={() => setSelectedService(null)}>
                <X size={16} /> Close
              </button>
              <button className="btn btn-primary btn-sm"><Phone size={13} /> Call Expert</button>
            </div>

            <div className="thin-scrollbar" style={{ flex: 1, overflowY: "auto" }}>
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", flexDirection: "column", gap: 12 }}>
                  <div className="spinner spinner-lg" /><p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>Loading…</p>
                </div>
              ) : (
                <div style={{ padding: "20px" }}>
                  <div style={{ borderRadius: "var(--r-lg)", overflow: "hidden", marginBottom: 18 }}>
                    <img src={img(selectedService.photoUrl, selectedService.name)} alt={selectedService.name} style={{ width: "100%", objectFit: "cover" }} />
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                    <TypeBadge type={selectedService.serviceType} />
                    {selectedService.frequency && <span className="chip">{selectedService.frequency}</span>}
                  </div>

                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.125rem,4vw,1.375rem)", fontWeight: 700, marginBottom: 4 }}>{selectedService.name}</h2>
                  <p style={{ color: "var(--text-3)", fontSize: "0.8125rem", marginBottom: 18 }}>
                    {cat(subCategories.find(s => s.subCategoryId === selectedService.subCategoryId)?.categoryId)} · {sub(selectedService.subCategoryId)}
                  </p>

                  {/* Price card */}
                  <div style={{ background: "var(--primary-light)", border: "1px solid var(--primary-border)", borderRadius: "var(--r-lg)", padding: 16, marginBottom: 18, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 4 }}>Offer price</p>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.375rem,4vw,1.75rem)", fontWeight: 700, color: "var(--text-1)" }}>₹{fmt(selectedService.offerPrice)}</span>
                        {selectedService.individualPrice !== selectedService.offerPrice && (
                          <span style={{ fontSize: "0.875rem", color: "var(--text-3)", textDecoration: "line-through" }}>₹{fmt(selectedService.individualPrice)}</span>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 4 }}>Final (incl. GST)</p>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 700 }}>₹{fmt(selectedService.finalIndividualPrice)}</p>
                    </div>
                  </div>

                  <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 8, display: "flex", alignItems: "center", gap: 7 }}>
                    <FileText size={16} style={{ color: "var(--text-3)" }} /> Overview
                  </h4>
                  <p style={{ color: "var(--text-2)", fontSize: "0.9375rem", lineHeight: 1.7, marginBottom: 18 }}>{selectedService.description}</p>

                  {/* Quick info grid — 2 cols */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
                    {[
                      { label: "Type", val: selectedService.serviceType.replace("_", " ") },
                      selectedService.duration && { label: "Duration", val: `${selectedService.duration} ${selectedService.durationUnit?.toLowerCase()}` },
                      { label: "GST", val: selectedService.isGstApplicable === "true" ? `${selectedService.gstPercentage}%` : "None" },
                      { label: "Documents", val: selectedService.documentsRequired === "true" ? "Required" : "Not required" },
                    ].filter(Boolean).map(({ label, val }) => (
                      <div key={label} style={{ background: "var(--surface-2)", borderRadius: "var(--r-sm)", padding: "10px 12px", border: "1px solid var(--border)" }}>
                        <p style={{ fontSize: "0.6875rem", color: "var(--text-3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{label}</p>
                        <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-1)" }}>{val}</p>
                      </div>
                    ))}
                  </div>

                  {/* Steps */}
                  {selectedService.trackSteps?.length > 0 && (
                    <div style={{ marginBottom: 18 }}>
                      <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 12, display: "flex", alignItems: "center", gap: 7 }}>
                        <CheckCircle size={16} style={{ color: "var(--text-3)" }} /> How it works
                      </h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {[...selectedService.trackSteps].sort((a, b) => a.order - b.order).map(step => (
                          <div key={step.stepId} style={{ display: "flex", gap: 12 }}>
                            <div style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.6875rem", fontWeight: 700, flexShrink: 0 }}>{step.order}</div>
                            <div style={{ background: "var(--surface-2)", borderRadius: "var(--r-sm)", padding: "10px 12px", flex: 1, border: "1px solid var(--border)" }}>
                              <p style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: 3 }}>{step.title}</p>
                              <p style={{ color: "var(--text-2)", fontSize: "0.8125rem", lineHeight: 1.5 }}>{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CTA */}
                  <div style={{ position: "sticky", bottom: 0, background: "var(--surface)", borderTop: "1px solid var(--border)", margin: "0 -20px", padding: "14px 20px" }}>
                    <button className="btn btn-primary btn-block btn-lg" onClick={() => setShowPayment(true)}>
                      Proceed to Pay · ₹{fmt(selectedService.finalIndividualPrice)}
                    </button>
                    <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-3)", marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                      <BadgeCheck size={12} style={{ color: "var(--green)" }} /> Secure · 24/7 Support · 100% Satisfaction
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ── Bundle Drawer ──────────────────────────────────────────────── */}
      {selectedBundle && (
        <>
          <div className="overlay" onClick={() => setSelectedBundle(null)} />
          <div className="drawer" style={{ width: "min(480px, 100%)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--primary)", fontWeight: 600 }} onClick={() => setSelectedBundle(null)}>
                <X size={16} /> Close
              </button>
              <button className="btn btn-primary btn-sm"><Phone size={13} /> Call Expert</button>
            </div>
            <div className="thin-scrollbar" style={{ flex: 1, overflowY: "auto" }}>
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                  <div className="spinner spinner-lg" />
                </div>
              ) : (
                <div style={{ padding: 20 }}>
                  <div style={{ background: "var(--violet-bg)", borderRadius: "var(--r-lg)", padding: 28, display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 18, border: "1px solid var(--violet-border)" }}>
                    <div className="stat-icon stat-icon-violet" style={{ width: 52, height: 52, marginBottom: 10 }}>
                      <Package size={24} />
                    </div>
                    <span className="chip" style={{ background: "var(--violet-bg)", color: "var(--violet)", borderColor: "var(--violet-border)" }}>Bundle Package</span>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                    <span className="badge badge-violet"><Package size={10} /> Bundle</span>
                    {savings(selectedBundle) > 0 && <span className="badge badge-green">Save ₹{fmt(savings(selectedBundle))}</span>}
                  </div>

                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.125rem,4vw,1.375rem)", fontWeight: 700, marginBottom: 14 }}>{selectedBundle.name}</h2>

                  <div style={{ background: "var(--violet-bg)", border: "1px solid var(--violet-border)", borderRadius: "var(--r-lg)", padding: 16, marginBottom: 18, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 4 }}>Bundle price</p>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.375rem,4vw,1.75rem)", fontWeight: 700 }}>₹{fmt(selectedBundle.bundleOfferPrice)}</span>
                        <span style={{ fontSize: "0.875rem", color: "var(--text-3)", textDecoration: "line-through" }}>₹{fmt(selectedBundle.bundlePrice)}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 4 }}>Final (incl. GST)</p>
                      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 700 }}>₹{fmt(selectedBundle.finalBundlePrice)}</p>
                    </div>
                  </div>

                  <p style={{ color: "var(--text-2)", fontSize: "0.9375rem", lineHeight: 1.7, marginBottom: 18 }}>{selectedBundle.description}</p>

                  <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: 12, display: "flex", alignItems: "center", gap: 7 }}>
                    <CheckCircle size={16} style={{ color: "var(--green)" }} /> Included ({selectedBundle.services?.length || 0})
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
                    {selectedBundle.services?.map((s, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, padding: "12px 14px", background: "var(--surface-2)", borderRadius: "var(--r-md)", border: "1px solid var(--border)" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "var(--r-sm)", overflow: "hidden", flexShrink: 0, background: "var(--border)" }}>
                          <img src={img(s.photoUrl, s.name)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: "0.875rem" }}>{s.name}</p>
                          <p style={{ color: "var(--text-3)", fontSize: "0.75rem", marginTop: 2 }}>₹{fmt(s.offerPrice)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ position: "sticky", bottom: 0, background: "var(--surface)", borderTop: "1px solid var(--border)", margin: "0 -20px", padding: "14px 20px" }}>
                    <button className="btn btn-block btn-lg" style={{ background: "var(--violet)", borderColor: "var(--violet)", color: "white" }} onClick={() => setShowPayment(true)}>
                      Buy Bundle · ₹{fmt(selectedBundle.finalBundlePrice)}
                    </button>
                    <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-3)", marginTop: 10 }}>
                      <BadgeCheck size={12} style={{ color: "var(--green)", display: "inline", marginRight: 4 }} />
                      Save ₹{fmt(savings(selectedBundle))} · 24/7 Support
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ── Price Row helper ─────────────────────────────────────────────────────── */
function PriceRow({ label, val }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
      <span style={{ color: "var(--text-2)" }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{val}</span>
    </div>
  );
}

/* ── Service Card ─────────────────────────────────────────────────────────── */
function ServiceCard({ service, onOpen, fmt, TypeBadge, img, sub, cat, subCategories }) {
  const catId = subCategories.find(s => s.subCategoryId === service.subCategoryId)?.categoryId;
  return (
    <div
      className="card card-interactive animate-fade-up"
      style={{ overflow: "hidden", display: "flex", flexDirection: "column", cursor: "pointer" }}
      onClick={() => onOpen(service.serviceId)}
    >
      <div style={{ position: "relative", overflow: "hidden", background: "var(--surface-3)", aspectRatio: "16/9" }}>
        <img
          src={img(service.photoUrl, service.name)}
          alt={service.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s ease" }}
          onMouseEnter={e => e.target.style.transform = "scale(1.04)"}
          onMouseLeave={e => e.target.style.transform = "scale(1)"}
        />
        <div style={{ position: "absolute", top: 10, left: 10 }}>
          <TypeBadge type={service.serviceType} />
        </div>
      </div>
      <div style={{ padding: "16px 16px 14px", flex: 1, display: "flex", flexDirection: "column" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "0.9375rem", marginBottom: 3 }} className="line-clamp-1">
          {service.name}
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 6 }}>
          {cat(catId)} · {sub(service.subCategoryId)}
        </p>
        <p style={{ color: "var(--text-2)", fontSize: "0.8125rem", lineHeight: 1.6, flex: 1, marginBottom: 12 }} className="line-clamp-2">
          {service.description}
        </p>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          {service.duration && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.75rem", color: "var(--text-3)" }}>
              <Clock size={11} />{service.duration} {service.durationUnit?.toLowerCase()}
            </span>
          )}
          {service.frequency && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: "0.75rem", color: "var(--text-3)" }}>
              <Calendar size={11} />{service.frequency}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 700 }}>₹{fmt(service.offerPrice)}</span>
              {service.individualPrice !== service.offerPrice && (
                <span style={{ fontSize: "0.75rem", color: "var(--text-3)", textDecoration: "line-through" }}>₹{fmt(service.individualPrice)}</span>
              )}
            </div>
            <p style={{ fontSize: "0.6875rem", color: "var(--text-3)" }}>+ taxes</p>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8125rem", color: "var(--primary)", fontWeight: 600 }}>
            View <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Bundle Card ──────────────────────────────────────────────────────────── */
function BundleCard({ bundle, onOpen, fmt, savings, img }) {
  const saved = savings(bundle);
  return (
    <div
      className="card card-interactive animate-fade-up"
      style={{ overflow: "hidden", display: "flex", flexDirection: "column", cursor: "pointer" }}
      onClick={() => onOpen(bundle.bundleId)}
    >
      <div style={{ position: "relative", overflow: "hidden", background: "var(--violet-bg)", aspectRatio: "16/9" }}>
        {bundle.services?.[0]?.photoUrl ? (
          <img src={img(bundle.services[0].photoUrl, bundle.name)} alt={bundle.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Package size={36} style={{ color: "var(--violet)", opacity: 0.4 }} />
          </div>
        )}
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
          <span className="badge badge-violet"><Package size={9} /> Bundle</span>
          {saved > 0 && <span className="badge badge-green">Save ₹{fmt(saved)}</span>}
        </div>
        <div style={{ position: "absolute", top: 10, right: 10 }}>
          <span className="chip"><Layers size={11} /> {bundle.services?.length || 0}</span>
        </div>
      </div>
      <div style={{ padding: "16px 16px 14px", flex: 1, display: "flex", flexDirection: "column" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "0.9375rem", marginBottom: 6 }} className="line-clamp-1">
          {bundle.name}
        </h3>
        <p style={{ color: "var(--text-2)", fontSize: "0.8125rem", lineHeight: 1.6, flex: 1, marginBottom: 10 }} className="line-clamp-2">
          {bundle.description}
        </p>
        {bundle.services?.slice(0, 3).map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <div style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--primary)", flexShrink: 0 }} />
            <span style={{ fontSize: "0.75rem", color: "var(--text-2)" }} className="truncate">{s.name}</span>
          </div>
        ))}
        {bundle.services?.length > 3 && (
          <p style={{ fontSize: "0.75rem", color: "var(--text-3)", marginBottom: 4, marginLeft: 10 }}>+{bundle.services.length - 3} more</p>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--border)", marginTop: 10 }}>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 700 }}>₹{fmt(bundle.bundleOfferPrice)}</span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-3)", textDecoration: "line-through" }}>₹{fmt(bundle.bundlePrice)}</span>
            </div>
            <p style={{ fontSize: "0.6875rem", color: "var(--text-3)" }}>Bundle price · + taxes</p>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8125rem", color: "var(--primary)", fontWeight: 600 }}>
            View <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  );
}