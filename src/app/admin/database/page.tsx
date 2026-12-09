"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  Download,
  Eye,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  createHouse,
  createOwner,
  deleteHouse,
  deleteOwner,
  internalPropertyTypes,
  loadOwnersDatabase,
  updateHouse,
  updateOwner,
  type HouseRecord,
  type InternalPropertyType,
  type OwnerRecord,
} from "@/lib/owners-database";
import { downloadOwnersWorkbook } from "@/lib/database-export";

type Tab = "owners" | "houses";
type YesNoFilter = "all" | "yes" | "no";

type Dialog =
  | { kind: "owner"; mode: "create" | "view" | "edit"; id?: string }
  | { kind: "house"; mode: "create" | "view" | "edit"; id?: string }
  | null;

interface OwnerDraft {
  owner_name: string;
  phone: string;
  notes: string;
}

interface HouseDraft {
  owner_id: string;
  house_name: string;
  maps_link: string;
  has_pool: boolean;
  near_beach: boolean;
  property_type: InternalPropertyType;
  bathrooms: string;
  max_guests: string;
  nightly_price: string;
  notes: string;
  createOwner: boolean;
  new_owner_name: string;
  new_owner_phone: string;
}

const emptyOwnerDraft: OwnerDraft = { owner_name: "", phone: "", notes: "" };

const emptyHouseDraft: HouseDraft = {
  owner_id: "",
  house_name: "",
  maps_link: "",
  has_pool: false,
  near_beach: false,
  property_type: "S+1",
  bathrooms: "1",
  max_guests: "4",
  nightly_price: "",
  notes: "",
  createOwner: false,
  new_owner_name: "",
  new_owner_phone: "",
};

function describeError(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: string }).code;
    if (code === "permission-denied") {
      return "Firestore refused this change. Confirm that you are signed in as an administrator and that the latest security rules are deployed.";
    }
    if (code === "unavailable" || code === "failed-precondition") {
      return "Could not reach the database. Check your connection and try again.";
    }
  }
  return error instanceof Error ? error.message : fallback;
}

function ownerDraftFrom(owner: OwnerRecord): OwnerDraft {
  return { owner_name: owner.owner_name, phone: owner.phone, notes: owner.notes };
}

function houseDraftFrom(house: HouseRecord): HouseDraft {
  return {
    owner_id: house.owner_id,
    house_name: house.house_name,
    maps_link: house.maps_link,
    has_pool: house.has_pool,
    near_beach: house.near_beach,
    property_type: house.property_type,
    bathrooms: String(house.bathrooms),
    max_guests: String(house.max_guests),
    nightly_price: house.nightly_price === null ? "" : String(house.nightly_price),
    notes: house.notes,
    createOwner: false,
    new_owner_name: "",
    new_owner_phone: "",
  };
}

function toInt(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function AdminOwnersDatabasePage() {
  const [owners, setOwners] = useState<OwnerRecord[]>([]);
  const [houses, setHouses] = useState<HouseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("owners");

  const [query, setQuery] = useState("");
  const [poolFilter, setPoolFilter] = useState<YesNoFilter>("all");
  const [beachFilter, setBeachFilter] = useState<YesNoFilter>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | InternalPropertyType>("all");

  const [dialog, setDialog] = useState<Dialog>(null);
  const [ownerDraft, setOwnerDraft] = useState<OwnerDraft>(emptyOwnerDraft);
  const [houseDraft, setHouseDraft] = useState<HouseDraft>(emptyHouseDraft);
  const [saving, setSaving] = useState(false);
  const [dialogError, setDialogError] = useState("");
  const [exporting, setExporting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await loadOwnersDatabase();
      setOwners(data.owners);
      setHouses(data.houses);
      setError("");
    } catch (err) {
      setError(describeError(err, "Could not load the internal database."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const ownerById = useMemo(() => new Map(owners.map((owner) => [owner.id, owner])), [owners]);
  const housesPerOwner = useMemo(() => {
    const map = new Map<string, HouseRecord[]>();
    for (const house of houses) {
      const list = map.get(house.owner_id) ?? [];
      list.push(house);
      map.set(house.owner_id, list);
    }
    return map;
  }, [houses]);

  const filteredOwners = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter(
      (owner) =>
        owner.owner_name.toLowerCase().includes(q) ||
        owner.phone.toLowerCase().includes(q) ||
        owner.code.toLowerCase().includes(q)
    );
  }, [owners, query]);

  const filteredHouses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return houses.filter((house) => {
      if (poolFilter !== "all" && house.has_pool !== (poolFilter === "yes")) return false;
      if (beachFilter !== "all" && house.near_beach !== (beachFilter === "yes")) return false;
      if (typeFilter !== "all" && house.property_type !== typeFilter) return false;
      if (!q) return true;
      const owner = ownerById.get(house.owner_id);
      return (
        house.house_name.toLowerCase().includes(q) ||
        house.code.toLowerCase().includes(q) ||
        (owner?.owner_name.toLowerCase().includes(q) ?? false) ||
        (owner?.phone.toLowerCase().includes(q) ?? false)
      );
    });
  }, [houses, ownerById, poolFilter, beachFilter, typeFilter, query]);

  const houseFiltersActive =
    query.trim().length > 0 || poolFilter !== "all" || beachFilter !== "all" || typeFilter !== "all";

  function switchTab(next: Tab) {
    setTab(next);
    setQuery("");
    setNotice("");
    setError("");
  }

  function openOwnerCreate() {
    setOwnerDraft(emptyOwnerDraft);
    setDialogError("");
    setDialog({ kind: "owner", mode: "create" });
  }

  function openOwner(owner: OwnerRecord, mode: "view" | "edit") {
    setOwnerDraft(ownerDraftFrom(owner));
    setDialogError("");
    setDialog({ kind: "owner", mode, id: owner.id });
  }

  function openHouseCreate(ownerId = "") {
    setHouseDraft({ ...emptyHouseDraft, owner_id: ownerId });
    setDialogError("");
    setDialog({ kind: "house", mode: "create" });
  }

  function openHouse(house: HouseRecord, mode: "view" | "edit") {
    setHouseDraft(houseDraftFrom(house));
    setDialogError("");
    setDialog({ kind: "house", mode, id: house.id });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError("");
    setSaving(false);
  }

  async function saveOwner() {
    if (!ownerDraft.owner_name.trim()) {
      setDialogError("Enter the owner name.");
      return;
    }
    setSaving(true);
    setDialogError("");
    try {
      if (dialog?.kind === "owner" && dialog.mode === "edit" && dialog.id) {
        await updateOwner(dialog.id, ownerDraft);
        setNotice("Owner updated.");
      } else {
        await createOwner(
          ownerDraft,
          owners.map((owner) => owner.code)
        );
        setNotice("Owner added.");
      }
      await load();
      closeDialog();
    } catch (err) {
      setDialogError(describeError(err, "Could not save this owner. Please try again."));
      setSaving(false);
    }
  }

  async function saveHouse() {
    if (!houseDraft.house_name.trim()) {
      setDialogError("Enter the house name.");
      return;
    }
    if (houseDraft.createOwner && !houseDraft.new_owner_name.trim()) {
      setDialogError("Enter the name of the new owner, or choose an existing owner.");
      return;
    }
    if (!houseDraft.createOwner && !houseDraft.owner_id) {
      setDialogError("Choose the owner of this house.");
      return;
    }

    setSaving(true);
    setDialogError("");
    try {
      let ownerId = houseDraft.owner_id;
      let nextOwners = owners;

      if (houseDraft.createOwner) {
        const created = await createOwner(
          {
            owner_name: houseDraft.new_owner_name,
            phone: houseDraft.new_owner_phone,
            notes: "",
          },
          owners.map((owner) => owner.code)
        );
        ownerId = created.id;
        nextOwners = [...owners, created];
        setOwners(nextOwners);
      }

      const payload = {
        owner_id: ownerId,
        house_name: houseDraft.house_name,
        maps_link: houseDraft.maps_link,
        has_pool: houseDraft.has_pool,
        near_beach: houseDraft.near_beach,
        property_type: houseDraft.property_type,
        bathrooms: toInt(houseDraft.bathrooms),
        max_guests: toInt(houseDraft.max_guests),
        nightly_price: houseDraft.nightly_price.trim() ? toInt(houseDraft.nightly_price) : null,
        notes: houseDraft.notes,
      };

      if (dialog?.kind === "house" && dialog.mode === "edit" && dialog.id) {
        await updateHouse(dialog.id, payload);
        setNotice("House updated.");
      } else {
        await createHouse(
          payload,
          houses.map((house) => house.code)
        );
        setNotice("House added.");
      }
      await load();
      closeDialog();
    } catch (err) {
      setDialogError(describeError(err, "Could not save this house. Please try again."));
      setSaving(false);
    }
  }

  async function removeOwner(owner: OwnerRecord) {
    const owned = housesPerOwner.get(owner.id) ?? [];
    if (owned.length > 0) {
      setError(
        `Cannot delete ${owner.owner_name}: ${owned.length} ${
          owned.length === 1 ? "house is" : "houses are"
        } linked to this owner. Delete or move those houses first.`
      );
      setNotice("");
      return;
    }
    if (!confirm("Delete this owner? This record is removed from the internal database only.")) return;
    setError("");
    try {
      await deleteOwner(owner.id);
      await load();
      setNotice("Owner deleted.");
    } catch (err) {
      setError(describeError(err, "Could not delete this owner."));
    }
  }

  async function removeHouse(house: HouseRecord) {
    if (
      !confirm(
        "Delete this house from the internal database? This does not touch any public listing."
      )
    ) {
      return;
    }
    setError("");
    try {
      await deleteHouse(house.id);
      await load();
      setNotice("House deleted.");
    } catch (err) {
      setError(describeError(err, "Could not delete this house."));
    }
  }

  async function handleExport() {
    setExporting(true);
    setError("");
    setNotice("");
    try {
      const latest = await loadOwnersDatabase();
      const selected =
        tab === "houses" && houseFiltersActive
          ? latest.houses.filter((house) => {
              if (poolFilter !== "all" && house.has_pool !== (poolFilter === "yes")) return false;
              if (beachFilter !== "all" && house.near_beach !== (beachFilter === "yes")) return false;
              if (typeFilter !== "all" && house.property_type !== typeFilter) return false;
              const q = query.trim().toLowerCase();
              if (!q) return true;
              const owner = latest.owners.find((entry) => entry.id === house.owner_id);
              return (
                house.house_name.toLowerCase().includes(q) ||
                house.code.toLowerCase().includes(q) ||
                (owner?.owner_name.toLowerCase().includes(q) ?? false)
              );
            })
          : latest.houses;

      await downloadOwnersWorkbook(latest.owners, latest.houses, selected);
      setOwners(latest.owners);
      setHouses(latest.houses);
      setNotice(
        tab === "houses" && houseFiltersActive
          ? `Downloaded ${selected.length} filtered ${selected.length === 1 ? "house" : "houses"} plus all owners.`
          : "Spreadsheet downloaded."
      );
    } catch (err) {
      setError(describeError(err, "Could not build the spreadsheet. Please try again."));
    } finally {
      setExporting(false);
    }
  }

  const dialogOwner =
    dialog?.kind === "owner" && dialog.id ? owners.find((owner) => owner.id === dialog.id) : undefined;
  const dialogHouse =
    dialog?.kind === "house" && dialog.id ? houses.find((house) => house.id === dialog.id) : undefined;
  const readOnly = dialog?.mode === "view";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink/35">Internal</p>
          <h1 className="mt-2 font-serif text-[30px] leading-none text-ink">House &amp; Owner Database</h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink/50">
            Private records for business use. Nothing here is published, imported or shown on the public
            website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || loading}
            className="inline-flex items-center gap-2 rounded-md border border-ink/10 bg-white px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/60 transition-colors hover:border-djerba/30 hover:text-djerba disabled:opacity-50"
          >
            <Download size={14} />
            {exporting ? "Preparing..." : "Export to Excel"}
          </button>
          {tab === "owners" ? (
            <button
              type="button"
              onClick={openOwnerCreate}
              className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
            >
              <Plus size={14} />
              Add owner
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openHouseCreate()}
              className="inline-flex items-center gap-2 rounded-md bg-djerba px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-djerba-dark"
            >
              <Plus size={14} />
              Add house
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-1 border-b border-ink/[0.08]">
        {(
          [
            { key: "owners", label: "Owners", count: owners.length, icon: UserRound },
            { key: "houses", label: "Houses", count: houses.length, icon: Building2 },
          ] as const
        ).map((entry) => (
          <button
            key={entry.key}
            type="button"
            onClick={() => switchTab(entry.key)}
            className={
              "-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[12px] font-semibold transition-colors " +
              (tab === entry.key
                ? "border-djerba text-djerba"
                : "border-transparent text-ink/45 hover:text-ink")
            }
          >
            <entry.icon size={14} />
            {entry.label}
            <span className="rounded-full bg-ink/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-ink/50">
              {entry.count}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-terracotta/10 px-4 py-3 text-[12.5px] leading-relaxed text-terracotta">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-sea/15 px-4 py-3 text-[12.5px] leading-relaxed text-djerba">
          <Check size={15} className="mt-0.5 shrink-0" />
          {notice}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              tab === "owners" ? "Search by name, phone or ID" : "Search by house, owner or ID"
            }
            aria-label={tab === "owners" ? "Search owners" : "Search houses"}
            className="field pl-9"
          />
        </div>

        {tab === "houses" && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={poolFilter}
              onChange={(event) => setPoolFilter(event.target.value as YesNoFilter)}
              aria-label="Filter by pool"
              className="field w-auto py-2 text-[11.5px]"
            >
              <option value="all">Pool: all</option>
              <option value="yes">Pool: yes</option>
              <option value="no">Pool: no</option>
            </select>
            <select
              value={beachFilter}
              onChange={(event) => setBeachFilter(event.target.value as YesNoFilter)}
              aria-label="Filter by proximity to the beach"
              className="field w-auto py-2 text-[11.5px]"
            >
              <option value="all">Beach: all</option>
              <option value="yes">Beach: near</option>
              <option value="no">Beach: far</option>
            </select>
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as "all" | InternalPropertyType)
              }
              aria-label="Filter by property type"
              className="field w-auto py-2 text-[11.5px]"
            >
              <option value="all">Type: all</option>
              {internalPropertyTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-14 animate-pulse rounded-lg bg-white/70" />
          ))}
        </div>
      ) : tab === "owners" ? (
        owners.length === 0 ? (
          <EmptyState
            icon={<UserRound size={19} />}
            title="No owners recorded yet."
            note="Add your first owner to start the internal database."
          />
        ) : filteredOwners.length === 0 ? (
          <EmptyState
            icon={<Search size={19} />}
            title="Nothing matches that search."
            note="Try a different name, phone number or owner ID."
          />
        ) : (
          <>
            <div className="mt-4 hidden overflow-hidden rounded-lg border border-ink/[0.07] bg-white md:block">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-ink/[0.06] text-[9px] uppercase tracking-[0.16em] text-ink/35">
                    <th className="px-5 py-3 font-semibold">Owner ID</th>
                    <th className="px-4 py-3 font-semibold">Owner name</th>
                    <th className="px-4 py-3 font-semibold">Phone</th>
                    <th className="px-4 py-3 font-semibold">Houses</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOwners.map((owner) => {
                    const owned = housesPerOwner.get(owner.id) ?? [];
                    return (
                      <tr
                        key={owner.id}
                        className="border-b border-ink/[0.04] transition-colors last:border-0 hover:bg-shell/50"
                      >
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[11.5px] text-ink/50">
                          {owner.code || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink">{owner.owner_name}</p>
                          {owner.notes && (
                            <p className="mt-0.5 line-clamp-1 text-[11.5px] text-ink/40">{owner.notes}</p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink/70">{owner.phone || "—"}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-ink/[0.05] px-2.5 py-1 text-[10.5px] font-semibold text-ink/55">
                            {owned.length}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <ActionButton label="View" icon={<Eye size={13} />} onClick={() => openOwner(owner, "view")} />
                            <ActionButton label="Edit" icon={<Pencil size={13} />} onClick={() => openOwner(owner, "edit")} tone="djerba" />
                            <ActionButton
                              label="Delete"
                              icon={<Trash2 size={13} />}
                              onClick={() => removeOwner(owner)}
                              tone="danger"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 space-y-3 md:hidden">
              {filteredOwners.map((owner) => {
                const owned = housesPerOwner.get(owner.id) ?? [];
                return (
                  <div key={owner.id} className="rounded-lg border border-ink/[0.07] bg-white p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[10.5px] text-ink/40">{owner.code || "—"}</p>
                        <p className="truncate text-[13.5px] font-medium text-ink">{owner.owner_name}</p>
                        <p className="mt-0.5 text-[11.5px] text-ink/50">{owner.phone || "No phone"}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-ink/[0.05] px-2 py-1 text-[10px] font-semibold text-ink/55">
                        {owned.length} {owned.length === 1 ? "house" : "houses"}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-ink/[0.05] pt-3">
                      <MobileAction label="View" icon={<Eye size={12} />} onClick={() => openOwner(owner, "view")} />
                      <MobileAction label="Edit" icon={<Pencil size={12} />} onClick={() => openOwner(owner, "edit")} />
                      <MobileAction
                        label="Delete"
                        icon={<Trash2 size={12} />}
                        onClick={() => removeOwner(owner)}
                        tone="danger"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )
      ) : houses.length === 0 ? (
        <EmptyState
          icon={<Building2 size={19} />}
          title="No houses recorded yet."
          note="Add a house and link it to an owner."
        />
      ) : filteredHouses.length === 0 ? (
        <EmptyState
          icon={<Search size={19} />}
          title="No houses match these filters."
          note="Clear the search or change the filters."
        />
      ) : (
        <>
          <p className="mt-4 text-[11px] text-ink/40">
            Showing {filteredHouses.length} of {houses.length} houses.
          </p>

          <div className="mt-3 hidden overflow-x-auto rounded-lg border border-ink/[0.07] bg-white md:block">
            <table className="w-full min-w-[1040px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-ink/[0.06] text-[9px] uppercase tracking-[0.16em] text-ink/35">
                  <th className="px-4 py-3 font-semibold">House ID</th>
                  <th className="px-3 py-3 font-semibold">House name</th>
                  <th className="px-3 py-3 font-semibold">Owner</th>
                  <th className="px-3 py-3 font-semibold">Phone</th>
                  <th className="px-3 py-3 font-semibold">Type</th>
                  <th className="px-3 py-3 font-semibold">Pool</th>
                  <th className="px-3 py-3 font-semibold">Beach</th>
                  <th className="px-3 py-3 font-semibold">Baths</th>
                  <th className="px-3 py-3 font-semibold">Guests</th>
                  <th className="px-3 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHouses.map((house) => {
                  const owner = ownerById.get(house.owner_id);
                  return (
                    <tr
                      key={house.id}
                      className="border-b border-ink/[0.04] transition-colors last:border-0 hover:bg-shell/50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-ink/50">
                        {house.code || "—"}
                      </td>
                      <td className="px-3 py-3 font-medium text-ink">{house.house_name}</td>
                      <td className="px-3 py-3 text-ink/70">{owner?.owner_name ?? "—"}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink/60">{owner?.phone || "—"}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink/60">{house.property_type}</td>
                      <td className="px-3 py-3">
                        <YesNo value={house.has_pool} />
                      </td>
                      <td className="px-3 py-3">
                        <YesNo value={house.near_beach} />
                      </td>
                      <td className="px-3 py-3 text-ink/60">{house.bathrooms}</td>
                      <td className="px-3 py-3 text-ink/60">{house.max_guests}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-ink/70">
                        {house.nightly_price === null ? "—" : house.nightly_price + " TND"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <ActionButton label="View" icon={<Eye size={13} />} onClick={() => openHouse(house, "view")} />
                          <ActionButton label="Edit" icon={<Pencil size={13} />} onClick={() => openHouse(house, "edit")} tone="djerba" />
                          <ActionButton
                            label="Delete"
                            icon={<Trash2 size={13} />}
                            onClick={() => removeHouse(house)}
                            tone="danger"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-3 md:hidden">
            {filteredHouses.map((house) => {
              const owner = ownerById.get(house.owner_id);
              return (
                <div key={house.id} className="rounded-lg border border-ink/[0.07] bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10.5px] text-ink/40">{house.code || "—"}</p>
                      <p className="truncate text-[13.5px] font-medium text-ink">{house.house_name}</p>
                      <p className="mt-0.5 truncate text-[11.5px] text-ink/50">
                        {owner?.owner_name ?? "No owner"} {owner?.phone ? "· " + owner.phone : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-ink/[0.05] px-2 py-1 text-[10px] font-semibold text-ink/55">
                      {house.property_type}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10.5px] text-ink/50">
                    <span className="rounded-full bg-shell px-2 py-0.5">{house.bathrooms} baths</span>
                    <span className="rounded-full bg-shell px-2 py-0.5">{house.max_guests} guests</span>
                    <span className="rounded-full bg-shell px-2 py-0.5">
                      {house.nightly_price === null ? "No price" : house.nightly_price + " TND"}
                    </span>
                    {house.has_pool && <span className="rounded-full bg-sea/20 px-2 py-0.5 text-djerba">Pool</span>}
                    {house.near_beach && (
                      <span className="rounded-full bg-sea/20 px-2 py-0.5 text-djerba">Near beach</span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-ink/[0.05] pt-3">
                    <MobileAction label="View" icon={<Eye size={12} />} onClick={() => openHouse(house, "view")} />
                    <MobileAction label="Edit" icon={<Pencil size={12} />} onClick={() => openHouse(house, "edit")} />
                    <MobileAction
                      label="Delete"
                      icon={<Trash2 size={12} />}
                      onClick={() => removeHouse(house)}
                      tone="danger"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 px-4 py-8">
          <div className="w-full max-w-2xl rounded-lg border border-ink/[0.08] bg-cream shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-ink/[0.07] px-5 py-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/35">
                  {dialog.kind === "owner" ? "Owner" : "House"}
                </p>
                <h2 className="mt-1 font-serif text-[21px] leading-tight text-ink">
                  {readOnly
                    ? dialog.kind === "owner"
                      ? dialogOwner?.owner_name || "Owner record"
                      : dialogHouse?.house_name || "House record"
                    : dialog.mode === "edit"
                      ? dialog.kind === "owner"
                        ? "Edit owner"
                        : "Edit house"
                      : dialog.kind === "owner"
                        ? "Add owner"
                        : "Add house"}
                </h2>
                {dialog.id && (
                  <p className="mt-0.5 font-mono text-[10.5px] text-ink/40">
                    {(dialog.kind === "owner" ? dialogOwner?.code : dialogHouse?.code) || ""}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeDialog}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-ink/10 text-ink/50 transition-colors hover:text-ink"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-4">
              {dialogError && (
                <p className="mb-4 flex items-start gap-2 rounded-md bg-terracotta/10 px-3 py-2.5 text-[12px] leading-relaxed text-terracotta">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  {dialogError}
                </p>
              )}

              {dialog.kind === "owner" &&
                (readOnly ? (
                  <OwnerDetails owner={dialogOwner} houses={housesPerOwner.get(dialog.id ?? "") ?? []} />
                ) : (
                  <div className="grid gap-3">
                    <label className="block">
                      <span className="field-label">Owner name *</span>
                      <input
                        className="field"
                        maxLength={120}
                        value={ownerDraft.owner_name}
                        onChange={(event) =>
                          setOwnerDraft({ ...ownerDraft, owner_name: event.target.value })
                        }
                        placeholder="Full name"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Phone</span>
                      <input
                        className="field"
                        maxLength={32}
                        value={ownerDraft.phone}
                        onChange={(event) => setOwnerDraft({ ...ownerDraft, phone: event.target.value })}
                        placeholder="+216 ..."
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">Internal notes</span>
                      <textarea
                        className="field min-h-[90px]"
                        maxLength={1000}
                        value={ownerDraft.notes}
                        onChange={(event) => setOwnerDraft({ ...ownerDraft, notes: event.target.value })}
                        placeholder="Only your team sees this."
                      />
                    </label>
                  </div>
                ))}

              {dialog.kind === "house" &&
                (readOnly ? (
                  <HouseDetails house={dialogHouse} owner={dialogHouse ? ownerById.get(dialogHouse.owner_id) : undefined} />
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <span className="field-label">Owner *</span>
                      {houseDraft.createOwner ? (
                        <div className="grid gap-2 rounded-md border border-djerba/20 bg-shell/60 p-3">
                          <input
                            className="field"
                            maxLength={120}
                            value={houseDraft.new_owner_name}
                            onChange={(event) =>
                              setHouseDraft({ ...houseDraft, new_owner_name: event.target.value })
                            }
                            placeholder="New owner full name"
                          />
                          <input
                            className="field"
                            maxLength={32}
                            value={houseDraft.new_owner_phone}
                            onChange={(event) =>
                              setHouseDraft({ ...houseDraft, new_owner_phone: event.target.value })
                            }
                            placeholder="Phone (optional)"
                          />
                          <button
                            type="button"
                            onClick={() => setHouseDraft({ ...houseDraft, createOwner: false })}
                            className="justify-self-start text-[11px] font-medium text-djerba hover:underline"
                          >
                            Choose an existing owner instead
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <select
                            className="field"
                            value={houseDraft.owner_id}
                            onChange={(event) =>
                              setHouseDraft({ ...houseDraft, owner_id: event.target.value })
                            }
                          >
                            <option value="">Select an owner</option>
                            {owners.map((owner) => (
                              <option key={owner.id} value={owner.id}>
                                {owner.owner_name} {owner.phone ? "· " + owner.phone : ""} ({owner.code})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setHouseDraft({ ...houseDraft, createOwner: true })}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-ink/15 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink/60 transition-colors hover:border-djerba/30 hover:text-djerba"
                          >
                            <Plus size={12} />
                            New owner
                          </button>
                        </div>
                      )}
                    </div>

                    <label className="block sm:col-span-2">
                      <span className="field-label">House name *</span>
                      <input
                        className="field"
                        maxLength={120}
                        value={houseDraft.house_name}
                        onChange={(event) =>
                          setHouseDraft({ ...houseDraft, house_name: event.target.value })
                        }
                        placeholder="Internal label, for example House Sidi Mahres"
                      />
                    </label>

                    <label className="block">
                      <span className="field-label">Property type</span>
                      <select
                        className="field"
                        value={houseDraft.property_type}
                        onChange={(event) =>
                          setHouseDraft({
                            ...houseDraft,
                            property_type: event.target.value as InternalPropertyType,
                          })
                        }
                      >
                        {internalPropertyTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="field-label">Nightly price (TND)</span>
                      <input
                        className="field"
                        inputMode="numeric"
                        value={houseDraft.nightly_price}
                        onChange={(event) =>
                          setHouseDraft({
                            ...houseDraft,
                            nightly_price: event.target.value.replace(/[^0-9]/g, ""),
                          })
                        }
                        placeholder="Optional"
                      />
                    </label>

                    <label className="block">
                      <span className="field-label">Bathrooms</span>
                      <input
                        className="field"
                        inputMode="numeric"
                        value={houseDraft.bathrooms}
                        onChange={(event) =>
                          setHouseDraft({
                            ...houseDraft,
                            bathrooms: event.target.value.replace(/[^0-9]/g, ""),
                          })
                        }
                      />
                    </label>

                    <label className="block">
                      <span className="field-label">Maximum guests</span>
                      <input
                        className="field"
                        inputMode="numeric"
                        value={houseDraft.max_guests}
                        onChange={(event) =>
                          setHouseDraft({
                            ...houseDraft,
                            max_guests: event.target.value.replace(/[^0-9]/g, ""),
                          })
                        }
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="field-label">Google Maps link</span>
                      <input
                        className="field"
                        maxLength={500}
                        value={houseDraft.maps_link}
                        onChange={(event) =>
                          setHouseDraft({ ...houseDraft, maps_link: event.target.value })
                        }
                        placeholder="https://maps.google.com/..."
                      />
                    </label>

                    <div className="flex flex-wrap gap-2 sm:col-span-2">
                      <ToggleChip
                        active={houseDraft.has_pool}
                        label="Has pool"
                        onClick={() => setHouseDraft({ ...houseDraft, has_pool: !houseDraft.has_pool })}
                      />
                      <ToggleChip
                        active={houseDraft.near_beach}
                        label="Near the beach"
                        onClick={() =>
                          setHouseDraft({ ...houseDraft, near_beach: !houseDraft.near_beach })
                        }
                      />
                    </div>

                    <label className="block sm:col-span-2">
                      <span className="field-label">Internal notes</span>
                      <textarea
                        className="field min-h-[80px]"
                        maxLength={1000}
                        value={houseDraft.notes}
                        onChange={(event) => setHouseDraft({ ...houseDraft, notes: event.target.value })}
                        placeholder="Only your team sees this."
                      />
                    </label>
                  </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink/[0.07] px-5 py-4">
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-md border border-ink/10 bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/55 transition-colors hover:text-ink"
              >
                Close
              </button>
              {readOnly ? (
                <button
                  type="button"
                  onClick={() =>
                    dialog.kind === "owner" && dialogOwner
                      ? openOwner(dialogOwner, "edit")
                      : dialogHouse && openHouse(dialogHouse, "edit")
                  }
                  className="inline-flex items-center gap-1.5 rounded-md bg-djerba px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark"
                >
                  <Pencil size={12} /> Edit
                </button>
              ) : (
                <button
                  type="button"
                  onClick={dialog.kind === "owner" ? saveOwner : saveHouse}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-md bg-djerba px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-cream transition-colors hover:bg-djerba-dark disabled:opacity-50"
                >
                  <Check size={12} />
                  {saving ? "Saving..." : "Save"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "djerba" | "danger";
}) {
  const classes =
    tone === "danger"
      ? "text-terracotta/80 hover:bg-terracotta/[0.07] hover:text-terracotta"
      : tone === "djerba"
        ? "text-djerba hover:bg-djerba/[0.07]"
        : "text-ink/55 hover:bg-ink/[0.04] hover:text-ink";
  return (
    <button
      type="button"
      onClick={onClick}
      className={"inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors " + classes}
    >
      {icon}
      {label}
    </button>
  );
}

function MobileAction({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-medium " +
        (tone === "danger" ? "bg-terracotta/[0.07] text-terracotta" : "bg-shell text-ink/65")
      }
    >
      {icon}
      {label}
    </button>
  );
}

function YesNo({ value }: { value: boolean }) {
  return (
    <span
      className={
        "inline-flex rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] " +
        (value ? "bg-sea/20 text-djerba" : "bg-ink/[0.05] text-ink/40")
      }
    >
      {value ? "Yes" : "No"}
    </span>
  );
}

function ToggleChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-[11px] font-medium transition-colors " +
        (active
          ? "border-djerba/25 bg-djerba/[0.08] text-djerba"
          : "border-ink/10 bg-white text-ink/50 hover:text-ink")
      }
    >
      {active && <Check size={12} />}
      {label}
    </button>
  );
}

function EmptyState({
  icon,
  title,
  note,
}: {
  icon: React.ReactNode;
  title: string;
  note: string;
}) {
  return (
    <div className="mt-4 rounded-lg border border-dashed border-ink/10 bg-white/60 px-6 py-16 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-shell text-djerba/50">
        {icon}
      </span>
      <p className="mt-4 font-serif text-lg text-ink/70">{title}</p>
      <p className="mt-2 text-[12.5px] text-ink/40">{note}</p>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/35">{label}</p>
      <div className="mt-1 text-[13px] text-ink/75">{children}</div>
    </div>
  );
}

function OwnerDetails({ owner, houses }: { owner?: OwnerRecord; houses: HouseRecord[] }) {
  if (!owner) return <p className="text-[12.5px] text-ink/45">This record is no longer loaded.</p>;
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <DetailRow label="Owner ID">
          <span className="font-mono text-[12px]">{owner.code || "—"}</span>
        </DetailRow>
        <DetailRow label="Phone">
          {owner.phone ? (
            <a href={"tel:" + owner.phone} className="inline-flex items-center gap-1.5 text-djerba hover:underline">
              <Phone size={12} /> {owner.phone}
            </a>
          ) : (
            "—"
          )}
        </DetailRow>
      </div>
      <DetailRow label="Internal notes">{owner.notes || "—"}</DetailRow>
      <div>
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/35">
          Houses ({houses.length})
        </p>
        {houses.length === 0 ? (
          <p className="mt-1 text-[12.5px] text-ink/40">No houses linked to this owner.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {houses.map((house) => (
              <li
                key={house.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-ink/[0.06] bg-white px-3 py-2"
              >
                <span className="text-[12.5px] text-ink/75">{house.house_name}</span>
                <span className="font-mono text-[10.5px] text-ink/40">
                  {house.code} · {house.property_type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function HouseDetails({ house, owner }: { house?: HouseRecord; owner?: OwnerRecord }) {
  if (!house) return <p className="text-[12.5px] text-ink/45">This record is no longer loaded.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DetailRow label="House ID">
        <span className="font-mono text-[12px]">{house.code || "—"}</span>
      </DetailRow>
      <DetailRow label="Owner">
        {owner ? owner.owner_name + " (" + owner.code + ")" : "—"}
        {owner?.phone && (
          <p className="mt-0.5 text-[11.5px] text-ink/50">{owner.phone}</p>
        )}
      </DetailRow>
      <DetailRow label="Property type">{house.property_type}</DetailRow>
      <DetailRow label="Nightly price">
        {house.nightly_price === null ? "—" : house.nightly_price + " TND"}
      </DetailRow>
      <DetailRow label="Pool">{house.has_pool ? "Yes" : "No"}</DetailRow>
      <DetailRow label="Near the beach">{house.near_beach ? "Yes" : "No"}</DetailRow>
      <DetailRow label="Bathrooms">{house.bathrooms}</DetailRow>
      <DetailRow label="Maximum guests">{house.max_guests}</DetailRow>
      <DetailRow label="Maps link">
        {house.maps_link ? (
          <a
            href={house.maps_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-djerba hover:underline"
          >
            Open map <ArrowUpRight size={12} />
          </a>
        ) : (
          "—"
        )}
      </DetailRow>
      <div className="sm:col-span-2">
        <DetailRow label="Internal notes">{house.notes || "—"}</DetailRow>
      </div>
    </div>
  );
}
