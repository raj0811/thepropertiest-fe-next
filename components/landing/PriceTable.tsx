"use client";

import { Table } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import Link from "next/link";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";

// Compares the homes currently listed above, so the filters apply here too.
export default function PriceTable({ homes }: { homes: Property[] }) {
  return (
    <Table
      data={homes.map((p) => ({ id: p._id, home: p }))}
      idKey="id"
      hasHover
      emptyState={<Text color="secondary">No homes to compare. Widen the filters above.</Text>}
      columns={[
        { key: "name", header: "Home", renderCell: ({ home }) => <Link href={`/properties/${home._id}`}>{home.name}</Link> },
        { key: "city", header: "City", renderCell: ({ home }) => home.address?.city ?? home.city },
        { key: "type", header: "Offer", renderCell: ({ home }) => typeLabel[home.listingType] },
        { key: "size", header: "Size", renderCell: ({ home }) => home.configuration },
        { key: "area", header: "Carpet area", align: "end", renderCell: ({ home }) => formatArea(home) },
        { key: "price", header: "Price", align: "end", renderCell: ({ home }) => formatPrice(home) },
      ]}
    />
  );
}
