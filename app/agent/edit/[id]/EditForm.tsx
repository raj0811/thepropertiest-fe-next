"use client";

import { useState } from "react";
import { benefitLabel, photosOf, statusLabel, typeLabel, type Property } from "@/lib/properties";

const ageLabel = { NEW: "New", UNDER_CONSTRUCTION: "Under construction", EXISTING: "Existing" };
const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`${file.name} couldn’t be read.`));
    reader.readAsDataURL(file);
  });

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (res.status === 401) window.location.assign("/agent/login");
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? "That didn’t save.");
  return json;
}

/** Edits a listing, or adds one when none is given. */
export default function EditForm({ property: p }: { property?: Property }) {
  const [main, setMain] = useState(p ? (photosOf(p)[0] ?? "") : "");
  const [images, setImages] = useState(p ? photosOf(p).slice(1) : []);
  const [age, setAge] = useState(p?.propertyAgeType ?? "NEW");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function uploadOne(file: File) {
    if (file.size > 4 * 1024 * 1024) throw new Error(`${file.name} is larger than 4 MB.`);
    const json = await send("/agent/images", "POST", { base64: await readFile(file) });
    return json.data.url as string;
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>, isMain = false) {
    const input = e.target;
    const files = Array.from(input.files ?? []);
    setError("");
    setSaved(false);
    setBusy("Uploading…");
    try {
      let count = images.length;
      for (const file of files) {
        if (isMain) {
          setMain(await uploadOne(file));
          break;
        }
        if (count >= 20) throw new Error("A listing can have at most 20 more photos.");
        const url = await uploadOne(file);
        setImages((list) => [...list, url]);
        count++;
      }
    } catch (err) {
      setError((err as Error).message);
    }
    input.value = "";
    setBusy("");
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const station = text("station");
    const distance = text("distance");

    setError("");
    setSaved(false);
    if (!main) return setError("Upload a main photo before saving.");
    setBusy("Saving…");
    try {
      await send(p ? `/agent/listings/${p._id}` : "/agent/listings", p ? "PATCH" : "POST", {
        name: text("name"),
        // A new listing always starts as available.
        status: p ? text("status") : undefined,
        listingType: text("listingType"),
        estimatedPrice: Number(text("estimatedPrice")),
        negotiable: form.has("negotiable"),
        configuration: text("configuration"),
        carpetArea: Number(text("carpetArea")),
        carpetAreaUnit: text("carpetAreaUnit"),
        propertyAgeType: age,
        propertyAgeInYears: age === "EXISTING" ? Number(text("propertyAgeInYears")) : undefined,
        address: { address: text("address"), city: text("city"), state: text("state"), pincode: text("pincode") },
        nearestStation:
          station || distance
            ? { name: station, distanceInKm: distance ? Number(distance) : undefined }
            : p?.nearestStation
              ? null
              : undefined,
        benefits: form.getAll("benefits"),
        description: text("description"),
        mainImage: main,
        images,
      });
      // Back to the list, where the new listing appears and a second click can't add it twice.
      if (!p) return window.location.assign("/agent");
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy("");
  }

  return (
    <form className="wide" onSubmit={save} onChange={() => setSaved(false)}>
      <label>
        Name
        <input name="name" defaultValue={p?.name} required minLength={3} maxLength={150} />
      </label>
      <div className="row">
        {p && (
          <label>
            Status
            <select name="status" defaultValue={p?.status ?? "AVAILABLE"}>
              {options(statusLabel)}
            </select>
          </label>
        )}
        <label>
          Listing type
          <select name="listingType" defaultValue={p?.listingType ?? "SELL"}>
            {options(typeLabel)}
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Price (₹)
          <input name="estimatedPrice" type="number" min={0} step="any" defaultValue={p?.estimatedPrice} required />
        </label>
        <label>
          Configuration
          <input
            name="configuration"
            defaultValue={p?.configuration}
            required
            pattern="\s*(1[Rr][Kk]|[1-9][0-9]*[Bb][Hh][Kk]|[Dd][Uu][Pp][Ll][Ee][Xx])\s*"
            title="For example 1RK, 2BHK or DUPLEX"
          />
        </label>
      </div>
      <label className="check">
        <input name="negotiable" type="checkbox" defaultChecked={p?.negotiable} />
        Price is negotiable
      </label>
      <div className="row">
        <label>
          Carpet area
          <input name="carpetArea" type="number" min={1} step="any" defaultValue={p?.carpetArea} required />
        </label>
        <label>
          Unit
          <select name="carpetAreaUnit" defaultValue={p?.carpetAreaUnit ?? "SQ_FT"}>
            <option value="SQ_FT">sq ft</option>
            <option value="SQ_METER">sq m</option>
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Property age
          <select value={age} onChange={(e) => setAge(e.target.value as keyof typeof ageLabel)}>
            {options(ageLabel)}
          </select>
        </label>
        {age === "EXISTING" && (
          <label>
            Age in years
            <input name="propertyAgeInYears" type="number" min={0} max={200} defaultValue={p?.propertyAgeInYears} required />
          </label>
        )}
      </div>
      <label>
        Address
        <input name="address" defaultValue={p?.address?.address} required maxLength={500} />
      </label>
      <div className="row">
        <label>
          City
          <input name="city" defaultValue={p?.address?.city} required />
        </label>
        <label>
          State
          <input name="state" defaultValue={p?.address?.state} required />
        </label>
        <label>
          Pincode
          <input name="pincode" defaultValue={p?.address?.pincode} required pattern="[1-9][0-9]{5}" inputMode="numeric" />
        </label>
      </div>
      <div className="row">
        <label>
          Nearest station
          <input name="station" defaultValue={p?.nearestStation?.name} />
        </label>
        <label>
          Distance (km)
          <input name="distance" type="number" min={0} step="any" defaultValue={p?.nearestStation?.distanceInKm} />
        </label>
      </div>
      <fieldset>
        <legend>Amenities</legend>
        {Object.entries(benefitLabel).map(([value, label]) => (
          <label className="check" key={value}>
            <input name="benefits" type="checkbox" value={value} defaultChecked={p?.benefits?.includes(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      <label>
        Description
        <textarea name="description" rows={6} defaultValue={p?.description} required minLength={10} maxLength={3000} />
      </label>
      <fieldset>
        <legend>Main photo</legend>
        {main && (
          <div className="photo">
            <img src={main} alt="Main photo" />
          </div>
        )}
        <input type="file" aria-label={main ? "Replace the main photo" : "Upload the main photo"}
          accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e, true)} disabled={!!busy} />
      </fieldset>
      <fieldset>
        <legend>More photos</legend>
        {images.map((url, i) => (
          <div className="photo" key={url}>
            <img src={url} alt={`Photo ${i + 1}`} />
            <button
              type="button"
              className="plain"
              onClick={() => {
                // The old main photo takes this one's place.
                setImages(images.flatMap((u) => (u !== url ? [u] : main ? [main] : [])));
                setMain(url);
                setSaved(false);
              }}
            >
              Make main
            </button>
            <button
              type="button"
              className="plain"
              onClick={() => {
                setImages(images.filter((u) => u !== url));
                setSaved(false);
              }}
            >
              Remove
            </button>
          </div>
        ))}
        <input type="file" aria-label="Add more photos" accept="image/jpeg,image/png,image/webp" multiple
          onChange={(e) => upload(e)} disabled={!!busy} />
      </fieldset>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {saved && <p role="status">Changes saved.</p>}
      <button disabled={!!busy}>{busy || (p ? "Save changes" : "Add property")}</button>
    </form>
  );
}
