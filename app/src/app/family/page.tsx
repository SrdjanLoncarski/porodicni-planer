
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function FamilyPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function createFamily(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Prvo se prijavite.");
      console.log("Prijavljeni korisnik:", user.id, user.email);

      const { data, error } = await supabase.rpc(
        "create_family",
        { p_name: name.trim() }
      );

      if (error) throw error;
      if (!data) throw new Error("Porodica nije kreirana.");

      setMessage("Porodica je uspešno kreirana!");
      router.replace("/");
    } catch (error: unknown) {
      console.error("Greška pri kreiranju porodice:", error);
      setMessage(
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      setLoading(false);
    }
  }

  async function joinFamily(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Prvo se prijavite.");

      const { data, error } = await supabase.rpc(
        "join_family_by_invite_code",
        { p_invite_code: inviteCode.trim().toUpperCase() }
      );

      if (error) throw error;
      if (!data) throw new Error("Pridruživanje porodici nije uspelo.");

      setMessage("Uspešno ste se pridružili porodici!");
      router.replace("/");
    } catch (error: unknown) {
  console.error("Greška pri pridruživanju porodici:", error);

  if (typeof error === "object" && error !== null) {
    const details = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    setMessage(
      [
        details.message,
        details.details,
        details.hint,
        details.code ? `Kod: ${details.code}` : "",
      ].filter(Boolean).join(" | ") || JSON.stringify(error)
    );
  } else {
    setMessage(String(error));
  }
} finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2] flex items-center justify-center p-5">
      <section className="bg-white rounded-2xl border border-[#e5eae3] shadow-sm p-8 w-full max-w-lg">
        <div className="text-4xl mb-5">🏡</div>

        <h1 className="text-3xl font-bold text-[#254b3f]">
          Moja porodica
        </h1>

        <p className="text-[#84918a] mt-3 mb-7">
          Izaberite da li želite da napravite novu porodicu
          ili da se pridružite postojećoj.
        </p>

        <form onSubmit={createFamily} className="space-y-4">
          <h2 className="text-lg font-semibold text-[#254b3f]">
            Kreiraj novu porodicu
          </h2>

          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Naziv porodice..."
            className="w-full border border-[#e2e8e1] rounded-xl p-3 outline-none focus:border-[#477b60]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#254b3f] text-white rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {loading ? "Molimo sačekajte..." : "Kreiraj porodicu"}
          </button>
        </form>

        <div className="border-t border-[#e5eae3] my-7" />

        <form onSubmit={joinFamily} className="space-y-4">
          <h2 className="text-lg font-semibold text-[#254b3f]">
            Pridruži se postojećoj porodici
          </h2>

          <p className="text-sm text-[#84918a]">
            Unesite pozivni kod koji vam je dao član porodice.
          </p>

          <input
            required
            value={inviteCode}
            onChange={(e) =>
              setInviteCode(e.target.value.toUpperCase())
            }
            placeholder="Unesite pozivni kod..."
            className="w-full border border-[#e2e8e1] rounded-xl p-3 outline-none focus:border-[#477b60]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#477b60] text-[#254b3f] rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {loading ? "Povezivanje..." : "Pridruži se porodici"}
          </button>
        </form>

        {message && (
          <div className="mt-5 rounded-xl bg-[#f1f5ed] border border-[#dce8d9] p-4 text-sm text-[#365c48] break-words">
            {message}
          </div>
        )}
      </section>
    </main>
  );
}
