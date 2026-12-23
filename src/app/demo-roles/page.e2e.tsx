"use client";

import { roles } from "@/engine/werewolf/roles";
import { SecretCard } from "@/ui/shared/SecretCard";
import { RoleArt } from "@/ui/werewolf/art";
import { RoleCard } from "@/ui/werewolf/RoleCard";

/** Planche de tous les dessins, en grand puis en petit, et toutes les cartes secrètes. */
export default function Page() {
  return (
    <main data-world="loup-garou" style={{ background: "var(--bg)", color: "var(--text)", padding: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, textAlign: "center" }}>
        {roles.map(({ id, name }) => (
          <div key={id}>
            <RoleArt role={id} />
            <h2 style={{ margin: "10px 0 0", fontFamily: "var(--font-gothic)", fontWeight: 600, fontSize: 34 }}>{name}</h2>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginBlockStart: 24 }}>
        {roles.map(({ id }) => <div key={id} style={{ inlineSize: 48 }}><RoleArt role={id} /></div>)}
      </div>
      <div data-testid="cartes" style={{ display: "grid", gap: 24, marginBlockStart: 24, marginInline: -8 }}>
        {roles.map(({ id }) => <SecretCard key={id} onSeen={() => {}}><RoleCard role={id} name="Maximilien-Marie" /></SecretCard>)}
      </div>
    </main>
  );
}
