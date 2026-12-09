import type { HouseRecord, OwnerRecord } from "./owners-database";

function dateCell(millis: number): string {
  if (!millis) return "";
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function yesNo(value: boolean): string {
  return value ? "Yes" : "No";
}

/**
 * Builds a two-sheet workbook: Owners and Houses. When `houses` is passed, only
 * those houses are written (used when the admin has filters active).
 *
 * The xlsx library is imported on demand so the admin bundle stays small.
 */
export async function downloadOwnersWorkbook(
  owners: OwnerRecord[],
  allHouses: HouseRecord[],
  houses: HouseRecord[] = allHouses
): Promise<void> {
  const XLSX = await import("xlsx");

  const housesByOwner = new Map<string, HouseRecord[]>();
  for (const house of allHouses) {
    const list = housesByOwner.get(house.owner_id) ?? [];
    list.push(house);
    housesByOwner.set(house.owner_id, list);
  }

  const ownerRows: (string | number)[][] = [
    ["Owner ID", "Owner Name", "Phone", "Number of Houses", "House IDs", "Notes", "Created", "Updated"],
  ];
  for (const owner of owners) {
    const owned = housesByOwner.get(owner.id) ?? [];
    ownerRows.push([
      owner.code,
      owner.owner_name,
      owner.phone,
      owned.length,
      owned.map((house) => house.code).join(", "),
      owner.notes,
      dateCell(owner.created_at),
      dateCell(owner.updated_at),
    ]);
  }

  const houseRows: (string | number)[][] = [
    [
      "House ID",
      "House Name",
      "Owner ID",
      "Owner Name",
      "Owner Phone",
      "Property Type",
      "Pool",
      "Near Beach",
      "Bathrooms",
      "Max Guests",
      "Nightly Price (TND)",
      "Maps Link",
      "Notes",
      "Created",
      "Updated",
    ],
  ];
  const ownerById = new Map(owners.map((owner) => [owner.id, owner]));
  for (const house of houses) {
    const owner = ownerById.get(house.owner_id);
    houseRows.push([
      house.code,
      house.house_name,
      owner?.code ?? house.owner_id,
      owner?.owner_name ?? "",
      owner?.phone ?? "",
      house.property_type,
      yesNo(house.has_pool),
      yesNo(house.near_beach),
      house.bathrooms,
      house.max_guests,
      house.nightly_price ?? "",
      house.maps_link,
      house.notes,
      dateCell(house.created_at),
      dateCell(house.updated_at),
    ]);
  }

  const ownersSheet = XLSX.utils.aoa_to_sheet(ownerRows);
  ownersSheet["!cols"] = [
    { wch: 12 },
    { wch: 26 },
    { wch: 16 },
    { wch: 10 },
    { wch: 18 },
    { wch: 44 },
    { wch: 12 },
    { wch: 12 },
  ];

  const housesSheet = XLSX.utils.aoa_to_sheet(houseRows);
  housesSheet["!cols"] = [
    { wch: 11 },
    { wch: 26 },
    { wch: 11 },
    { wch: 24 },
    { wch: 16 },
    { wch: 13 },
    { wch: 7 },
    { wch: 10 },
    { wch: 10 },
    { wch: 11 },
    { wch: 17 },
    { wch: 38 },
    { wch: 40 },
    { wch: 12 },
    { wch: 12 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, ownersSheet, "Owners");
  XLSX.utils.book_append_sheet(workbook, housesSheet, "Houses");

  const bytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "djerba-owners-database-" + new Date().toISOString().slice(0, 10) + ".xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
